// Portfolio editor. One page per person at portfolios/{slug}; public once published. users/{uid}.portfolioSlug remembers which one is mine.
import { db, auth, collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, serverTimestamp } from '../core/firebase-config.js';
import { requireUser, esc, toast } from '../core/session.js';
import { resizeToJpeg, validPhoto, makeQr, ACCENTS, SLUG_RE } from '../../card/card-lib.js';
import { folioHtml, validImg, MAX_ITEMS } from '../../card/folio-lib.js';

const $ = (id) => document.getElementById(id);
const BASIC = [['name', 'ชื่อ–นามสกุล *', 'text', 1, 80], ['headline', 'ตำแหน่ง / หัวข้อแนะนำตัว', 'text', 1, 120], ['bio', 'แนะนำตัวสั้นๆ', 'textarea', 1, 600], ['email', 'อีเมล', 'email', 0, 100], ['phone', 'เบอร์โทร', 'tel', 0, 30],
    ['website', 'เว็บไซต์', 'text', 0, 200], ['linkedin', 'LinkedIn', 'text', 0, 200], ['github', 'GitHub / Behance', 'text', 0, 200], ['skills', 'ทักษะ (คั่นด้วยจุลภาค)', 'text', 1, 400]];
const ITEM_F = [['title', 'ชื่อผลงาน', 'text', 1, 100], ['role', 'บทบาท', 'text', 0, 80], ['year', 'ปี', 'text', 0, 20], ['link', 'ลิงก์ผลงาน', 'text', 1, 200], ['tags', 'แท็ก (คั่นด้วยจุลภาค)', 'text', 1, 120], ['desc', 'รายละเอียด', 'textarea', 1, 500]];
const AC_BG = { brand: '#ff4a17', blue: '#0a72e8', violet: '#5b3cc4', green: '#16803c', amber: '#a15c00', rose: '#c2255c', ink: '#1c1b19' };
const BASE = new URL('/folio', location.href);
const urlOf = (slug) => `${BASE.origin}${BASE.pathname}?u=${encodeURIComponent(slug)}`;
const draftKey = () => `kc_folio_draft_${uid}`;

let canAuto = false, autoTimer = 0, me, uid, saved = null, savedSlug = '', userDoc = {}, dirty = false, draftTimer = 0;
let S = { published: false, name: '', headline: '', bio: '', email: '', phone: '', website: '', linkedin: '', github: '', skills: '', accent: 'blue', lang: 'th', layout: 'grid', photo: '', items: [] };

