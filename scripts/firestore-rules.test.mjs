// Run: (needs Java + `npm i -D firebase-tools @firebase/rules-unit-testing`)
//   npx firebase emulators:exec --only firestore --project demo-kitten "node scripts/firestore-rules.test.mjs"
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, updateDoc, getDocs, collection, deleteDoc, serverTimestamp, query, where } from 'firebase/firestore';
import { readFileSync } from 'fs';

const env = await initializeTestEnvironment({
  projectId: 'demo-kitten',
  firestore: { rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8080 }
});
let pass = 0, fail = 0;
const t = async (name, fn) => { try { await fn(); pass++; console.log('  ok   ', name); } catch (e) { fail++; console.log('  FAIL ', name, '\n       ', String(e.message).split('\n')[0]); } };

await env.withSecurityRulesDisabled(async (ctx) => {
  const db = ctx.firestore();
  await setDoc(doc(db, 'users/admin'), { uid: 'admin', email: 'a@x.co', username: 'boss', role: 'admin' });
  await setDoc(doc(db, 'users/staff'), { uid: 'staff', email: 's@x.co', username: 'somchai', role: 'user' });
  await setDoc(doc(db, 'users/staff2'), { uid: 'staff2', email: 's2@x.co', username: 'mali', role: 'user' });
  await setDoc(doc(db, 'fin_transactions/paid1'), { date: '2026-01-01', catCode: 'X', desc: 'x', amount: 10, payment_status: 2 });
  await setDoc(doc(db, 'fin_transactions/pend1'), { date: '2026-01-01', catCode: 'X', desc: 'x', amount: 10, payment_status: 1 });
  await setDoc(doc(db, 'announcements/a1'), { title: 'hi' });
  await setDoc(doc(db, 'contracts/c1'), { docNo: 'CT-1' });
  await setDoc(doc(db, 'attendance/staff_2026-01-01'), { uid: 'staff', date: '2026-01-01', checkIn: '09:00', checkOut: '' });
  await setDoc(doc(db, 'leave_requests/l1'), { uid: 'staff2', status: 'pending', type: 'sick', days: 1, startDate: 'a', endDate: 'a' });
  await setDoc(doc(db, 'equipment/free'), { name: 'gimbal', status: 'available', holderUid: '' });
  await setDoc(doc(db, 'equipment/taken'), { name: 'mic', status: 'borrowed', holderUid: 'staff2', holderName: 'x' });
  await setDoc(doc(db, 'quotations/q1'), { docNo: 'QT-1', status: 'Pending' });
});

const admin = env.authenticatedContext('admin').firestore();
const staff = env.authenticatedContext('staff').firestore();
const staff2 = env.authenticatedContext('staff2').firestore();
const stray = env.authenticatedContext('stray').firestore();
const anon = env.unauthenticatedContext().firestore();

console.log('Stray sign-up (Auth account without an admin-created profile)');
await t('cannot read announcements', () => assertFails(getDoc(doc(stray, 'announcements/a1'))));
await t('cannot read transactions', () => assertFails(getDocs(collection(stray, 'fin_transactions'))));
await t('cannot self-create admin profile', () => assertFails(setDoc(doc(stray, 'users/stray'), { uid: 'stray', email: 'z@x.co', username: 'z', role: 'admin' })));
await t('cannot self-create user profile', () => assertFails(setDoc(doc(stray, 'users/stray'), { uid: 'stray', email: 'z@x.co', username: 'z', role: 'user' })));
await t('cannot write attendance', () => assertFails(setDoc(doc(stray, 'attendance/stray_2026-01-02'), { uid: 'stray', date: '2026-01-02', checkIn: '09:00', createdAt: serverTimestamp() })));
await t('anonymous cannot read anything', () => assertFails(getDoc(doc(anon, 'announcements/a1'))));

