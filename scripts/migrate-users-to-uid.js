/**
 * One-time migration: re-key documents in the `users` Firestore collection
 * from `username` (the old doc ID scheme) to `uid` (what firestore.rules'
 * isAdmin() expects: /users/{request.auth.uid}).
 *
 * Background: assets/js/user.js used to create user docs as
 * doc(db, "users", username). firestore.rules checks admin role via
 * get(/users/{request.auth.uid}) — a path that only exists if the doc ID
 * IS the uid. Any user created before that fix is stuck without working
 * admin/user role checks until migrated by this script.
 *
 * Safe to re-run: docs already keyed by uid (data.uid === doc.id) are skipped.
 *
 * Usage:
 *   1. npm install firebase-admin
 *   2. Download a service account key from
 *      Firebase Console > Project Settings > Service Accounts > Generate new private key
 *   3. Save it next to this script as service-account.json (gitignored)
 *   4. node scripts/migrate-users-to-uid.js            # dry run, prints plan only
 *   5. node scripts/migrate-users-to-uid.js --apply     # actually writes changes
 */

const path = require('path');
const fs = require('fs');

const SERVICE_ACCOUNT_PATH = path.join(__dirname, 'service-account.json');
const APPLY = process.argv.includes('--apply');

if (!fs.existsSync(SERVICE_ACCOUNT_PATH)) {
  console.error(
    `Missing service account key at ${SERVICE_ACCOUNT_PATH}\n` +
    `Download one from Firebase Console > Project Settings > Service Accounts.`
  );
  process.exit(1);
}

const admin = require('firebase-admin');
admin.initializeApp({
  credential: admin.credential.cert(require(SERVICE_ACCOUNT_PATH)),
});

const db = admin.firestore();

async function main() {
  const snapshot = await db.collection('users').get();

  if (snapshot.empty) {
    console.log('No documents in `users` collection. Nothing to do.');
    return;
  }

  const toMigrate = [];
  const alreadyOk = [];
  const missingUid = [];

  snapshot.forEach((docSnap) => {
    const data = docSnap.data();
    if (!data.uid) {
      missingUid.push(docSnap.id);
    } else if (docSnap.id === data.uid) {
      alreadyOk.push(docSnap.id);
    } else {
      toMigrate.push({ oldId: docSnap.id, uid: data.uid, data });
    }
  });

  console.log(`Total docs:        ${snapshot.size}`);
  console.log(`Already uid-keyed: ${alreadyOk.length}`);
  console.log(`Missing uid field: ${missingUid.length} ${missingUid.length ? '(' + missingUid.join(', ') + ')' : ''}`);
  console.log(`To migrate:        ${toMigrate.length}`);
  toMigrate.forEach((u) => console.log(`  users/${u.oldId}  ->  users/${u.uid}`));

  if (missingUid.length) {
    console.warn(
      `\nWARNING: ${missingUid.length} doc(s) have no "uid" field and cannot be ` +
      `auto-migrated. Fix these manually (check the corresponding Firebase Auth ` +
      `account's uid and re-add the field) before re-running this script.`
    );
  }

  if (!toMigrate.length) {
    console.log('\nNothing to migrate.');
    return;
  }

  if (!APPLY) {
    console.log('\nDry run only — no changes written. Re-run with --apply to perform the migration.');
    return;
  }

  console.log('\nApplying migration...');
  for (const u of toMigrate) {
    const newRef = db.collection('users').doc(u.uid);
    const existing = await newRef.get();
    if (existing.exists) {
      console.error(`  SKIP users/${u.oldId}: target users/${u.uid} already exists. Resolve manually.`);
      continue;
    }
    await newRef.set(u.data);
    await db.collection('users').doc(u.oldId).delete();
    console.log(`  Migrated users/${u.oldId} -> users/${u.uid}`);
  }
  console.log('\nDone.');
}

main().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
