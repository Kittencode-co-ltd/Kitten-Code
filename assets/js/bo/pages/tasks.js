// Tasks & projects (Asana-style): projects, board / list views, "my tasks", task drawer with checklist and comments.
import { db, collection, doc, setDoc, updateDoc, deleteDoc, getDocs, onSnapshot, serverTimestamp } from '../core/firebase-config.js';
import { requireUser, esc, toast, isoDate, thDate, openModal, closeModal } from '../core/session.js';

const $ = (id) => document.getElementById(id);
const COLS = [['todo', 'รอทำ'], ['doing', 'กำลังทำ'], ['review', 'รอตรวจ'], ['done', 'เสร็จแล้ว']];
const PRI = { low: 'ต่ำ', med: 'กลาง', high: 'สูง' };
const COLORS = ['#0a72e8', '#5b3cc4', '#16803c', '#a15c00', '#c2255c', '#1c1b19'];
const LIMITS = { title: 200, notes: 3000, comment: 1000 };

let me, projects = [], tasks = [], staff = [], sel = 'mine', view = 'board', q = '';
let f = { who: '', late: false, done: false }, drawerId = null, editingProject = null, projColor = COLORS[0];
let failed = false, loaded = false, allProjects = [], showArch = false, calMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
const today = () => isoDate();
const initials = (n) => ([...String(n || '').trim()].filter((c) => !/[เแโใไ\s"'()]/.test(c))[0] || '?').toUpperCase();
const pj = (id) => projects.find((p) => p.id === id);
const dayMs = 864e5, recentDone = (t) => !t.completedAt || t.completedAt >= isoDate(new Date(Date.now() - 14 * dayMs));
const isMine = (t) => (t.assignees || []).includes(me.uid);
const isLate = (t) => t.due && t.status !== 'done' && t.due < today();
const open = (t) => t.status !== 'done';
const byOrder = (a, b) => (a.order || 0) - (b.order || 0);
const byDue = (a, b) => (a.due || '9999').localeCompare(b.due || '9999') || byOrder(a, b);
const uidGen = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
if (window.matchMedia('(max-width: 720px)').matches) view = 'list';

(async function init() {
    me = await requireUser();
    try { staff = (await getDocs(collection(db, 'staff_directory'))).docs.map((d) => d.data()).filter((s) => s.uid && s.name); } catch (e) { staff = []; }
    if (!staff.some((s) => s.uid === me.uid)) staff.push({ uid: me.uid, name: me.name });
    staff.sort((a, b) => a.name.localeCompare(b.name, 'th'));
    $('proj-colors').innerHTML = COLORS.map((c) => `<button type="button" class="pm-color" style="--c:${c}" data-c="${c}" aria-label="${c}"></button>`).join('');
    bind();
    const fail = () => { failed = true; renderBody(); };
    onSnapshot(collection(db, 'pm_projects'), (s) => { allProjects = s.docs.map((d) => ({ ...d.data(), id: d.id })).sort((a, b) => String(a.name).localeCompare(String(b.name), 'th')); syncProjects(); }, fail);
    onSnapshot(collection(db, 'pm_tasks'), (s) => { tasks = s.docs.map((d) => ({ ...d.data(), id: d.id })); loaded = true; renderAll(); }, fail);
    renderAll();
})();
function syncProjects() { projects = allProjects.filter((p) => !p.archived || showArch || p.id === sel); if (sel !== 'mine' && sel !== 'all' && !projects.some((p) => p.id === sel)) sel = 'all'; renderAll(); }

function bind() {
    $('pm-rail').addEventListener('click', (e) => {
        const n = e.target.closest('[data-sel]'); if (n) { sel = n.dataset.sel; renderAll(); return; }
        if (e.target.closest('[data-newproj]')) openProject(null);
        if (e.target.closest('[data-arch]')) { showArch = !showArch; syncProjects(); }
    });
    $('pm-view').addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (b) { view = b.dataset.v; renderAll(); } });
    $('pm-q').addEventListener('input', (e) => { q = e.target.value.trim().toLowerCase(); renderBody(); });
    $('pm-filters').addEventListener('click', (e) => { const b = e.target.closest('[data-f]'); if (b) { f[b.dataset.f] = !f[b.dataset.f]; renderAll(); } });
    $('pm-filters').addEventListener('change', (e) => { if (e.target.id === 'pm-who') { f.who = e.target.value; renderAll(); } });
    $('pm-new').addEventListener('click', () => { const a = $('pm-add'); a.hidden = !a.hidden; if (!a.hidden) $('pm-add-t').focus(); });
    $('pm-add').addEventListener('submit', (e) => { e.preventDefault(); const t = $('pm-add-t').value.trim(); if (!t) return; createTask(t, $('pm-add-p').value); $('pm-add-t').value = ''; });
    $('pm-sub').addEventListener('click', (e) => { if (e.target.closest('[data-editproj]')) openProject(pj(sel)); });
    $('pm-body').addEventListener('click', onBody);
    $('pm-body').addEventListener('change', (e) => { const m = e.target.closest('[data-mv]'); if (m) { const t = tasks.find((x) => x.id === m.dataset.mv); if (t) setStatus(t, m.value); } });
    $('pm-body').addEventListener('dragstart', (e) => { const c = e.target.closest('.pm-card'); if (!c) return; e.dataTransfer.setData('text/plain', c.dataset.id); e.dataTransfer.effectAllowed = 'move'; c.classList.add('drag'); });
    $('pm-body').addEventListener('dragend', (e) => { const c = e.target.closest('.pm-card'); if (c) c.classList.remove('drag'); document.querySelectorAll('.pm-col.over').forEach((x) => x.classList.remove('over')); });
    $('pm-body').addEventListener('dragover', (e) => { const col = e.target.closest('.pm-col'); if (col) { e.preventDefault(); document.querySelectorAll('.pm-col.over').forEach((x) => x !== col && x.classList.remove('over')); col.classList.add('over'); } });
    $('pm-body').addEventListener('drop', (e) => {
        const col = e.target.closest('.pm-col'); if (!col) return; e.preventDefault(); col.classList.remove('over');
        const id = e.dataTransfer.getData('text/plain'), t = tasks.find((x) => x.id === id); if (!t) return;
        // Drop position: between the cards above and below the pointer (so cards can be reordered, not just moved)
        const cards = [...col.querySelectorAll('.pm-card')].filter((c) => c.dataset.id !== id); let idx = cards.length;
        for (let i = 0; i < cards.length; i++) { const r = cards[i].getBoundingClientRect(); if (e.clientY < r.top + r.height / 2) { idx = i; break; } }
        const ord = (c) => (tasks.find((x) => x.id === c.dataset.id) || {}).order || 0, prev = cards[idx - 1] ? ord(cards[idx - 1]) : null, next = cards[idx] ? ord(cards[idx]) : null;
        const order = prev === null && next === null ? Date.now() : prev === null ? next - 1000 : next === null ? prev + 1000 : (prev + next) / 2;
        const done = col.dataset.s === 'done'; patch(t, { status: col.dataset.s, order, completedAt: done ? (t.completedAt || today()) : '' });
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'n' && !e.metaKey && !e.ctrlKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || '')) && !drawerId) { e.preventDefault(); const a = $('pm-add'); a.hidden = false; $('pm-add-t').focus(); } });
    $('pm-drawer').addEventListener('click', (e) => { if (e.target.dataset.close) closeDrawer(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if ($('proj-modal').classList.contains('open')) closeModal('proj-modal'); else if (drawerId) closeDrawer(); } });
    $('proj-cancel').addEventListener('click', () => closeModal('proj-modal')); $('proj-ok').addEventListener('click', saveProject); $('proj-del').addEventListener('click', removeProject);
    $('proj-colors').addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (b) { projColor = b.dataset.c; paintColors(); } });
    const dr = $('pm-dr-body'); dr.addEventListener('input', onDrawerInput); dr.addEventListener('change', onDrawerInput); dr.addEventListener('click', onDrawerClick); dr.addEventListener('keydown', onDrawerKey);
}