console.log('Users');
await t('admin can create a profile', () => assertSucceeds(setDoc(doc(admin, 'users/new1'), { uid: 'new1', email: 'n@x.co', username: 'n1', role: 'user' })));
await t('staff cannot create a profile', () => assertFails(setDoc(doc(staff, 'users/new2'), { uid: 'new2', email: 'n@x.co', username: 'n2', role: 'user' })));
await t('staff can read own profile', () => assertSucceeds(getDoc(doc(staff, 'users/staff'))));
await t("staff cannot read someone else's profile", () => assertFails(getDoc(doc(staff, 'users/staff2'))));
await t('staff cannot promote self', () => assertFails(updateDoc(doc(staff, 'users/staff'), { role: 'admin' })));
await t('staff can edit own phone', () => assertSucceeds(updateDoc(doc(staff, 'users/staff'), { phone: '081' })));

console.log('Money');
await t('staff files pending transaction', () => assertSucceeds(setDoc(doc(staff, 'fin_transactions/n1'), { date: '2026-01-02', catCode: 'X', desc: 'taxi', amount: 50, payment_status: 1 })));
await t('staff cannot file a paid transaction', () => assertFails(setDoc(doc(staff, 'fin_transactions/n2'), { date: '2026-01-02', catCode: 'X', desc: 'taxi', amount: 50, payment_status: 2 })));
await t('admin can file a paid transaction', () => assertSucceeds(setDoc(doc(admin, 'fin_transactions/n3'), { date: '2026-01-02', catCode: 'X', desc: 'taxi', amount: 50, payment_status: 2 })));
await t('staff edits own pending row', () => assertSucceeds(updateDoc(doc(staff, 'fin_transactions/pend1'), { desc: 'edited', amount: 11, payment_status: 1 })));
await t('staff cannot approve a pending row', () => assertFails(updateDoc(doc(staff, 'fin_transactions/pend1'), { payment_status: 2 })));
await t('staff cannot edit a paid row', () => assertFails(updateDoc(doc(staff, 'fin_transactions/paid1'), { amount: 99, payment_status: 2 })));
await t('admin approves a pending row', () => assertSucceeds(updateDoc(doc(admin, 'fin_transactions/pend1'), { payment_status: 2 })));
await t('staff creates quotation Pending', () => assertSucceeds(setDoc(doc(staff, 'quotations/q2'), { docNo: 'QT-2', status: 'Pending' })));
await t('staff cannot create quotation Approved', () => assertFails(setDoc(doc(staff, 'quotations/q3'), { docNo: 'QT-3', status: 'Approved' })));
await t('staff cannot approve a quotation', () => assertFails(updateDoc(doc(staff, 'quotations/q1'), { status: 'Approved' })));
await t('staff can edit quotation without touching status', () => assertSucceeds(updateDoc(doc(staff, 'quotations/q1'), { custName: 'ACME' })));
await t('admin approves a quotation', () => assertSucceeds(updateDoc(doc(admin, 'quotations/q1'), { status: 'Approved' })));
await t('staff cannot create voucher Paid', () => assertFails(setDoc(doc(staff, 'vouchers/v1'), { docNo: 'PV-1', status: 'Paid' })));
await t('staff creates voucher Pending', () => assertSucceeds(setDoc(doc(staff, 'vouchers/v2'), { docNo: 'PV-2', status: 'Pending' })));

console.log('Contracts (admin only)');
await t('staff cannot read contracts', () => assertFails(getDoc(doc(staff, 'contracts/c1'))));
await t('staff cannot write contracts', () => assertFails(setDoc(doc(staff, 'contracts/c2'), { docNo: 'x' })));
await t('admin can read contracts', () => assertSucceeds(getDoc(doc(admin, 'contracts/c1'))));
await t('admin can write contracts', () => assertSucceeds(setDoc(doc(admin, 'contracts/c3'), { docNo: 'CT-3' })));

