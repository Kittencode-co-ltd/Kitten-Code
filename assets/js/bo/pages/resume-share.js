// Share links for the CV: writes a trimmed copy to cv_shares/{random token}; the private CV is never exposed.
import { db, auth, doc, setDoc, deleteDoc, getDocs, collection, query, where, serverTimestamp, onAuthStateChanged } from '../core/firebase-config.js';
import { esc, toast } from '../core/session.js';
import { makeQr } from '../../card/card-lib.js';

const $ = (id) => document.getElementById(id);
const MAX_LINKS = 5, DAY = 864e5;
let uid = '', links = [], busy = false;

// a 24-letter link key; each letter is picked evenly (bytes that would favour the first letters are skipped)
const token = () => {
    const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789', max = 256 - (256 % abc.length);
    let out = '';
    while (out.length < 24) for (const n of crypto.getRandomValues(new Uint8Array(32))) if (n < max && out.length < 24) out += abc[n % abc.length];
    return out;
};
const when = (v) => (v && typeof v.toDate === 'function' ? v.toDate() : v && v.seconds ? new Date(v.seconds * 1000) : new Date(v));
const urlOf = (id) => new URL('/cv?k=' + id, location.href).href;

// Only what the owner ticked goes into the shared copy.
function trimmed() {
    const d = window.kcResume.payload(), on = (id) => $(id).checked;
    if (!on('sh-email')) d.email = '';
    if (!on('sh-phone')) d.phone = '';
    if (!on('sh-address')) d.address = '';
    if (!on('sh-photo')) { d.photo = ''; d.showPhoto = false; }
    if (!on('sh-personal')) { d.birthDate = ''; d.nationality = ''; d.showPersonal = false; }
    if (!on('sh-references')) d.references = [];
    return d;
}
const failText = (e) => (e.code === 'permission-denied' ? 'ยังแชร์ไม่ได้ (รอทีม deploy กฎ Firestore หรือไม่มีสิทธิ์)' : 'ทำรายการไม่สำเร็จ: ' + e.message);

async function load() {
    try { links = (await getDocs(query(collection(db, 'cv_shares'), where('uid', '==', uid)))).docs.map((x) => ({ ...x.data(), id: x.id })).sort((a, b) => when(b.expiresAt) - when(a.expiresAt)); }
    catch (e) { console.warn('shares', e.code || e.message); links = []; }
    paint();
}
function paint() {
    $('sh-list').innerHTML = links.map((l) => {
        const end = when(l.expiresAt), dead = end < new Date();
        return `<div class="sh-link" data-id="${esc(l.id)}"><div class="sh-row"><b>${dead ? 'หมดอายุแล้ว' : 'เปิดได้ถึง ' + esc(end.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' }))}</b></div>
            <input type="text" readonly value="${esc(urlOf(l.id))}" aria-label="ลิงก์แชร์">
            <div class="sh-row">${dead ? '' : '<button type="button" class="btn btn-secondary btn-sm" data-a="copy">คัดลอก</button><a class="btn btn-secondary btn-sm" data-a="open" target="_blank" rel="noopener" href="' + esc(urlOf(l.id)) + '">ดูแบบคนนอก</a><button type="button" class="btn btn-secondary btn-sm" data-a="qr">QR</button><button type="button" class="btn btn-secondary btn-sm" data-a="update">อัปเดตเนื้อหา</button>'}
            <button type="button" class="btn btn-outline-danger btn-sm" data-a="off">ปิดลิงก์</button></div><div class="sh-qr" hidden></div></div>`;
    }).join('');
}
async function make() {
    if (busy) return;
    const d = trimmed();
    if (!d.name) return toast('กรุณากรอกชื่อ–นามสกุลก่อน', false);
    if (links.length >= MAX_LINKS) return toast(`มีลิงก์ได้ไม่เกิน ${MAX_LINKS} อัน ปิดอันเก่าก่อน`, false);
    busy = true; $('sh-make').disabled = true;
    try {
        const id = token(), days = Number($('sh-days').value) || 30;
        await setDoc(doc(db, 'cv_shares', id), { ...d, uid, expiresAt: new Date(Date.now() + days * DAY), updatedAt: serverTimestamp() });
        await load(); toast('สร้างลิงก์แล้ว');
    } catch (e) { console.error(e); toast(failText(e), false); }
    busy = false; $('sh-make').disabled = false;
}
$('sh-make').addEventListener('click', make);
$('sh-list').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-a]'); if (!b || b.dataset.a === 'open') return;
    const box = b.closest('.sh-link'), l = links.find((x) => x.id === box.dataset.id); if (!l) return;
    if (b.dataset.a === 'copy') { try { await navigator.clipboard.writeText(urlOf(l.id)); toast('คัดลอกลิงก์แล้ว'); } catch (x) { box.querySelector('input').select(); toast('เลือกข้อความแล้ว กดคัดลอกเอง'); } }
    else if (b.dataset.a === 'qr') { const q = box.querySelector('.sh-qr'); q.hidden = !q.hidden; if (!q.hidden) makeQr(q, urlOf(l.id), 150); }
    else if (b.dataset.a === 'update') {
        if (!confirm('แทนที่เนื้อหาในลิงก์นี้ด้วย CV ปัจจุบัน (ตามช่องที่ติ๊กไว้ด้านบน)?')) return;
        try { await setDoc(doc(db, 'cv_shares', l.id), { ...trimmed(), uid, expiresAt: when(l.expiresAt), updatedAt: serverTimestamp() }); await load(); toast('อัปเดตลิงก์แล้ว'); } catch (x) { console.error(x); toast(failText(x), false); }
    } else if (b.dataset.a === 'off') {
        if (!confirm('ปิดลิงก์นี้? คนที่มีลิงก์จะเปิดไม่ได้อีก')) return;
        try { await deleteDoc(doc(db, 'cv_shares', l.id)); await load(); toast('ปิดลิงก์แล้ว'); } catch (x) { console.error(x); toast(failText(x), false); }
    }
});
onAuthStateChanged(auth, (u) => { if (u) { uid = u.uid; load(); } });
