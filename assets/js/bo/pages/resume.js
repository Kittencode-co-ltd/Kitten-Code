// CV / Resume editor. One private CV per person at resumes/{uid}; a local draft keeps working even before the rules are deployed.
import { db, auth, doc, getDoc, getDocs, collection, setDoc, serverTimestamp, onAuthStateChanged } from '../core/firebase-config.js';
import { esc, toast } from '../core/session.js';
import { resizeToJpeg, validPhoto } from '../../card/card-lib.js';

const R = window.KCResume, $ = (id) => document.getElementById(id);
const BASIC = [['name', 'ชื่อ–นามสกุล', 1], ['position', 'ตำแหน่งที่ต้องการ / ตำแหน่งปัจจุบัน', 1], ['phone', 'เบอร์โทร'], ['email', 'อีเมล'], ['address', 'ที่อยู่', 1], ['website', 'เว็บไซต์ / Portfolio'], ['linkedin', 'LinkedIn'], ['birthDate', 'วันเกิด (พิมพ์เอง)'], ['nationality', 'สัญชาติ']];
const LIST_KEYS = Object.keys(R.LISTS);
const SCALARS = ['template', 'lang', 'density', 'accent', 'photo', 'showPhoto', 'showPersonal', 'name', 'position', 'phone', 'email', 'address', 'website', 'linkedin', 'birthDate', 'nationality', 'summary'];
const MAX_ITEMS = 100;   // same cap as firestore.rules

let canAuto = false, autoTimer = 0, openSecs = null, truncated = false, viewing = null, uid = '', S = blank(), remote = false, timer = 0, saving = false;

function blank() {
    const s = { template: 'formal', lang: 'th', density: 'normal', accent: 'blue', photo: '', showPhoto: true, showPersonal: false, name: '', position: '', phone: '', email: '', address: '', website: '', linkedin: '', birthDate: '', nationality: '', summary: '' };
    LIST_KEYS.forEach((k) => { s[k] = []; }); return s;
}
function normalize(d) {
    const s = blank();
    SCALARS.forEach((k) => { if (d[k] !== undefined && d[k] !== null) s[k] = typeof s[k] === 'boolean' ? !!d[k] : String(d[k]); });
    if (!R.TEMPLATES[s.template]) s.template = 'formal';
    if (s.lang !== 'en') s.lang = 'th';
    if (!['compact', 'normal', 'relaxed'].includes(s.density)) s.density = 'normal';
    if (!R.ACCENTS[s.accent]) s.accent = 'blue';
    if (!validPhoto(s.photo)) s.photo = '';
    LIST_KEYS.forEach((k) => { if (Array.isArray(d[k])) { if (d[k].length > MAX_ITEMS) truncated = true; s[k] = d[k].slice(0, MAX_ITEMS).map((it) => { const o = {}; R.LISTS[k].fields.forEach(([f]) => { o[f] = String((it && it[f]) ?? ''); }); return o; }); } });
    return s;
}
const draftKey = () => `kc_resume_draft_${uid}`;
const tsMs = (v) => (v && typeof v.toMillis === 'function' ? v.toMillis() : v && v.seconds ? v.seconds * 1000 : 0);
const saveLocal = () => { try { localStorage.setItem(draftKey(), JSON.stringify({ data: S, remote, savedAt: Date.now() })); } catch (e) { /* storage blocked */ } };

onAuthStateChanged(auth, async (user) => {
    if (!user) { window.location.replace('login.html'); return; }
    uid = user.uid; await load(user); buildForm(); fillForm(); render(); meter(); loadTeam();
    if (truncated) toast(`บางหัวข้อมีรายการเกิน ${MAX_ITEMS} รายการ ส่วนที่เกินถูกตัดออก`, false);
});