console.log('Attendance');
await t('staff checks in as self (server time)', () => assertSucceeds(setDoc(doc(staff, 'attendance/staff_2026-01-02'), { uid: 'staff', name: 's', date: '2026-01-02', checkIn: '09:00', checkOut: '', createdAt: serverTimestamp() })));
await t('staff cannot check in for someone else', () => assertFails(setDoc(doc(staff, 'attendance/staff2_2026-01-02'), { uid: 'staff2', date: '2026-01-02', checkIn: '09:00', createdAt: serverTimestamp() })));
await t('staff cannot backdate createdAt', () => assertFails(setDoc(doc(staff, 'attendance/staff_2026-01-03'), { uid: 'staff', date: '2026-01-03', checkIn: '09:00', createdAt: new Date('2020-01-01') })));
await t('staff sets own check-out', () => assertSucceeds(updateDoc(doc(staff, 'attendance/staff_2026-01-01'), { checkOut: '18:00', updatedAt: serverTimestamp() })));
await t('staff cannot rewrite check-in', () => assertFails(updateDoc(doc(staff, 'attendance/staff_2026-01-01'), { checkIn: '08:00' })));

console.log('Leave');
await t('staff files own pending leave', () => assertSucceeds(setDoc(doc(staff, 'leave_requests/l2'), { uid: 'staff', name: 's', type: 'vacation', startDate: '2026-02-01', endDate: '2026-02-02', days: 2, status: 'pending', reason: '' })));
await t('staff cannot file already-approved leave', () => assertFails(setDoc(doc(staff, 'leave_requests/l3'), { uid: 'staff', type: 'vacation', startDate: 'a', endDate: 'a', days: 2, status: 'approved' })));
await t('staff cannot file 999 days', () => assertFails(setDoc(doc(staff, 'leave_requests/l4'), { uid: 'staff', type: 'vacation', startDate: 'a', endDate: 'a', days: 999, status: 'pending' })));
await t("staff cannot read someone else's leave", () => assertFails(getDoc(doc(staff, 'leave_requests/l1'))));
await t('admin approves leave', () => assertSucceeds(updateDoc(doc(admin, 'leave_requests/l1'), { status: 'approved' })));

console.log('Equipment');
await t('staff borrows a free item as self', () => assertSucceeds(updateDoc(doc(staff, 'equipment/free'), { status: 'borrowed', holderUid: 'staff', holderName: 's', borrowedAt: '2026-01-02', dueDate: '2026-01-03' })));
await t('staff cannot borrow in someone elses name', () => assertFails(updateDoc(doc(staff, 'equipment/free'), { status: 'borrowed', holderUid: 'staff2', holderName: 'x' })));
await t('staff cannot return what someone else holds', () => assertFails(updateDoc(doc(staff, 'equipment/taken'), { status: 'available', holderUid: '', holderName: '' })));
await t('staff cannot take an item that is already borrowed', () => assertFails(updateDoc(doc(staff, 'equipment/taken'), { status: 'borrowed', holderUid: 'staff', holderName: 's' })));
await t('holder returns their own item', () => assertSucceeds(updateDoc(doc(staff, 'equipment/free'), { status: 'available', holderUid: '', holderName: '', borrowedAt: '', dueDate: '' })));
await t('staff cannot mark repair', () => assertFails(updateDoc(doc(staff, 'equipment/free'), { status: 'repair' })));
await t('admin can take back anything', () => assertSucceeds(updateDoc(doc(admin, 'equipment/taken'), { status: 'available', holderUid: '', holderName: '' })));

console.log('Announcements / usernames');
await t('staff reads announcements', () => assertSucceeds(getDoc(doc(staff, 'announcements/a1'))));
await t('staff cannot post announcements', () => assertFails(setDoc(doc(staff, 'announcements/a2'), { title: 'x' })));
await t('staff claims their own username', () => assertSucceeds(setDoc(doc(staff, 'usernames/somchai'), { uid: 'staff', email: 's@x.co' })));
await t('staff cannot claim the admin username', () => assertFails(setDoc(doc(staff, 'usernames/boss'), { uid: 'staff', email: 's@x.co' })));
await t('anyone can look a username up (login)', () => assertSucceeds(getDoc(doc(anon, 'usernames/somchai'))));
await t('nobody can list usernames', () => assertFails(getDocs(collection(anon, 'usernames'))));

