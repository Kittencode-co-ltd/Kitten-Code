'use client';
// Firebase for the public pages, from npm and loaded only when a page needs it. Same project and web
// config as the back office (assets/js/bo/core/firebase-web-config.js), so a back-office sign-in in this
// browser is seen here too. Reads use Firestore Lite (one document, no offline copy, a small bundle).
import type { FirebaseApp } from 'firebase/app';
import { FIREBASE_WEB_CONFIG } from '../../assets/js/bo/core/firebase-web-config.js';
import type { SharedDoc } from './share/modules';

async function app(): Promise<FirebaseApp> {
  const { getApps, initializeApp } = await import('firebase/app');
  return getApps()[0] ?? initializeApp(FIREBASE_WEB_CONFIG);
}

/** one Firestore document, or null if it is missing or can't be read (rules, offline) */
export async function readDoc(collection: string, id: string): Promise<SharedDoc | null> {
  try {
    const [a, { getFirestore, doc, getDoc }] = await Promise.all([app(), import('firebase/firestore/lite')]);
    const snap = await getDoc(doc(getFirestore(a), collection, id));
    return snap.exists() ? (snap.data() as SharedDoc) : null;
  } catch (e) {
    return null;
  }
}

/** calls back with true/false as someone signs in or out in this browser; returns the stop function */
export async function watchSignIn(cb: (signedIn: boolean) => void): Promise<() => void> {
  const [a, { getAuth, onAuthStateChanged }] = await Promise.all([app(), import('firebase/auth')]);
  return onAuthStateChanged(getAuth(a), (user) => cb(!!user));
}

/** sign out through the back office's own signOut: it keeps unsent offline changes safe and then wipes
 *  the offline copy, and that logic lives in one place (assets/js/bo/core/firebase-config.js) */
export async function signOutEverywhere(): Promise<void> {
  const bo = '/assets/js/bo/core/firebase-config.js';
  const m: { auth: unknown; signOut(auth: unknown): Promise<void> } = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ bo);
  await m.signOut(m.auth);
}