async function load(user) {
    let remoteData = null, local = null;
    try { const s = await getDoc(doc(db, 'resumes', uid)); if (s.exists()) remoteData = s.data(); } catch (e) { console.warn('resume read', e.code || e.message); }
    try { local = JSON.parse(localStorage.getItem(draftKey()) || 'null'); } catch (e) { local = null; }
    // A draft that predates the saved copy (saved later from another device) must not win.
    if (local && !local.remote && remoteData && tsMs(remoteData.updatedAt) > (local.savedAt || 0)) { try { localStorage.removeItem(draftKey()); } catch (e) { /* ignore */ } local = null; status.msg = 'ใช้ฉบับที่บันทึกในระบบ เพราะใหม่กว่าฉบับร่างในเครื่อง'; }
    if (local && local.data && (!local.remote || !remoteData)) { S = normalize(local.data); remote = !!local.remote && !!remoteData; status(local.remote ? '' : 'เปิดฉบับร่างในเครื่อง ยังไม่ได้บันทึกเข้าระบบ'); return; }
    canAuto = !!remoteData;
    if (remoteData) { S = normalize(remoteData); remote = true; return; }
    // First visit: start from the staff profile
    let u = {}; try { const s = await getDoc(doc(db, 'users', uid)); u = s.exists() ? s.data() : {}; } catch (e) { /* ignore */ }
    S = blank(); S.name = [u.firstName, u.lastName].filter(Boolean).join(' '); S.position = u.position || ''; S.phone = u.phone || ''; S.email = u.email || user.email || '';
}

function status(extra) {
    const el = $('rs-status'); if (!el) return;
    const pages = status.pages ? `ประมาณ ${status.pages} หน้า A4${status.fit || ''}` : '';
    if (viewing) { el.textContent = `กำลังดู CV ของ ${viewing.name} (อ่านอย่างเดียว) · ${status.pages ? `ประมาณ ${status.pages} หน้า A4` : ''}`; return; }
    const st = extra || (remote ? 'บันทึกการเปลี่ยนแปลงทั้งหมดแล้ว (เห็นเฉพาะคุณและแอดมิน)' : 'บันทึกฉบับร่างในเครื่องแล้ว — กด "บันทึก" เพื่อเก็บเข้าระบบ');
    el.textContent = [st, pages].filter(Boolean).join(' · ');
}

function entryHtml(key, it, i, n) {
    const fs = R.LISTS[key].fields.map(([f, label, kind, full, ph]) => {
        const id = `rs-${key}-${i}-${f}`;
        const input = kind === 'textarea' ? `<textarea id="${id}" rows="3" data-list="${key}" data-i="${i}" data-f="${f}">${esc(it[f])}</textarea>`
            : `<input id="${id}" type="text" value="${esc(it[f])}" placeholder="${esc(ph || '')}" data-list="${key}" data-i="${i}" data-f="${f}">`;
        return `<div class="form-group${full ? ' full-width' : ''}"><label for="${id}">${esc(label)}</label>${input}</div>`;
    }).join('');
    return `<div class="item-entry rs-entry"><div class="rs-tools"><button type="button" data-mv="-1" data-list="${key}" data-i="${i}" ${i === 0 ? 'disabled' : ''} title="เลื่อนขึ้น">↑</button><button type="button" data-mv="1" data-list="${key}" data-i="${i}" ${i === n - 1 ? 'disabled' : ''} title="เลื่อนลง">↓</button><button type="button" data-rm="1" data-list="${key}" data-i="${i}" title="ลบ">✕</button></div><div class="form-grid">${fs}</div></div>`;
}
function listBody(key) { const a = S[key]; return a.length ? a.map((it, i) => entryHtml(key, it, i, a.length)).join('') : '<p class="rs-hint">ยังไม่มีรายการ</p>'; }