console.log('IMS registers');
await t('staff reads a register', () => assertSucceeds(getDocs(collection(staff, 'ims_risks'))));
await t('staff cannot write a register', () => assertFails(setDoc(doc(staff, 'ims_risks/r1'), { title: 'x' })));
await t('admin writes a register', () => assertSucceeds(setDoc(doc(admin, 'ims_risks/r1'), { title: 'x', score: 9 })));
await t('admin writes RACI', () => assertSucceeds(setDoc(doc(admin, 'ims_raci/a1'), { activity: 'x' })));
await t('unknown ims_ collection is closed', () => assertFails(setDoc(doc(admin, 'ims_secret/x'), { a: 1 })));
await t('anon cannot read a register', () => assertFails(getDocs(collection(anon, 'ims_docs'))));
await t('staff acknowledges a policy as self', () => assertSucceeds(setDoc(doc(staff, 'ims_acks/p1_v1.0_staff'), { policyId: 'p1', version: '1.0', uid: 'staff', name: 's', createdAt: serverTimestamp() })));
await t('staff cannot acknowledge for someone else', () => assertFails(setDoc(doc(staff, 'ims_acks/p1_v1.0_staff2'), { policyId: 'p1', version: '1.0', uid: 'staff2', createdAt: serverTimestamp() })));
await t('staff cannot rewrite an acknowledgement', () => assertFails(updateDoc(doc(staff, 'ims_acks/p1_v1.0_staff'), { name: 'z' })));
await t('staff reads only own acknowledgements', () => assertSucceeds(getDocs(query(collection(staff, 'ims_acks'), where('uid', '==', 'staff')))));
await t('staff cannot list everyone\'s acknowledgements', () => assertFails(getDocs(collection(staff, 'ims_acks'))));
await t('admin lists all acknowledgements', () => assertSucceeds(getDocs(collection(admin, 'ims_acks'))));

console.log('Delivery notes');
await t('staff creates a delivery note', () => assertSucceeds(setDoc(doc(staff, 'deliveries/DN-2569-001'), { docNo: 'DN-2569-001', issuer: 'shop', custName: 'x', items: [] })));
await t('staff reads delivery notes', () => assertSucceeds(getDoc(doc(staff, 'deliveries/DN-2569-001'))));
await t('staff cannot delete a delivery note', () => assertFails(deleteDoc(doc(staff, 'deliveries/DN-2569-001'))));
await t('admin deletes a delivery note', () => assertSucceeds(deleteDoc(doc(admin, 'deliveries/DN-2569-001'))));
await t('anon cannot read delivery notes', () => assertFails(getDoc(doc(anon, 'deliveries/DN-2569-001'))));

