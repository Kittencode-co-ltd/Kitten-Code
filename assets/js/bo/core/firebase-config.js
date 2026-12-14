import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-app.js";
import { FIREBASE_WEB_CONFIG } from "./firebase-web-config.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut as authSignOut, setPersistence, browserLocalPersistence, browserSessionPersistence } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-auth.js";
import { getFirestore, initializeFirestore, persistentLocalCache, persistentMultipleTabManager, terminate, clearIndexedDbPersistence, waitForPendingWrites, collection, doc, setDoc, addDoc, getDocs, getDoc, onSnapshot, query, limit, limitToLast, startAfter, endBefore, orderBy, deleteDoc, serverTimestamp, updateDoc, where } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-firestore.js";

// The Firebase web config (firebase-web-config.js, shared with the public site). A page may still set
// window.__ENV__ to point at another project, otherwise those values are used.
const __ENV__ = (typeof window !== 'undefined' && window.__ENV__) || {};

const firebaseConfig = {
    apiKey:            __ENV__.FIREBASE_API_KEY || FIREBASE_WEB_CONFIG.apiKey,
    authDomain:        __ENV__.FIREBASE_AUTH_DOMAIN || FIREBASE_WEB_CONFIG.authDomain,
    projectId:         __ENV__.FIREBASE_PROJECT_ID || FIREBASE_WEB_CONFIG.projectId,
    storageBucket:     __ENV__.FIREBASE_STORAGE_BUCKET || FIREBASE_WEB_CONFIG.storageBucket,
    messagingSenderId: __ENV__.FIREBASE_MESSAGING_SENDER_ID || FIREBASE_WEB_CONFIG.messagingSenderId,
    appId:             __ENV__.FIREBASE_APP_ID || FIREBASE_WEB_CONFIG.appId,
};

// Initialize Firebase only once
let app;
if (!getApps().length) {
    app = initializeApp(firebaseConfig);
} else {
    app = getApps()[0];
}

const auth = getAuth(app);
// Offline copy: Firestore keeps the documents this browser has read, and the changes it has not sent
// yet, in IndexedDB. With no internet (or while Firebase is unreachable) pages still read from that copy
// and saves wait in the queue, then go up by themselves when the connection is back. Several tabs and
// the shell's iframe share the one copy. Signing out wipes it (signOut below), so a shared computer
// does not keep company data.
let db;
try {
    db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
} catch (e) {
    db = getFirestore(app); // already set up in this page, or the browser has no IndexedDB (private mode)
}

// Changes still waiting in the offline queue, from any tab or frame (they share one IndexedDB copy).
// Reads Firestore's own "mutations" store; null if that cannot be read.
function unsentCount() {
    return new Promise((resolve) => {
        try {
            const req = indexedDB.open(`firestore/[DEFAULT]/${firebaseConfig.projectId}/main`);
            req.onupgradeneeded = () => { req.transaction.abort(); resolve(0); }; // no copy yet
            req.onerror = () => resolve(null);
            req.onsuccess = () => {
                const idb = req.result;
                if (!idb.objectStoreNames.contains('mutations')) { idb.close(); return resolve(0); }
                const c = idb.transaction('mutations', 'readonly').objectStore('mutations').count();
                c.onsuccess = () => { idb.close(); resolve(c.result); };
                c.onerror = () => { idb.close(); resolve(null); };
            };
        } catch (e) { resolve(null); }
    });
}

// Sign out, then delete the offline copy so a shared computer keeps no company data. Changes that never
// reached the server would be lost with it: wait a little for them, then ask before going on.
async function signOut(a) {
    if (a === auth) {
        let left = await unsentCount();
        for (let i = 0; left && i < 8; i++) { await new Promise((r) => setTimeout(r, 750)); left = await unsentCount(); }
        if (left && !confirm(`ยังมีข้อมูล ${left} รายการที่ยังไม่ได้ส่งขึ้นระบบ (ยังไม่มีอินเทอร์เน็ต)\nถ้าออกจากระบบตอนนี้ ข้อมูลนั้นจะหาย\n\nกด "ตกลง" เพื่อออกเลย หรือ "ยกเลิก" เพื่อรอให้ออนไลน์ก่อน`)) {
            throw new Error('ยกเลิกการออกจากระบบ: ยังมีข้อมูลรอส่ง');
        }
    }
    await authSignOut(a);
    if (a === auth) {
        try { await terminate(db); await clearIndexedDbPersistence(db); } catch (e) { console.warn('Offline copy not cleared', e); }
    }
}

// Resolves when every change made in this page has reached the server.
const synced = () => waitForPendingWrites(db);

// A write's promise settles only when the server has it, so offline it would wait forever. This waits
// a few seconds at most: true = on the server, false = kept in the offline queue (sent later by itself).
// A rejected write (rules, bad data) still throws.
function settle(write, ms) {
    return Promise.race([
        write.then(() => true),
        new Promise((r) => setTimeout(() => r(false), ms || (navigator.onLine === false ? 300 : 6000)))
    ]);
}

// A bar at the foot of back-office pages while the browser is offline. Inside the shell only the
// shell shows it, not the page in its iframe.
(function offlineBar() {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const path = window.KCHide ? window.KCHide.path() : location.pathname;
    if (!/^\/back-office\//.test(path) || (window.parent !== window && window.parent.KCShell)) return;
    let bar = null, timer = 0;
    const show = (text, ok) => {
        if (!bar) {
            bar = document.createElement('div');
            bar.setAttribute('role', 'status');
            bar.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483000;max-width:calc(100% - 32px);padding:9px 16px;border-radius:10px;font:500 13px/1.4 system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.18)';
            document.body.appendChild(bar);
        }
        bar.style.background = ok ? '#1f6f4a' : '#2b2f36';
        bar.style.color = '#fff';
        bar.textContent = text;
        bar.hidden = false;
        clearTimeout(timer);
        if (ok) timer = setTimeout(() => { bar.hidden = true; }, 3500);
    };
    const offline = () => show('ออฟไลน์อยู่: ดูและบันทึกต่อได้ ข้อมูลเก็บไว้ในเครื่องก่อน แล้วส่งขึ้นระบบเมื่อกลับมาออนไลน์');
    const online = () => {
        show('กลับมาออนไลน์แล้ว กำลังส่งข้อมูลที่ค้างไว้…');
        synced().then(() => { if (navigator.onLine !== false) show('ส่งข้อมูลขึ้นระบบครบแล้ว', true); }).catch(() => {});
    };
    addEventListener('offline', offline);
    addEventListener('online', online);
    if (navigator.onLine === false) {
        if (document.body) offline(); else addEventListener('DOMContentLoaded', offline);
    }
})();

export { 
    app, 
    auth, 
    db, 
    onAuthStateChanged, 
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    setPersistence,
    browserLocalPersistence,
    browserSessionPersistence,
    collection, 
    doc, 
    setDoc, 
    addDoc,
    getDocs,
    getDoc,
    onSnapshot,
    query, 
    limit, 
    limitToLast, 
    startAfter, 
    endBefore, 
    orderBy, 
    deleteDoc, 
    serverTimestamp, 
    updateDoc, 
    where,
    synced,
    settle
};