function buildForm() {
    $('rs-tpls').innerHTML = Object.entries(R.TEMPLATES).map(([k, t]) => `<button type="button" class="rs-tpl" data-tpl="${k}"><span class="rs-mini ${k}"></span><b>${esc(t.th)}</b><small>${esc(t.desc)}</small></button>`).join('');
    $('rs-acs').innerHTML = R.ACCENT_NAMES.map(([k, l]) => `<button type="button" class="rs-ac" data-ac="${k}" style="background:${R.ACCENTS[k]}" aria-label="${esc(l)}" title="${esc(l)}"></button>`).join('');
    $('rs-basic').innerHTML = BASIC.map(([k, label, full]) => `<div class="form-group${full ? ' full-width' : ''}"><label for="in-${k}">${esc(label)}</label><input id="in-${k}" type="text" data-base="${k}"></div>`).join('');
    $('rs-lists').innerHTML = LIST_KEYS.map((k) => `<div class="form-section rs-lsec" id="rs-sec-${k}"><div class="flex-between"><h3 data-tg="${k}">${esc(R.LISTS[k].th)}<span class="rs-cnt" id="rs-cnt-${k}"></span></h3><button type="button" class="btn btn-secondary btn-sm" data-add="${k}"><i class="fas fa-plus"></i> เพิ่ม${esc(R.LISTS[k].add)}</button></div><div id="rs-list-${k}"></div></div>`).join('');
    const form = $('resume-form');
    form.addEventListener('input', (e) => {
        const t = e.target;
        if (t.dataset.base) S[t.dataset.base] = t.value;
        else if (t.dataset.list && t.dataset.f !== undefined) { const it = S[t.dataset.list][Number(t.dataset.i)]; if (it) it[t.dataset.f] = t.value; }
        else if (t.id === 'in-summary') S.summary = t.value;
        else if (t.id === 'in-showPhoto') S.showPhoto = t.checked;
        else if (t.id === 'in-showPersonal') S.showPersonal = t.checked;
        else return;
        changed();
    });
    form.addEventListener('click', (e) => {
        const tg = e.target.closest('[data-tg]'); if (tg) { toggleSec(tg.dataset.tg); return; }
        const b = e.target.closest('button'); if (!b) return;
        if (b.closest('#rs-density')) { S.density = b.dataset.v; fillForm(); changed(); }
        else if (b.dataset.tpl) { S.template = b.dataset.tpl; const t = R.TEMPLATES[S.template]; S.showPhoto = t.photo; S.showPersonal = t.personal; fillForm(); changed(); }
        else if (b.closest('#rs-lang')) { S.lang = b.dataset.v; fillForm(); changed(); }
        else if (b.dataset.ac) { S.accent = b.dataset.ac; fillForm(); changed(); }
        else if (b.dataset.add) { const k = b.dataset.add; if (S[k].length >= MAX_ITEMS) return toast(`เพิ่มได้ไม่เกิน ${MAX_ITEMS} รายการ`, false); const o = {}; R.LISTS[k].fields.forEach(([f]) => { o[f] = ''; }); S[k].push(o); openSec(k); $(`rs-list-${k}`).innerHTML = listBody(k); changed(); const last = $(`rs-list-${k}`).querySelector('.rs-entry:last-child input, .rs-entry:last-child textarea'); if (last) last.focus(); }
        else if (b.dataset.rm) { const k = b.dataset.list, i = Number(b.dataset.i); S[k].splice(i, 1); $(`rs-list-${k}`).innerHTML = listBody(k); changed(); }
        else if (b.dataset.mv) { const k = b.dataset.list, i = Number(b.dataset.i), j = i + Number(b.dataset.mv); if (j < 0 || j >= S[k].length) return; [S[k][i], S[k][j]] = [S[k][j], S[k][i]]; $(`rs-list-${k}`).innerHTML = listBody(k); changed(); }
    });
    $('rs-photo-file').addEventListener('change', async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { S.photo = await resizeToJpeg(f, 360, 480); S.showPhoto = true; fillForm(); changed(); } catch (err) { toast(err.message, false); } });
    $('rs-photo-rm').addEventListener('click', () => { S.photo = ''; fillForm(); changed(); });
    addEventListener('resize', () => render());
    addEventListener('beforeprint', () => { document.body.dataset.t = document.title; document.title = `CV ${(viewing ? viewing.name : S.name) || ''}`.trim(); });
    addEventListener('afterprint', () => { if (document.body.dataset.t) document.title = document.body.dataset.t; });
    const orig = window.switchDocMobileTab; window.switchDocMobileTab = (m) => { if (orig) orig(m); setTimeout(render, 60); };
}