console.log('Tasks & projects');
const task = { projectId: 'p1', title: 'งานทดสอบ', status: 'todo', priority: 'med', assignees: ['staff'], checklist: [], comments: [], createdBy: 'staff', createdAt: serverTimestamp() };
await t('staff creates a project as owner', () => assertSucceeds(setDoc(doc(staff, 'pm_projects/p1'), { name: 'P', color: '#fff', ownerUid: 'staff', createdAt: serverTimestamp() })));
await t('staff cannot create a project for someone else', () => assertFails(setDoc(doc(staff, 'pm_projects/p2'), { name: 'P', ownerUid: 'staff2' })));
await t('staff2 cannot edit or delete a project they do not own', async () => { await assertFails(updateDoc(doc(staff2, 'pm_projects/p1'), { name: 'x' })); await assertFails(deleteDoc(doc(staff2, 'pm_projects/p1'))); });
await t('staff creates a task as themselves', () => assertSucceeds(setDoc(doc(staff, 'pm_tasks/t1'), task)));
await t('staff cannot create a task as someone else', () => assertFails(setDoc(doc(staff, 'pm_tasks/t2'), { ...task, createdBy: 'staff2' })));
await t('any staff can update a task (collaboration)', () => assertSucceeds(updateDoc(doc(staff2, 'pm_tasks/t1'), { status: 'doing', comments: [{ uid: 'staff2', text: 'hi' }] })));
await t('nobody can change who created a task', () => assertFails(updateDoc(doc(staff2, 'pm_tasks/t1'), { createdBy: 'staff2' })));
await t('task accepts subtask, dependency, schedule and repeat fields', () => assertSucceeds(updateDoc(doc(staff, 'pm_tasks/t1'), { parentId: 't0', start: '2026-12-01', blockedBy: ['a', 'b'], repeat: 'weekly', assignedAt: 1700000000000, assignedBy: 'staff' })));
await t('task with unknown repeat value is refused', () => assertFails(updateDoc(doc(staff, 'pm_tasks/t1'), { repeat: 'hourly' })));
await t('task with more than 10 blockers is refused', () => assertFails(updateDoc(doc(staff, 'pm_tasks/t1'), { blockedBy: Array.from({ length: 11 }, (_, i) => 'x' + i) })));
await t('task with bad status is refused', () => assertFails(updateDoc(doc(staff, 'pm_tasks/t1'), { status: 'weird' })));
await t('task with too many checklist items is refused', () => assertFails(updateDoc(doc(staff, 'pm_tasks/t1'), { checklist: Array.from({ length: 51 }, () => ({ t: 'x', done: false })) })));
await t('only creator or admin deletes a task', async () => { await assertFails(deleteDoc(doc(staff2, 'pm_tasks/t1'))); await assertSucceeds(deleteDoc(doc(staff, 'pm_tasks/t1'))); });
await t('anon cannot read tasks', () => assertFails(getDocs(collection(anon, 'pm_tasks'))));
await t('staff reads tasks', () => assertSucceeds(getDocs(collection(staff, 'pm_tasks'))));

console.log('Portfolio');
const folio = { uid: 'staff', published: true, name: 'ทดสอบ', headline: 'dev', items: [{ title: 'x' }], updatedAt: serverTimestamp() };
await t('staff creates own portfolio', () => assertSucceeds(setDoc(doc(staff, 'portfolios/somchai'), folio)));
await t('anyone opens a published portfolio', () => assertSucceeds(getDoc(doc(anon, 'portfolios/somchai'))));
await t('nobody can list portfolios (staff)', () => assertFails(getDocs(collection(staff, 'portfolios'))));
await t('admin lists portfolios', () => assertSucceeds(getDocs(collection(admin, 'portfolios'))));
await t('unpublished portfolio is private to owner', async () => { await assertSucceeds(updateDoc(doc(staff, 'portfolios/somchai'), { published: false })); await assertFails(getDoc(doc(anon, 'portfolios/somchai'))); await assertSucceeds(getDoc(doc(staff, 'portfolios/somchai'))); });
await t('staff cannot take over a portfolio', () => assertFails(updateDoc(doc(staff2, 'portfolios/somchai'), { name: 'x' })));
await t('portfolio with too many items is refused', () => assertFails(setDoc(doc(staff, 'portfolios/big-one'), { ...folio, items: Array.from({ length: 13 }, () => ({ title: 'x' })) })));
await t('portfolio with unknown field is refused', () => assertFails(setDoc(doc(staff, 'portfolios/extra-one'), { ...folio, role: 'admin' })));
await t('portfolio accepts a list layout', () => assertSucceeds(setDoc(doc(staff, 'portfolios/layout-one'), { ...folio, layout: 'list' })));
await t('portfolio with a bad layout is refused', () => assertFails(setDoc(doc(staff, 'portfolios/layout-bad'), { ...folio, layout: 'masonry' })));
await t('anon cannot write a portfolio', () => assertFails(setDoc(doc(anon, 'portfolios/anon-one'), folio)));