// ── Rail / header / body ───────────────────────────────────────
function renderAll() { renderRail(); renderHead(); renderBody(); if (drawerId && !$('pm-drawer').hidden && !tasks.some((t) => t.id === drawerId)) closeDrawer(); }
function renderRail() {
    const mine = tasks.filter((t) => isMine(t) && open(t)).length, all = tasks.filter(open).length;
    const nav = (id, label, count, c) => `<button type="button" class="pm-nav${sel === id ? ' on' : ''}" data-sel="${esc(id)}" ${c ? `style="--c:${c}"` : ''}>${c ? '<i class="sw"></i>' : ''}<span class="nm">${esc(label)}</span><span class="ct">${count || ''}</span></button>`;
    $('pm-rail').innerHTML = nav('mine', 'งานของฉัน', mine) + nav('all', 'ทุกงาน', all) + '<h4>โปรเจกต์ <button type="button" data-newproj="1" title="โปรเจกต์ใหม่" aria-label="โปรเจกต์ใหม่">＋</button></h4>'
        + (projects.length ? projects.map((p) => nav(p.id, p.name + (p.archived ? ' (เก็บถาวร)' : ''), tasks.filter((t) => t.projectId === p.id && open(t)).length, p.color)).join('') : '<p class="pm-empty" style="padding:0.5rem">ยังไม่มีโปรเจกต์</p>')
        + (allProjects.some((p) => p.archived) ? `<button type="button" class="pm-nav" data-arch="1"><span class="nm" style="color:var(--kc-muted);font-size:0.78rem">${showArch ? 'ซ่อน' : 'แสดง'}โปรเจกต์ที่เก็บถาวร</span></button>` : '');
}
function renderHead() {
    const p = sel !== 'mine' && sel !== 'all' ? pj(sel) : null;
    $('pm-title').textContent = sel === 'mine' ? 'งานของฉัน' : sel === 'all' ? 'ทุกงาน' : (p ? p.name : '');
    const canEdit = p && (p.ownerUid === me.uid || me.isAdmin);
    $('pm-sub').innerHTML = p ? `${esc(p.description || 'ไม่มีรายละเอียด')}${canEdit ? ' · <button type="button" class="btn tm-btn-sm" data-editproj="1">แก้ไขโปรเจกต์</button>' : ''}` : sel === 'mine' ? 'งานที่มอบหมายให้คุณ แยกตามกำหนดส่ง' : 'งานทั้งหมดของทีม';
    document.querySelectorAll('#pm-view button').forEach((b) => b.classList.toggle('on', b.dataset.v === view));
    const scope = sel === 'mine' ? tasks.filter(isMine) : sel === 'all' ? tasks : tasks.filter((t) => t.projectId === sel), dn = scope.filter((t) => t.status === 'done').length;
    if (scope.length) $('pm-sub').insertAdjacentHTML('beforeend', `<div class="pm-prog2"><i style="width:${Math.round(dn / scope.length * 100)}%"></i></div><span class="pm-progt">เสร็จ ${dn}/${scope.length} (${Math.round(dn / scope.length * 100)}%)</span>`);
    const who = sel === 'mine' ? '' : `<select id="pm-who" aria-label="กรองตามผู้รับผิดชอบ"><option value="">ทุกคน</option><option value="${esc(me.uid)}"${f.who === me.uid ? ' selected' : ''}>ของฉัน</option>${staff.filter((x) => x.uid !== me.uid).map((x) => `<option value="${esc(x.uid)}"${f.who === x.uid ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}<option value="__none"${f.who === '__none' ? ' selected' : ''}>ยังไม่มอบหมาย</option></select>`;
    $('pm-filters').innerHTML = who + [['late', 'เลยกำหนด'], ['done', view === 'board' ? 'แสดงงานเสร็จทั้งหมด' : 'แสดงที่เสร็จแล้ว']].map(([k, l]) => `<button type="button" class="pm-chip${f[k] ? ' on' : ''}" data-f="${k}">${l}</button>`).join('');
    const op = `<option value="">ไม่มีโปรเจกต์</option>` + projects.map((x) => `<option value="${esc(x.id)}"${x.id === sel ? ' selected' : ''}>${esc(x.name)}</option>`).join('');
    $('pm-add-p').innerHTML = op;
}
function visible() {
    let a = tasks.slice();
    if (sel === 'mine') a = a.filter(isMine); else if (sel !== 'all') a = a.filter((t) => t.projectId === sel);
    if (f.who && sel !== 'mine') a = f.who === '__none' ? a.filter((t) => !(t.assignees || []).length) : a.filter((t) => (t.assignees || []).includes(f.who));
    if (f.late) a = a.filter(isLate);
    if (q) a = a.filter((t) => `${t.title} ${t.notes || ''}`.toLowerCase().includes(q));
    return a;
}
function avs(t) { const n = (t.assigneeNames || []).slice(0, 3); return n.length ? `<span class="pm-avs">${n.map((x) => `<span class="pm-av" title="${esc(x)}">${esc(initials(x))}</span>`).join('')}</span>` : ''; }
function dueHtml(t) { if (!t.due) return ''; const c = isLate(t) ? 'late' : t.due === today() && open(t) ? 'soon' : ''; return `<span class="${c}"><i class="bi bi-calendar3"></i> ${esc(thDate(t.due))}</span>`; }
function priHtml(t) { return t.priority && t.priority !== 'med' ? `<span class="pm-pri ${esc(t.priority)}">${esc(PRI[t.priority] || '')}</span>` : t.priority === 'med' && false ? '' : ''; }
function projChip(t) { const p = pj(t.projectId); return p && sel !== p.id ? `<span class="pm-pj" style="--c:${esc(p.color)}"><i></i>${esc(p.name)}</span>` : ''; }
function cardHtml(t, i) {
    const ck = t.checklist || [], done = ck.filter((x) => x.done).length;
    return `<div class="pm-card${t.status === 'done' ? ' done' : ''}" draggable="true" data-id="${esc(t.id)}" style="animation-delay:${Math.min(i, 10) * 25}ms"><div class="pm-t">${esc(t.title)}</div>
        <div class="pm-meta">${projChip(t)}${dueHtml(t)}${priHtml(t)}${ck.length ? `<span><i class="bi bi-check2-square"></i> ${done}/${ck.length}</span>` : ''}${(t.comments || []).length ? `<span><i class="bi bi-chat"></i> ${t.comments.length}</span>` : ''}${avs(t)}</div><select class="pm-mv" data-mv="${esc(t.id)}" aria-label="ย้ายสถานะ">${COLS.map(([v, l]) => `<option value="${v}"${v === t.status ? ' selected' : ''}>${l}</option>`).join('')}</select></div>`;
}
function rowHtml(t, i) {
    return `<div class="pm-row${t.status === 'done' ? ' done' : ''}" data-id="${esc(t.id)}" style="animation-delay:${Math.min(i, 12) * 18}ms"><button type="button" class="pm-chk${t.status === 'done' ? ' on' : ''}" data-chk="${esc(t.id)}" aria-label="เสร็จ / ยังไม่เสร็จ">✓</button><span class="pm-t">${esc(t.title)}</span>
        <span class="pm-meta">${projChip(t)}${priHtml(t)}${dueHtml(t)}</span>${avs(t)}</div>`;
}
function renderBody() {
    if (failed) { $('pm-body').innerHTML = '<div class="pm-empty">โหลดงานไม่สำเร็จ — ตรวจสอบสิทธิ์หรือการเชื่อมต่อ (ถ้ายังไม่ได้ deploy กฎ Firestore ระบบนี้จะใช้งานไม่ได้)</div>'; return; }
    if (!loaded) { $('pm-body').innerHTML = '<div class="pm-empty">กำลังโหลด…</div>'; return; }
    const a = visible();
    if (view === 'cal') { renderCal(a); return; }
    if (!a.length && !tasks.length) { $('pm-body').innerHTML = `<div class="pm-empty"><b>ยังไม่มีงาน</b><br>กด "เพิ่มงาน" เพื่อเริ่ม แล้วลากการ์ดไปตามสถานะ</div>`; return; }
    if (view === 'board') {
        $('pm-body').innerHTML = `<div class="pm-board">${COLS.map(([s, l]) => { const c = a.filter((t) => t.status === s && (s !== 'done' || f.done || recentDone(t))).sort(byOrder), hid = s === 'done' && !f.done ? a.filter((t) => t.status === 'done').length - c.length : 0; return `<div class="pm-col" data-s="${s}"><h3>${l} <span>${c.length}</span></h3>${c.map(cardHtml).join('')}${hid ? `<p class="pm-hid">ซ่อนงานเสร็จเกิน 14 วัน ${hid} รายการ</p>` : ''}</div>`; }).join('')}</div>`;
        return;
    }
    let html = '';
    const grp = (title, list, cls) => { if (list.length) html += `<div class="pm-grp ${cls || ''}">${esc(title)} · ${list.length}</div>` + list.map(rowHtml).join(''); };
    const act = a.filter((t) => f.done || open(t));
    if (sel === 'mine') {
        const t0 = today(), wk = isoDate(new Date(Date.now() + 7 * 864e5)), o = act.filter(open).sort(byDue);
        grp('เลยกำหนด', o.filter((t) => t.due && t.due < t0), 'late'); grp('วันนี้', o.filter((t) => t.due === t0)); grp('7 วันข้างหน้า', o.filter((t) => t.due > t0 && t.due <= wk));
        grp('ภายหลัง', o.filter((t) => t.due > wk)); grp('ไม่มีกำหนด', o.filter((t) => !t.due)); grp('เสร็จแล้ว', act.filter((t) => !open(t)).sort(byDue));
    } else COLS.forEach(([s, l]) => grp(l, act.filter((t) => t.status === s).sort(byDue)));
    $('pm-body').innerHTML = html ? `<div class="pm-list">${html}</div>` : '<div class="pm-empty">ไม่มีงานตามตัวกรองนี้</div>';
}
function onBody(e) {
    if (e.target.closest('.pm-mv')) return;
    const cb = e.target.closest('[data-cal]'); if (cb) { const d = Number(cb.dataset.cal); calMonth = d === 0 ? new Date(new Date().getFullYear(), new Date().getMonth(), 1) : new Date(calMonth.getFullYear(), calMonth.getMonth() + d, 1); renderBody(); return; }
    const chk = e.target.closest('[data-chk]'); if (chk) { e.stopPropagation(); const t = tasks.find((x) => x.id === chk.dataset.chk); if (t) setStatus(t, t.status === 'done' ? 'todo' : 'done'); return; }
    const c = e.target.closest('[data-id]'); if (c) openDrawer(c.dataset.id);
}

function renderCal(a) {
    const y = calMonth.getFullYear(), m = calMonth.getMonth(), first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate(), lead = first.getDay();
    const by = {}; a.filter((t) => t.due).forEach((t) => { (by[t.due] = by[t.due] || []).push(t); });
    const cells = []; for (let i = 0; i < lead; i++) cells.push('<div class="pm-day off"></div>');
    for (let d = 1; d <= days; d++) {
        const key = isoDate(new Date(y, m, d)), list = (by[key] || []).sort(byOrder);
        cells.push(`<div class="pm-day${key === today() ? ' today' : ''}"><b>${d}</b>${list.slice(0, 3).map((t) => `<button type="button" class="pm-ev${t.status === 'done' ? ' done' : ''}${isLate(t) ? ' late' : ''}" data-id="${esc(t.id)}" title="${esc(t.title)}">${esc(t.title)}</button>`).join('')}${list.length > 3 ? `<small>+${list.length - 3} รายการ</small>` : ''}</div>`);
    }
    const nod = a.filter((t) => !t.due && open(t));
    $('pm-body').innerHTML = `<div class="pm-calh"><button type="button" class="btn tm-btn-sm" data-cal="-1" aria-label="เดือนก่อน">‹</button><b>${esc(first.toLocaleDateString('th-TH', { month: 'long', year: 'numeric' }))}</b><button type="button" class="btn tm-btn-sm" data-cal="1" aria-label="เดือนถัดไป">›</button><button type="button" class="btn tm-btn-sm" data-cal="0">วันนี้</button></div>
        <div class="pm-cal">${['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'].map((d) => `<div class="pm-dow">${d}</div>`).join('')}${cells.join('')}</div>
        ${nod.length ? `<div class="pm-grp" style="margin-top:0.8rem;border-radius:var(--kc-radius) var(--kc-radius) 0 0">ยังไม่มีกำหนดส่ง · ${nod.length}</div><div class="pm-list" style="border-top:0;border-radius:0 0 var(--kc-radius) var(--kc-radius)">${nod.sort(byOrder).map(rowHtml).join('')}</div>` : ''}`;
}

// ── Writes ─────────────────────────────────────────────────────
async function createTask(title, projectId) {
    const id = uidGen('t'), mineView = sel === 'mine';
    const t = { projectId: projectId || '', title: title.slice(0, LIMITS.title), notes: '', status: 'todo', priority: 'med', assignees: mineView ? [me.uid] : [], assigneeNames: mineView ? [me.name] : [], due: '', checklist: [], comments: [], order: Date.now(), createdBy: me.uid, createdByName: me.name, completedAt: '' };
    tasks.push({ ...t, id }); renderAll();
    try { await setDoc(doc(db, 'pm_tasks', id), { ...t, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }); }
    catch (err) { console.error(err); tasks = tasks.filter((x) => x.id !== id); renderAll(); toast(err.code === 'permission-denied' ? 'เพิ่มงานไม่ได้ (กฎ Firestore ยังไม่ได้ deploy หรือไม่มีสิทธิ์)' : 'เพิ่มงานไม่สำเร็จ: ' + err.message, false); }
}
async function patch(t, fields) {
    const before = {}; Object.keys(fields).forEach((k) => { before[k] = t[k]; }); Object.assign(t, fields); renderAll();
    try { await updateDoc(doc(db, 'pm_tasks', t.id), { ...fields, updatedAt: serverTimestamp() }); }
    catch (err) { console.error(err); Object.assign(t, before); renderAll(); if (drawerId === t.id) drawerFill(t); toast('บันทึกไม่สำเร็จ: ' + (err.code === 'permission-denied' ? 'ไม่มีสิทธิ์' : err.message), false); }
}
const setStatus = (t, s) => patch(t, { status: s, completedAt: s === 'done' ? today() : '', order: Date.now() });
const lazy = {}; function later(key, fn) { clearTimeout(lazy[key]); lazy[key] = setTimeout(fn, 500); }

// ── Drawer ─────────────────────────────────────────────────────
function openDrawer(id) { const t = tasks.find((x) => x.id === id); if (!t) return; drawerId = id; $('pm-drawer').hidden = false; drawerFill(t); }
function closeDrawer() { drawerId = null; $('pm-drawer').hidden = true; }
function drawerFill(t) {
    const sw = (a, b, cur) => a.map(([v, l]) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(l)}</option>`).join('');
    const ck = t.checklist || [], done = ck.filter((x) => x.done).length, canDel = t.createdBy === me.uid || me.isAdmin;
    $('pm-dr-body').innerHTML = `<div class="pm-dr-top"><button type="button" class="pm-chk${t.status === 'done' ? ' on' : ''}" data-dchk="1" aria-label="เสร็จ / ยังไม่เสร็จ">✓</button><textarea class="pm-dr-title" rows="1" maxlength="${LIMITS.title}" data-f="title" aria-label="ชื่องาน">${esc(t.title)}</textarea><button type="button" class="btn tm-btn-sm" data-close="1" aria-label="ปิด">✕</button></div>
    <div class="pm-fields">
        <label>โปรเจกต์</label><select data-f="projectId"><option value="">ไม่มีโปรเจกต์</option>${projects.map((p) => `<option value="${esc(p.id)}"${p.id === t.projectId ? ' selected' : ''}>${esc(p.name)}</option>`).join('')}</select>
        <label>สถานะ</label><select data-f="status">${sw(COLS, 0, t.status)}</select>
        <label>ผู้รับผิดชอบ</label><div class="pm-people">${staff.map((s) => `<button type="button" class="pm-p${(t.assignees || []).includes(s.uid) ? ' on' : ''}" data-who="${esc(s.uid)}">${esc(s.name)}</button>`).join('')}</div>
        <label>กำหนดส่ง</label><div class="pm-qd"><input type="date" value="${esc(t.due || '')}" data-f="due"><button type="button" class="btn tm-btn-sm" data-qd="0">วันนี้</button><button type="button" class="btn tm-btn-sm" data-qd="1">พรุ่งนี้</button><button type="button" class="btn tm-btn-sm" data-qd="7">+1 สัปดาห์</button>${t.due ? '<button type="button" class="btn tm-btn-sm" data-qd="x">ล้าง</button>' : ''}</div>
        <label>ความสำคัญ</label><select data-f="priority">${sw(Object.entries(PRI), 0, t.priority || 'med')}</select>
    </div>
    <div class="pm-sec">รายละเอียด</div><textarea class="pm-notes" maxlength="${LIMITS.notes}" data-f="notes" placeholder="บันทึก รายละเอียด หรือลิงก์ที่เกี่ยวข้อง">${esc(t.notes || '')}</textarea>
    <div class="pm-sec">เช็กลิสต์ ${ck.length ? `· ${done}/${ck.length}` : ''}</div>${ck.length ? `<div class="pm-prog"><i style="width:${Math.round(done / ck.length * 100)}%"></i></div>` : ''}
    ${ck.map((x, i) => `<div class="pm-ck${x.done ? ' done' : ''}"><button type="button" class="pm-chk${x.done ? ' on' : ''}" data-ckt="${i}" aria-label="เสร็จ">✓</button><input type="text" value="${esc(x.t)}" maxlength="150" data-cki="${i}"><button type="button" class="btn tm-btn-sm" data-ckrm="${i}" aria-label="ลบ">✕</button></div>`).join('')}
    <div class="pm-ck"><input type="text" id="pm-ck-new" maxlength="150" placeholder="เพิ่มรายการย่อย แล้วกด Enter"></div>
    <div class="pm-sec">ความคิดเห็น ${(t.comments || []).length ? `· ${t.comments.length}` : ''}</div>
    ${(t.comments || []).map((c) => `<div class="pm-cm"><b>${esc(c.name)}</b><small>${esc(new Date(c.at).toLocaleString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}</small><p>${esc(c.text)}</p></div>`).join('')}
    <div class="pm-cmf"><textarea id="pm-cm-new" maxlength="${LIMITS.comment}" placeholder="เขียนความคิดเห็น (Ctrl/Cmd+Enter เพื่อส่ง)"></textarea><button type="button" class="btn btn-primary" data-cmsend="1">ส่ง</button></div>
    <p class="pm-meta" style="margin-top:1.2rem">สร้างโดย ${esc(t.createdByName || '—')}${t.completedAt ? ` · เสร็จเมื่อ ${esc(thDate(t.completedAt))}` : ''}· <button type="button" class="btn tm-btn-sm" data-dup="1">ทำสำเนา</button>${canDel ? ' <button type="button" class="btn tm-btn-danger tm-btn-sm" data-del="1">ลบงาน</button>' : ''}</p>`;
    const ta = $('pm-dr-body').querySelector('.pm-dr-title'); if (ta) { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; }
}
const cur = () => tasks.find((x) => x.id === drawerId);
function onDrawerInput(e) {
    const t = cur(); if (!t) return; const el = e.target;
    if (el.dataset.cki !== undefined) { const i = Number(el.dataset.cki); const list = (t.checklist || []).map((x) => ({ ...x })); if (list[i]) { list[i].t = el.value; later('ck', () => patch(t, { checklist: list })); t.checklist = list; } return; }
    const k = el.dataset.f; if (!k) return;
    if (k === 'title' || k === 'notes') { const v = el.value.slice(0, LIMITS[k]); if (k === 'title') { el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; if (!v.trim()) return; } t[k] = v; later(k, () => patch(t, { [k]: v.trim() })); return; }
    if (e.type !== 'change') return;
    if (k === 'status') setStatus(t, el.value).then(() => drawerFill(cur() || t));
    else if (k === 'projectId' || k === 'priority' || k === 'due') patch(t, { [k]: el.value });
}
function onDrawerClick(e) {
    const t = cur(); if (!t) return; const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.close) closeDrawer();
    else if (b.dataset.dchk) { setStatus(t, t.status === 'done' ? 'todo' : 'done').then(() => drawerFill(cur() || t)); }
    else if (b.dataset.who) { const set = new Set(t.assignees || []); set.has(b.dataset.who) ? set.delete(b.dataset.who) : set.add(b.dataset.who); const ids = [...set].slice(0, 10); patch(t, { assignees: ids, assigneeNames: ids.map((id) => (staff.find((s) => s.uid === id) || {}).name || '') }).then(() => drawerFill(cur() || t)); }
    else if (b.dataset.ckt !== undefined) { const list = (t.checklist || []).map((x) => ({ ...x })); const i = Number(b.dataset.ckt); list[i].done = !list[i].done; patch(t, { checklist: list }).then(() => drawerFill(cur() || t)); }
    else if (b.dataset.ckrm !== undefined) { const list = (t.checklist || []).filter((_, i) => i !== Number(b.dataset.ckrm)); patch(t, { checklist: list }).then(() => drawerFill(cur() || t)); }
    else if (b.dataset.qd !== undefined) { const v = b.dataset.qd === 'x' ? '' : isoDate(new Date(Date.now() + Number(b.dataset.qd) * dayMs)); patch(t, { due: v }).then(() => drawerFill(cur() || t)); }
    else if (b.dataset.dup) duplicate(t);
    else if (b.dataset.cmsend) sendComment(t);
    else if (b.dataset.del) { if (!confirm(`ลบงาน "${t.title}" ?\nลบแล้วกู้คืนไม่ได้`)) return; const id = t.id; closeDrawer(); tasks = tasks.filter((x) => x.id !== id); renderAll(); deleteDoc(doc(db, 'pm_tasks', id)).catch((err) => { console.error(err); toast('ลบไม่สำเร็จ: ' + err.message, false); }); }
}
function onDrawerKey(e) {
    const t = cur(); if (!t) return;
    if (e.target.id === 'pm-ck-new' && e.key === 'Enter') { e.preventDefault(); const v = e.target.value.trim(); if (!v) return; if ((t.checklist || []).length >= 50) return toast('เช็กลิสต์ได้ไม่เกิน 50 รายการ', false); patch(t, { checklist: [...(t.checklist || []), { t: v, done: false }] }).then(() => { drawerFill(cur() || t); const n = $('pm-ck-new'); if (n) n.focus(); }); }
    else if (e.target.id === 'pm-cm-new' && e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); sendComment(t); }
}
async function duplicate(t) {
    const id = uidGen('t'), c = { projectId: t.projectId || '', title: `${t.title} (สำเนา)`.slice(0, LIMITS.title), notes: t.notes || '', status: 'todo', priority: t.priority || 'med', assignees: t.assignees || [], assigneeNames: t.assigneeNames || [], due: t.due || '', checklist: (t.checklist || []).map((x) => ({ t: x.t, done: false })), comments: [], order: Date.now(), createdBy: me.uid, createdByName: me.name, completedAt: '' };
    tasks.push({ ...c, id }); renderAll(); openDrawer(id);
    try { await setDoc(doc(db, 'pm_tasks', id), { ...c, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }); toast('ทำสำเนางานแล้ว'); } catch (err) { console.error(err); tasks = tasks.filter((x) => x.id !== id); closeDrawer(); renderAll(); toast('ทำสำเนาไม่สำเร็จ', false); }
}
function sendComment(t) {
    const el = $('pm-cm-new'), v = el.value.trim(); if (!v) return; if ((t.comments || []).length >= 200) return toast('ความคิดเห็นเต็มแล้ว', false);
    patch(t, { comments: [...(t.comments || []), { uid: me.uid, name: me.name, text: v.slice(0, LIMITS.comment), at: Date.now() }] }).then(() => drawerFill(cur() || t));
}