function fillForm() {
    document.querySelectorAll('.rs-tpl').forEach((b) => b.classList.toggle('on', b.dataset.tpl === S.template));
    document.querySelectorAll('#rs-lang button').forEach((b) => b.classList.toggle('on', b.dataset.v === S.lang));
    document.querySelectorAll('.rs-ac').forEach((b) => b.classList.toggle('on', b.dataset.ac === S.accent));
    BASIC.forEach(([k]) => { $(`in-${k}`).value = S[k] || ''; });
    $('in-summary').value = S.summary; $('in-showPhoto').checked = S.showPhoto; $('in-showPersonal').checked = S.showPersonal;
    $('rs-thumb').innerHTML = S.photo ? `<img src="${S.photo}" alt="">` : S.name.trim() ? `<span class="rs-initials">${esc(([...S.name.trim()].filter((ch) => !/[เแโใไ\s"'()]/.test(ch))[0] || '?').toUpperCase())}</span>` : '<i class="fas fa-user"></i>'; $('rs-photo-rm').hidden = !S.photo;
    document.querySelectorAll('#rs-density button').forEach((b) => b.classList.toggle('on', b.dataset.v === S.density));
    if (!openSecs) openSecs = new Set(LIST_KEYS.filter((k) => S[k].length || ['education', 'experience', 'skills'].includes(k)));
    LIST_KEYS.forEach((k) => { $(`rs-list-${k}`).innerHTML = listBody(k); });
    paintSecs();
}
function paintSecs() { LIST_KEYS.forEach((k) => { $(`rs-sec-${k}`).classList.toggle('rs-collapsed', !openSecs.has(k)); const c = $(`rs-cnt-${k}`); if (c) c.textContent = S[k].length ? `· ${S[k].length}` : ''; }); }
function toggleSec(k) { openSecs.has(k) ? openSecs.delete(k) : openSecs.add(k); paintSecs(); }
function openSec(k) { openSecs.add(k); paintSecs(); }
function changed() {
    remote = false; render(); paintSecs(); meter(); clearTimeout(timer); timer = setTimeout(() => { saveLocal(); status(); }, 400);
    clearTimeout(autoTimer); if (canAuto && !viewing) autoTimer = setTimeout(() => { if (S.name.trim()) doSave(true); }, 4000);
}
// How complete is the CV? A short checklist with the next things to add.
function meter() {
    const p = payload(), t = R.TEMPLATES[S.template] || {}, has = (k) => p[k].length > 0;
    const checks = [['ชื่อ', !!p.name], ['ช่องทางติดต่อ', !!(p.phone || p.email)], ['สรุปประวัติ', !!p.summary], ['การศึกษา', has('education')], ['ประสบการณ์หรือผลงาน', has('experience') || has('projects') || has('publications')], ['ทักษะ', has('skills') || has('languages')]];
    if (t.photo) checks.push(['รูปถ่าย', !!p.photo]);
    const done = checks.filter((c) => c[1]).length, pct = Math.round(done / checks.length * 100), miss = checks.filter((c) => !c[1]).map((c) => c[0]);
    $('rs-meter').innerHTML = `<b>ความครบถ้วน ${pct}%</b><div class="rs-meter-bar"><i style="width:${pct}%"></i></div><small>${miss.length ? 'ยังขาด: ' + esc(miss.join(' · ')) : 'ครบทุกหัวข้อหลักแล้ว ตรวจคำสะกดอีกรอบแล้วพิมพ์ได้เลย'}</small>`;
}
function render() {
    const c = $('preview-panel'); if (!c || !window.KCResume) return;
    const top = c.scrollTop, { pages, fill } = R.render(viewing ? viewing.data : S, c); c.scrollTop = top; status.pages = pages; status.fit = pages === 2 && fill < 1.12 && S.density !== 'compact' ? ' · เกินหน้าเดียวนิดเดียว ลองโหมด "กะทัดรัด"' : ''; status(status.msg); }