(async function init() {
    me = await requireUser(); uid = auth.currentUser.uid;
    try { const s = await getDoc(doc(db, 'users', uid)); userDoc = s.exists() ? s.data() : {}; } catch (e) { console.warn(e); }
    $('pf-basic').innerHTML = BASIC.map(([k, l, t, full, max]) => `<div class="form-group${full ? ' full' : ''}"><label for="pf-${k}">${esc(l)}</label>` + (t === 'textarea' ? `<textarea id="pf-${k}" rows="3" maxlength="${max}"></textarea>` : `<input id="pf-${k}" type="${t}" maxlength="${max}">`) + '</div>').join('');
    $('pf-acs').innerHTML = ACCENTS.map(([k, l]) => `<button type="button" class="pf-ac" data-ac="${k}" style="background:${AC_BG[k]}" aria-label="${esc(l)}" title="${esc(l)}"></button>`).join('');
    $('pf-base').textContent = `${BASE.host}${BASE.pathname}?u=`;

    let existing = null;
    if (userDoc.portfolioSlug) { try { const s = await getDoc(doc(db, 'portfolios', userDoc.portfolioSlug)); if (s.exists()) { existing = s.data(); savedSlug = userDoc.portfolioSlug; } } catch (e) { console.warn(e); } }
    S = norm(existing || { ...S, name: [userDoc.firstName, userDoc.lastName].filter(Boolean).join(' '), headline: userDoc.position || '', email: userDoc.email || auth.currentUser.email || '', phone: userDoc.phone || '' });
    saved = existing; canAuto = !!existing; $('pf-slug').value = savedSlug || suggestSlug();
    try {
        const dr = JSON.parse(localStorage.getItem(draftKey()) || 'null'); const remoteMs = existing && existing.updatedAt && typeof existing.updatedAt.toMillis === 'function' ? existing.updatedAt.toMillis() : 0;
        if (dr && remoteMs > (dr.savedAt || 0)) { localStorage.removeItem(draftKey()); setTimeout(() => toast('ใช้ฉบับที่บันทึกในระบบ เพราะใหม่กว่าฉบับร่างในเครื่อง'), 600); }
        else if (dr && dr.data) { S = norm(dr.data); $('pf-slug').value = dr.slug || $('pf-slug').value; dirty = true; setTimeout(() => toast('เปิดฉบับร่างที่ยังไม่ได้บันทึก'), 600); }
    } catch (e) { /* ignore */ }
    fillForm(); renderItems(); refresh();
    $('pf-form').addEventListener('input', onInput); $('pf-form').addEventListener('click', onClick);
    $('pf-form').addEventListener('submit', (e) => { e.preventDefault(); doSave(false); });
    $('pf-photo-file').addEventListener('change', async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { S.photo = await resizeToJpeg(f, 360, 460); touch(); paintPhoto(); } catch (err) { toast(err.message, false); } });
    $('pf-photo-rm').addEventListener('click', () => { S.photo = ''; touch(); paintPhoto(); });
    $('pf-add').addEventListener('click', () => { if (S.items.length >= MAX_ITEMS) return toast(`เพิ่มได้ไม่เกิน ${MAX_ITEMS} ผลงาน`, false); S.items.push({ title: '', role: '', year: '', link: '', tags: '', desc: '', img: '' }); renderItems(); touch(); });
    $('pf-import').addEventListener('click', importCv); $('pf-qr').addEventListener('click', downloadQr);
    $('pf-copy').addEventListener('click', copy); $('pf-share-btn').addEventListener('click', share);
    $('pf-print').addEventListener('click', () => { const u = $('pf-url').value; if (u) window.open(u, '_blank', 'noopener'); else toast('ตั้งชื่อลิงก์และบันทึกก่อน', false); });
    new MutationObserver(themeSync).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if (me.isAdmin) loadTeam();
})();