console.log('CV / resume');
const cv = { uid: 'staff', template: 'formal', lang: 'th', name: 'ทดสอบ', education: [{ school: 'x' }], updatedAt: serverTimestamp() };
await t('staff saves own CV', () => assertSucceeds(setDoc(doc(staff, 'resumes/staff'), cv)));
await t('CV accepts academic sections', () => assertSucceeds(setDoc(doc(staff, 'resumes/staff'), { ...cv, positions: [{ text: 'x' }], ip: Array.from({ length: 40 }, () => ({ kind: 'Copyright', text: 'x' })), interests: [{ text: 'AI' }] })));
await t('staff reads own CV', () => assertSucceeds(getDoc(doc(staff, 'resumes/staff'))));
await t("staff cannot read someone else's CV", () => assertFails(getDoc(doc(staff2, 'resumes/staff'))));
await t('admin reads any CV', () => assertSucceeds(getDoc(doc(admin, 'resumes/staff'))));
await t('admin cannot write someone else CV', () => assertFails(setDoc(doc(admin, 'resumes/staff'), cv)));
await t('staff cannot write another persons CV', () => assertFails(setDoc(doc(staff2, 'resumes/staff'), cv)));
await t('anon cannot read a CV', () => assertFails(getDoc(doc(anon, 'resumes/staff'))));
await t('CV with unknown field is refused', () => assertFails(setDoc(doc(staff, 'resumes/staff'), { ...cv, role: 'admin' })));
await t('CV with an oversized photo is refused', () => assertFails(setDoc(doc(staff, 'resumes/staff'), { ...cv, photo: 'x'.repeat(80000) })));
await t('CV accepts 100 entries in a section', () => assertSucceeds(setDoc(doc(staff, 'resumes/staff'), { ...cv, publications: Array.from({ length: 100 }, () => ({ text: 'x' })) })));
await t('CV with too many entries is refused', () => assertFails(setDoc(doc(staff, 'resumes/staff'), { ...cv, experience: Array.from({ length: 101 }, () => ({ role: 'x' })) })));
await t('CV accepts a density option', () => assertSucceeds(setDoc(doc(staff, 'resumes/staff'), { ...cv, density: 'compact' })));
await t('CV with a bad density is refused', () => assertFails(setDoc(doc(staff, 'resumes/staff'), { ...cv, density: 'huge' })));
await t('CV with an unknown template is refused', () => assertFails(setDoc(doc(staff, 'resumes/staff'), { ...cv, template: 'evil' })));
await t('staff deletes own CV', () => assertSucceeds(deleteDoc(doc(staff, 'resumes/staff'))));

console.log('CV share links');
const tok = 'Ab3Ab3Ab3Ab3Ab3Ab3Ab3Ab3', soon = new Date(Date.now() + 7 * 864e5);
const share = { uid: 'staff', template: 'brand', name: 'ทดสอบ', email: 's@x.co', expiresAt: soon, updatedAt: serverTimestamp() };
await t('staff creates a share link', () => assertSucceeds(setDoc(doc(staff, `cv_shares/${tok}`), share)));
await t('anyone with the link opens it', () => assertSucceeds(getDoc(doc(anon, `cv_shares/${tok}`))));
await t('nobody outside can list share links', () => assertFails(getDocs(collection(anon, 'cv_shares'))));
await t('staff cannot list other people\'s links', () => assertFails(getDocs(collection(staff2, 'cv_shares'))));
await t('owner lists own links', () => assertSucceeds(getDocs(query(collection(staff, 'cv_shares'), where('uid', '==', 'staff')))));
await t('a short token is refused', () => assertFails(setDoc(doc(staff, 'cv_shares/short'), share)));
await t('an expiry in the past is refused', () => assertFails(setDoc(doc(staff, 'cv_shares/Cd4Cd4Cd4Cd4Cd4Cd4Cd4Cd4'), { ...share, expiresAt: new Date(Date.now() - 1000) })));
await t('an expiry beyond 92 days is refused', () => assertFails(setDoc(doc(staff, 'cv_shares/Ef5Ef5Ef5Ef5Ef5Ef5Ef5Ef5'), { ...share, expiresAt: new Date(Date.now() + 120 * 864e5) })));
await t('unknown fields are refused in a share', () => assertFails(setDoc(doc(staff, 'cv_shares/Gh6Gh6Gh6Gh6Gh6Gh6Gh6Gh6'), { ...share, role: 'admin' })));
await t('someone else cannot change or remove a share', async () => { await assertFails(updateDoc(doc(staff2, `cv_shares/${tok}`), { name: 'x' })); await assertFails(deleteDoc(doc(staff2, `cv_shares/${tok}`))); });
await t('an expired share is closed to the public', async () => { await env.withSecurityRulesDisabled((c) => setDoc(doc(c.firestore(), 'cv_shares/Jk7Jk7Jk7Jk7Jk7Jk7Jk7Jk7'), { uid: 'staff', name: 'x', expiresAt: new Date(Date.now() - 1000) })); await assertFails(getDoc(doc(anon, 'cv_shares/Jk7Jk7Jk7Jk7Jk7Jk7Jk7Jk7'))); });
await t('owner closes the link', () => assertSucceeds(deleteDoc(doc(staff, `cv_shares/${tok}`))));
await t('a public visitor reads nothing else in the back office', async () => { for (const c of ['users', 'resumes', 'quotations', 'invoices', 'fin_transactions', 'attendance', 'pm_tasks', 'contracts']) await assertFails(getDocs(collection(anon, c))); });