function payload() {
    const o = {}; SCALARS.forEach((k) => { o[k] = typeof S[k] === 'boolean' ? S[k] : String(S[k] || '').trim(); });
    LIST_KEYS.forEach((k) => { o[k] = S[k].map((it) => { const r = {}; R.LISTS[k].fields.forEach(([f]) => { r[f] = String(it[f] || '').trim(); }); return r; }).filter((it) => Object.values(it).some(Boolean)).slice(0, MAX_ITEMS); });
    return o;
}
window.saveResume = () => doSave(false);
window.kcResume = { payload: () => payload(), uid: () => uid };
async function doSave(silent) {
    if (saving) return; if (!S.name.trim()) { if (!silent) toast('กรุณากรอกชื่อ–นามสกุลก่อนบันทึก', false); return; }
    saving = true; const btn = $('btn-save-cloud'); if (!silent) btn.disabled = true;
    try {
        await setDoc(doc(db, 'resumes', uid), { ...payload(), uid, updatedAt: serverTimestamp() });
        remote = true; canAuto = true; saveLocal(); status.msg = ''; status(); if (!silent) toast('บันทึก CV แล้ว');
    } catch (err) {
        console.error(err); saveLocal();
        if (silent) { canAuto = false; status('บันทึกอัตโนมัติไม่สำเร็จ — กด "บันทึก" เอง'); return; }
        toast(err.code === 'permission-denied' ? 'ยังบันทึกเข้าระบบไม่ได้ (รอทีม deploy กฎ Firestore) — ฉบับร่างเก็บในเครื่องแล้ว พิมพ์ได้ตามปกติ' : 'บันทึกไม่สำเร็จ: ' + err.message, false);
    } finally { saving = false; btn.disabled = false; }
}
window.useSample = function () {
    const sm = R.SAMPLE[S.lang === 'en' ? 'en' : 'th'];
    if (payload().summary || LIST_KEYS.some((k) => payload()[k].length)) { if (!confirm('แทนที่เนื้อหาที่กรอกไว้ด้วยข้อมูลตัวอย่าง?')) return; }
    const keep = { template: S.template, lang: S.lang, accent: S.accent, photo: S.photo, showPhoto: S.showPhoto, showPersonal: true };
    S = normalize({ ...sm, ...keep }); fillForm(); changed();
};
window.clearResume = function () { if (!confirm('ล้างข้อมูลในฟอร์มทั้งหมด?\n(ข้อมูลที่บันทึกในระบบแล้วจะไม่ถูกลบจนกว่าจะกดบันทึกทับ)')) return; S = blank(); remote = false; fillForm(); changed(); };
window.downloadResume = function () {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ kind: 'kc-resume', ...payload() }, null, 2)], { type: 'application/json' }));
    a.download = `cv-${(S.name || 'resume').replace(/[^\w฀-๿-]+/g, '_')}.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
};
window.loadResumeFile = function (input) {
    const f = input.files && input.files[0]; if (!f) return; const r = new FileReader();
    r.onload = () => { try { const d = JSON.parse(r.result); if (d.kind !== 'kc-resume') throw new Error('ไม่ใช่ไฟล์ CV สำรอง'); truncated = false; S = normalize(d); if (truncated) toast(`บางหัวข้อเกิน ${MAX_ITEMS} รายการ ส่วนที่เกินถูกตัดออก`, false); fillForm(); changed(); if (!truncated) toast('โหลดไฟล์สำรองแล้ว'); } catch (e) { toast(e.message || 'อ่านไฟล์ไม่ได้', false); } input.value = ''; };
    r.readAsText(f);
};

// Admin only: read-only view of other people's CVs (the rules let admins read, never write).
async function loadTeam() {
    let admin = false;
    try { const s = await getDoc(doc(db, 'users', uid)); admin = s.exists() && s.data().role === 'admin'; } catch (e) { /* not admin / blocked */ }
    if (!admin) return;
    try {
        const snap = await getDocs(collection(db, 'resumes'));
        const rows = snap.docs.map((x) => ({ id: x.id, ...x.data() })).filter((r) => r.id !== uid).sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'th'));
        $('rs-team').hidden = false;
        $('rs-team-list').innerHTML = (viewing ? '<button type="button" class="btn btn-secondary btn-sm" data-back="1" style="margin-bottom:0.6rem">← กลับไป CV ของฉัน</button>' : '')
            + (rows.length ? rows.map((r) => `<div class="flex-between" style="margin-bottom:0.4rem"><span><b>${esc(r.name || '—')}</b><br><small class="rs-mut">${esc(r.position || '')} · ${esc((R.TEMPLATES[r.template] || R.TEMPLATES.formal).th)}</small></span><button type="button" class="btn btn-secondary btn-sm" data-view="${esc(r.id)}">ดู / พิมพ์</button></div>`).join('') : '<p class="rs-hint">ยังไม่มีใครบันทึก CV</p>');
        $('rs-team-list').onclick = (e) => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.back) { viewing = null; render(); loadTeam(); return; }
            const r = rows.find((x) => x.id === b.dataset.view); if (!r) return;
            viewing = { name: r.name || '', data: normalize(r) }; render(); loadTeam();
            const m = window.switchDocMobileTab; if (m) m('preview');
        };
    } catch (e) { console.warn('team CVs', e.code || e.message); }
}