// ── Projects ───────────────────────────────────────────────────
function paintColors() { document.querySelectorAll('#proj-colors .pm-color').forEach((b) => b.classList.toggle('on', b.dataset.c === projColor)); }
function openProject(p) {
    editingProject = p; projColor = p ? p.color : COLORS[projects.length % COLORS.length];
    $('proj-title').textContent = p ? 'แก้ไขโปรเจกต์' : 'โปรเจกต์ใหม่'; $('proj-name').value = p ? p.name : ''; $('proj-desc').value = p ? p.description || '' : ''; $('proj-del').hidden = !p; $('proj-arch').checked = !!(p && p.archived); paintColors(); openModal('proj-modal'); $('proj-name').focus();
}
async function saveProject() {
    const name = $('proj-name').value.trim(); if (!name) return toast('กรุณากรอกชื่อโปรเจกต์', false);
    const data = { name: name.slice(0, 80), description: $('proj-desc').value.trim().slice(0, 500), color: projColor, archived: $('proj-arch').checked };
    try {
        if (editingProject) { await updateDoc(doc(db, 'pm_projects', editingProject.id), data); Object.assign(editingProject, data); }
        else { const id = uidGen('p'); await setDoc(doc(db, 'pm_projects', id), { ...data, ownerUid: me.uid, ownerName: me.name, createdAt: serverTimestamp() }); projects.push({ ...data, id, ownerUid: me.uid, ownerName: me.name }); sel = id; }
        closeModal('proj-modal'); renderAll(); toast('บันทึกโปรเจกต์แล้ว');
    } catch (err) { console.error(err); toast(err.code === 'permission-denied' ? 'บันทึกไม่ได้ (กฎ Firestore ยังไม่ได้ deploy หรือไม่มีสิทธิ์)' : 'บันทึกไม่สำเร็จ: ' + err.message, false); }
}
async function removeProject() {
    const p = editingProject; if (!p) return; const n = tasks.filter((t) => t.projectId === p.id).length;
    if (!confirm(`ลบโปรเจกต์ "${p.name}" ?${n ? `\nงาน ${n} รายการจะย้ายไปเป็น "ไม่มีโปรเจกต์"` : ''}`)) return;
    try {
        for (const t of tasks.filter((x) => x.projectId === p.id)) { await updateDoc(doc(db, 'pm_tasks', t.id), { projectId: '', updatedAt: serverTimestamp() }); t.projectId = ''; }
        await deleteDoc(doc(db, 'pm_projects', p.id)); projects = projects.filter((x) => x.id !== p.id); sel = 'all'; closeModal('proj-modal'); renderAll(); toast('ลบโปรเจกต์แล้ว');
    } catch (err) { console.error(err); toast('ลบไม่สำเร็จ: ' + err.message, false); }
}