console.log('Business cards');
const card = { uid: 'staff', published: true, name: 'ทดสอบ', position: 'dev', accent: 'blue', updatedAt: serverTimestamp() };
await t('staff creates own card', () => assertSucceeds(setDoc(doc(staff, 'cards/somchai'), card)));
await t('anyone opens a published card', () => assertSucceeds(getDoc(doc(anon, 'cards/somchai'))));
await t('nobody can list cards (anon)', () => assertFails(getDocs(collection(anon, 'cards'))));
await t('staff cannot list cards', () => assertFails(getDocs(collection(staff, 'cards'))));
await t('admin lists cards', () => assertSucceeds(getDocs(collection(admin, 'cards'))));
await t('unpublished card is private to owner', async () => { await assertSucceeds(updateDoc(doc(staff, 'cards/somchai'), { published: false })); await assertFails(getDoc(doc(anon, 'cards/somchai'))); await assertSucceeds(getDoc(doc(staff, 'cards/somchai'))); });
await t('staff cannot create a card for someone else', () => assertFails(setDoc(doc(staff, 'cards/other-one'), { ...card, uid: 'staff2' })));
await t('staff cannot take over a card', () => assertFails(updateDoc(doc(staff2, 'cards/somchai'), { name: 'x' })));
await t('bad link name is refused', () => assertFails(setDoc(doc(staff, 'cards/A'), card)));
await t('unknown field is refused', () => assertFails(setDoc(doc(staff, 'cards/extra-one'), { ...card, role: 'admin' })));
await t('oversized field is refused', () => assertFails(setDoc(doc(staff, 'cards/big-one'), { ...card, tagline: 'x'.repeat(300) })));
await t('anon cannot write a card', () => assertFails(setDoc(doc(anon, 'cards/anon-one'), card)));
await t('card accepts photo and extra links', () => assertSucceeds(setDoc(doc(staff, 'cards/somchai'), { ...card, photo: 'data:image/jpeg;base64,AAAA', phone2: '0812345678', linkedin: 'x', tiktok: '@x', youtube: '@x', portfolio: 'x.com', showLogo: false })));
await t('card with oversized photo is refused', () => assertFails(setDoc(doc(staff, 'cards/somchai'), { ...card, photo: 'x'.repeat(80000) })));
await t('admin can unpublish anyone', () => assertSucceeds(updateDoc(doc(admin, 'cards/somchai'), { published: false })));

console.log(`\n${pass} passed, ${fail} failed`);
await env.cleanup();
process.exit(fail ? 1 : 0);