function norm(d) {
    const o = { published: !!d.published, accent: ACCENTS.some((a) => a[0] === d.accent) ? d.accent : 'blue', lang: d.lang === 'en' ? 'en' : 'th', layout: d.layout === 'list' ? 'list' : 'grid', photo: validPhoto(d.photo) ? d.photo : '', items: [] };
    BASIC.forEach(([k]) => { o[k] = String(d[k] || ''); });
    o.items = (Array.isArray(d.items) ? d.items : []).slice(0, MAX_ITEMS).map((it) => { const r = {}; ITEM_F.forEach(([k]) => { r[k] = String((it && it[k]) || ''); }); r.img = validImg(it && it.img) ? it.img : ''; return r; });
    return o;
}
function suggestSlug() { const s = String(userDoc.username || '').toLowerCase().replace(/[^a-z0-9-]/g, ''); return s.length >= 3 ? s.slice(0, 30) : ''; }
function fillForm() {
    BASIC.forEach(([k]) => { $('pf-' + k).value = S[k]; }); $('pf-published').checked = S.published; paintPhoto(); paintChoices();
}
function paintChoices() { document.querySelectorAll('.pf-ac').forEach((b) => b.classList.toggle('on', b.dataset.ac === S.accent)); document.querySelectorAll('#pf-lang button').forEach((b) => b.classList.toggle('on', b.dataset.v === S.lang)); document.querySelectorAll('#pf-layout button').forEach((b) => b.classList.toggle('on', b.dataset.v === S.layout)); }
function paintPhoto() { $('pf-thumb').innerHTML = S.photo ? `<img src="${S.photo}" alt="">` : '<i class="bi bi-person"></i>'; $('pf-photo-rm').hidden = !S.photo; refresh(); }
function itemHtml(it, i) {
    const f = ITEM_F.map(([k, l, t, full, max]) => `<div class="form-group${full ? ' full' : ''}"><label>${esc(l)}</label>` + (t === 'textarea' ? `<textarea rows="3" maxlength="${max}" data-i="${i}" data-k="${k}">${esc(it[k])}</textarea>` : `<input type="text" maxlength="${max}" value="${esc(it[k])}" data-i="${i}" data-k="${k}">`) + '</div>').join('');
    return `<div class="pf-item"><div class="pf-tools"><button type="button" data-mv="-1" data-i="${i}" ${i === 0 ? 'disabled' : ''} title="ขึ้น">↑</button><button type="button" data-mv="1" data-i="${i}" ${i === S.items.length - 1 ? 'disabled' : ''} title="ลง">↓</button><button type="button" data-rm="1" data-i="${i}" title="ลบ">✕</button></div>
        <div class="pf-img"><div class="pf-th">${it.img ? `<img src="${it.img}" alt="">` : '<i class="bi bi-image"></i>'}</div><div class="tm-actions"><label class="btn tm-btn-sm" style="cursor:pointer">รูปผลงาน<input type="file" accept="image/*" hidden data-img="${i}"></label>${it.img ? `<button type="button" class="btn tm-btn-sm" data-rmimg="${i}">ลบรูป</button>` : ''}</div></div>
        <div class="tm-form" style="margin-top:0.7rem">${f}</div></div>`;
}
function renderItems() { $('pf-items').innerHTML = S.items.length ? S.items.map(itemHtml).join('') : '<p class="pf-hint">ยังไม่มีผลงาน กด "เพิ่มผลงาน"</p>'; $('pf-count').textContent = S.items.length ? `${S.items.length}/${MAX_ITEMS}` : ''; $('pf-items').querySelectorAll('[data-img]').forEach((inp) => inp.addEventListener('change', async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { S.items[Number(inp.dataset.img)].img = await resizeToJpeg(f, 640, 400, 0.8, 48000); renderItems(); touch(); } catch (err) { toast(err.message, false); } })); }
function onInput(e) {
    const t = e.target;
    if (t.dataset.k !== undefined && t.dataset.i !== undefined) S.items[Number(t.dataset.i)][t.dataset.k] = t.value;
    else if (t.id === 'pf-published') S.published = t.checked;
    else if (t.id === 'pf-slug') t.value = t.value.toLowerCase().replace(/[^a-z0-9-]/g, '');
    else if (t.id.startsWith('pf-') && BASIC.some(([k]) => 'pf-' + k === t.id)) S[t.id.slice(3)] = t.value;
    touch();
}
function onClick(e) {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.ac) { S.accent = b.dataset.ac; paintChoices(); touch(); }
    else if (b.closest('#pf-lang')) { S.lang = b.dataset.v; paintChoices(); touch(); }
    else if (b.closest('#pf-layout')) { S.layout = b.dataset.v; paintChoices(); touch(); }
    else if (b.dataset.rm) { S.items.splice(Number(b.dataset.i), 1); renderItems(); touch(); }
    else if (b.dataset.rmimg) { S.items[Number(b.dataset.rmimg)].img = ''; renderItems(); touch(); }
    else if (b.dataset.mv) { const i = Number(b.dataset.i), j = i + Number(b.dataset.mv); if (j >= 0 && j < S.items.length) { [S.items[i], S.items[j]] = [S.items[j], S.items[i]]; renderItems(); touch(); } }
}
function touch() { dirty = true; refresh(); clearTimeout(autoTimer); if (canAuto && !S.published && !(saved && saved.published)) autoTimer = setTimeout(() => { if (S.name.trim() && SLUG_RE.test($('pf-slug').value)) doSave(true); }, 4000); clearTimeout(draftTimer); draftTimer = setTimeout(() => { try { localStorage.setItem(draftKey(), JSON.stringify({ data: S, slug: $('pf-slug').value, savedAt: Date.now() })); } catch (e) { /* storage blocked */ } }, 500); }
function themeSync() { const f = $('pf-preview').firstElementChild; if (f) f.classList.toggle('fo-dark', document.documentElement.dataset.theme === 'dark'); }
function refresh() {
    const slug = $('pf-slug').value, ok = SLUG_RE.test(slug), url = urlOf(slug || 'your-name');
    $('pf-preview').innerHTML = folioHtml(S); themeSync();
    meter(); $('pf-url').value = ok ? url : '';
    $('pf-pub-note').textContent = S.published ? 'เปิดอยู่ — ใครมีลิงก์ก็เปิดดูได้' : 'ปิดอยู่ — มีแค่คุณที่เห็น';
    const live = saved && saved.published && savedSlug === slug && !dirty;
    $('pf-state').className = 'pf-state' + (live ? ' live' : '');
    $('pf-state').textContent = live ? 'เผยแพร่แล้ว — ลิงก์ใช้งานได้' : saved && !saved.published ? 'ยังไม่เผยแพร่ — คนอื่นเปิดลิงก์ไม่ได้' : saved ? 'มีการแก้ไขที่ยังไม่บันทึก' : 'ยังไม่ได้สร้าง — กรอกข้อมูลแล้วกดบันทึก';
    const op = $('pf-open'); op.hidden = !(saved && ok); if (ok) op.href = url;
    $('pf-dirty').textContent = dirty ? 'มีการแก้ไขที่ยังไม่บันทึก' : ''; $('pf-dirty').classList.toggle('on', dirty);
    ['pf-copy', 'pf-share-btn'].forEach((id) => { $(id).disabled = !ok; });
}
// What is still missing for a convincing portfolio?
function meter() {
    const items = S.items.filter((it) => it.title || it.desc), checks = [['ชื่อ', !!S.name.trim()], ['ตำแหน่ง', !!S.headline.trim()], ['แนะนำตัว', !!S.bio.trim()], ['ช่องทางติดต่อ', !!(S.email || S.phone || S.website || S.linkedin)], ['ทักษะ', !!S.skills.trim()], ['รูปโปรไฟล์', !!S.photo], ['ผลงานอย่างน้อย 3 ชิ้น', items.length >= 3], ['รูปปกผลงาน', items.some((it) => it.img)]];
    const done = checks.filter((c) => c[1]).length, pct = Math.round(done / checks.length * 100), miss = checks.filter((c) => !c[1]).map((c) => c[0]);
    $('pf-meter').innerHTML = `<b>ความครบถ้วน ${pct}%</b><div class="pf-mbar"><i style="width:${pct}%"></i></div><small>${miss.length ? 'ยังขาด: ' + esc(miss.join(' · ')) : 'ครบแล้ว — เปิดเผยแพร่และส่งลิงก์ได้เลย'}</small>`;
}
async function importCv() {
    let cv = null; try { const s = await getDoc(doc(db, 'resumes', uid)); cv = s.exists() ? s.data() : null; } catch (e) { /* ignore */ }
    if (!cv) return toast('ยังไม่พบ CV ที่บันทึกไว้ — ไปบันทึก CV ก่อน', false);
    if ((S.items.length || S.bio) && !confirm('นำข้อมูลจาก CV มาทับข้อมูลที่กรอกไว้ในพอร์ตโฟลิโอ?')) return;
    const clip = (v, n) => String(v || '').slice(0, n);
    S.name = clip(cv.name, 80) || S.name; S.headline = clip(cv.position, 120) || S.headline; S.bio = clip(cv.summary, 600) || S.bio; S.email = clip(cv.email, 100) || S.email; S.phone = clip(cv.phone, 30) || S.phone;
    S.website = clip(cv.website, 200) || S.website; S.linkedin = clip(cv.linkedin, 200) || S.linkedin;
    const sk = (cv.skills || []).flatMap((x) => String(x.items || '').split(',')).map((x) => x.trim()).filter(Boolean); if (sk.length) S.skills = clip(sk.join(', '), 400);
    if (!S.photo && validPhoto(cv.photo)) S.photo = cv.photo;
    const pr = (cv.projects || []).slice(0, MAX_ITEMS).map((x) => ({ title: clip(x.name, 100), role: clip(x.role, 80), year: clip(x.year, 20), link: clip(x.link, 200), tags: '', desc: clip(x.desc, 500), img: '' })).filter((x) => x.title);
    if (pr.length) S.items = pr;
    fillForm(); renderItems(); touch(); toast('ดึงข้อมูลจาก CV แล้ว — เพิ่มรูปปกให้ผลงาน');
}
function downloadQr() {
    const u = $('pf-url').value; if (!u) return toast('ตั้งชื่อลิงก์ก่อน', false);
    const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:-9999px'; document.body.appendChild(box); makeQr(box, u, 512);
    setTimeout(() => { const c = box.querySelector('canvas'); if (c) { const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = `qr-portfolio-${$('pf-slug').value}.png`; a.click(); toast('ดาวน์โหลด QR แล้ว'); } box.remove(); }, 80);
}
function payload() {
    const d = { published: S.published, accent: S.accent, lang: S.lang, layout: S.layout, photo: S.photo };
    BASIC.forEach(([k]) => { d[k] = String(S[k] || '').trim(); });
    d.items = S.items.map((it) => { const r = {}; ITEM_F.forEach(([k]) => { r[k] = String(it[k] || '').trim(); }); r.img = it.img || ''; return r; }).filter((it) => it.title || it.desc);
    return d;
}
async function doSave(silent) {
    const d = payload(), slug = $('pf-slug').value;
    if (!d.name) { if (!silent) { toast('กรุณากรอกชื่อ', false); $('pf-name').focus(); } return; }
    if (!SLUG_RE.test(slug)) { if (!silent) { toast('ชื่อลิงก์ใช้ a–z, 0–9 และ - ยาว 3–30 ตัว', false); $('pf-slug').focus(); } return; }
    const btn = $('pf-save'); if (!silent) btn.disabled = true;
    try {
        await setDoc(doc(db, 'portfolios', slug), { ...d, uid, updatedAt: serverTimestamp() });
        if (savedSlug && savedSlug !== slug) { try { await deleteDoc(doc(db, 'portfolios', savedSlug)); } catch (e) { console.warn(e); } }
        if (userDoc.portfolioSlug !== slug) { await updateDoc(doc(db, 'users', uid), { portfolioSlug: slug }); userDoc.portfolioSlug = slug; }
        saved = d; savedSlug = slug; dirty = false; try { localStorage.removeItem(draftKey()); } catch (e) { /* ignore */ }
        canAuto = true; if (!silent) toast(d.published ? 'บันทึกและเผยแพร่แล้ว' : 'บันทึกแล้ว (ยังไม่เผยแพร่)'); refresh(); if (me.isAdmin) loadTeam();
    } catch (err) {
        console.error(err);
        if (silent) { canAuto = false; return; }
        toast(err.code === 'permission-denied' ? 'บันทึกไม่ได้: ชื่อลิงก์นี้อาจมีคนใช้แล้ว หรือกฎ Firestore ยังไม่ได้ deploy — ฉบับร่างเก็บในเครื่องไว้แล้ว' : 'บันทึกไม่สำเร็จ: ' + err.message, false);
    } finally { btn.disabled = false; }
}
async function copy() { try { await navigator.clipboard.writeText($('pf-url').value); toast('คัดลอกลิงก์แล้ว'); } catch (e) { $('pf-url').select(); toast('เลือกลิงก์แล้ว กด Ctrl/Cmd+C'); } }
async function share() { const url = $('pf-url').value; try { if (navigator.share) return await navigator.share({ title: S.name, url }); } catch (e) { if (e && e.name === 'AbortError') return; } copy(); }
async function loadTeam() {
    try {
        const snap = await getDocs(collection(db, 'portfolios')); const rows = snap.docs.map((x) => ({ id: x.id, ...x.data() })).sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'th'));
        $('pf-team').hidden = false; $('pf-team-n').textContent = rows.length ? `${rows.length} คน` : '';
        $('pf-team-list').innerHTML = rows.length ? rows.map((r) => `<div class="pf-trow"><div class="grow"><b>${esc(r.name)}</b><small>${esc(r.headline || '')} · ${(r.items || []).length} ผลงาน</small></div><span class="badge ${r.published ? 'badge-paid' : 'badge-pending'}">${r.published ? 'เผยแพร่' : 'ยังไม่เผยแพร่'}</span><button type="button" class="btn tm-btn-sm" data-copy="${esc(r.id)}">คัดลอกลิงก์</button><a class="btn tm-btn-sm" href="${esc(urlOf(r.id))}" target="_blank" rel="noopener">เปิด</a></div>`).join('') : '<div class="tm-empty">ยังไม่มีใครสร้างพอร์ตโฟลิโอ</div>';
        $('pf-team-list').onclick = async (e) => { const b = e.target.closest('[data-copy]'); if (b) { try { await navigator.clipboard.writeText(urlOf(b.dataset.copy)); toast('คัดลอกลิงก์แล้ว'); } catch (x) { toast(urlOf(b.dataset.copy)); } } };
    } catch (e) { console.warn(e); }
}
