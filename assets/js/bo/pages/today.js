import { db, auth, onAuthStateChanged, collection, getDocs, doc, getDoc, setDoc, updateDoc, serverTimestamp, query, where } from '../core/firebase-config.js';

import { COMPANY_INFO } from './company-info.js';
import { burst } from '../core/fx.js';

// Numbers count up softly (skipped for reduced motion or non-numeric text).
function countTo(el, n) {
  if (!Number.isFinite(n) || n < 1 || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = n; return; }
  const t0 = performance.now(), dur = 700;
  const step = (t) => {
    const k = Math.min(1, (t - t0) / dur);
    el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3)));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function go(hash) {
    const inShell = window.parent !== window && window.parent.location.pathname.endsWith('back-office.html');
    if (inShell) window.parent.location.hash = '#' + hash;
    else { const [page, type] = hash.split(':'); window.location.href = ({ qr: 'qr-gen.html' }[page] || page + '.html') + (type ? '?type=' + type : ''); }
}
document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-go]');
    if (!a) return;
    e.preventDefault();
    go(a.dataset.go);
});

const PENDING = [
    { col: 'quotations', label: 'ใบเสนอราคารออนุมัติ', status: 'Pending', go: 'document-record:quotations' },
    { col: 'invoices', label: 'ใบแจ้งหนี้รอชำระ', status: 'Pending', go: 'document-record:invoices' },
    { col: 'vouchers', label: 'ใบเบิก/ซื้อ/จ้างรออนุมัติ', status: 'Pending' }
];

onAuthStateChanged(auth, async (user) => {
    if (!user) { window.location.replace('login.html'); return; }
    let name = '', isAdmin = false;
    try {
        const snap = await getDoc(doc(db, 'users', user.uid));
        const u = snap.exists() ? snap.data() : {};
        name = u.firstName || u.username || (user.email || '').split('@')[0];
        isAdmin = u.role === 'admin';
    } catch (e) { console.warn(e); }

    const h = new Date().getHours();
    const greet = h < 12 ? 'สวัสดีตอนเช้า' : h < 17 ? 'สวัสดีตอนบ่าย' : 'สวัสดีตอนเย็น';
    document.getElementById('hello').textContent = `${greet}${name ? ' ' + name : ''}`;
    document.getElementById('today-date').textContent = new Date().toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    loadStats(user.uid);
    showDailyValue();
    initClock(user.uid, name || (user.email || '').split('@')[0]);
    loadAnnouncement();
    loadTasks(user.uid);
    loadPending(isAdmin);
    loadFlow();
});

async function loadAnnouncement() {
    try {
        const snap = await getDocs(collection(db, 'announcements'));
        const list = snap.docs.map(d => d.data()).sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || (b.date || '').localeCompare(a.date || ''));
        if (!list.length) return;
        const a = list[0];
        document.getElementById('ann').innerHTML = `<strong>${a.pinned ? '📌 ' : ''}${esc(a.title)}</strong><div class="task-meta">${esc(a.date || '')}</div><p style="margin-top:.4rem;white-space:pre-wrap;font-size:.9rem;max-height:6.5rem;overflow:hidden">${esc(a.body)}</p>`;
        document.getElementById('ann-card').hidden = false;
    } catch (e) { console.warn(e); }
}

async function loadTasks(uid) {
    const box = document.getElementById('my-tasks');
    try {
        const today = iso(new Date());
        const soon = iso(new Date(Date.now() + 7 * 86400000));
        const snap = await getDocs(collection(db, 'calendar_events'));
        const cal = snap.docs.map(d => ({ ...d.data(), id: d.id })).filter(e => {
            const a = e.assignees || [];
            const isMine = a.includes(uid) || (a.length === 0 && e.createdBy === uid);
            return isMine && e.status !== 'done' && (e.startDate || '') <= soon;
        }).map(e => ({ kind: 'cal', id: e.id, title: e.title, date: e.startDate || '', end: e.endDate || e.startDate || '', status: e.status, project: e.project || '' }));
        // Tasks from the tasks & projects system (skipped quietly if its rules are not deployed yet)
        let pm = [];
        try {
            const [ts, ps] = await Promise.all([getDocs(collection(db, 'pm_tasks')), getDocs(collection(db, 'pm_projects')).catch(() => ({ docs: [] }))]);
            const names = Object.fromEntries(ps.docs.map(d => [d.id, d.data().name]));
            pm = ts.docs.map(d => ({ ...d.data(), id: d.id })).filter(t => (t.assignees || []).includes(uid) && t.status !== 'done' && (!t.due || t.due <= soon))
                .map(t => ({ kind: 'pm', id: t.id, title: t.title, date: t.due || '', end: t.due || '', status: t.status, project: names[t.projectId] || '' }));
        } catch (e) { /* tasks system not available */ }
        const mine = cal.concat(pm).sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));
        const stT = document.getElementById('st-tasks'); if (stT) countTo(stT, mine.length);
        if (!mine.length) { box.innerHTML = '<div class="today-empty">ไม่มีงานค้างแล้ว พักสายตาสักครู่ได้เลย</div>'; return; }
        box.innerHTML = mine.slice(0, 8).map(e => {
            const late = e.end && e.end < today;
            const when = late ? 'เลยกำหนด ' + e.end : e.date === today ? 'วันนี้' : e.date || 'ไม่มีกำหนด';
            const label = e.status === 'todo' ? 'เริ่มทำ' : 'ทำเสร็จ';
            const next = e.status === 'todo' ? 'doing' : 'done';
            return `<div class="task-row">
                <div class="task-main"><span class="task-title">${esc(e.title)}</span>
                <span class="task-meta${late ? ' late' : ''}">${esc(when)}${e.project ? ' · ' + esc(e.project) : ''}</span></div>
                <button type="button" class="btn task-go" data-adv="${esc(e.id)}" data-kind="${e.kind}" data-next="${next}">${label}</button>
            </div>`;
        }).join('');
        box.onclick = async (ev) => {
            const b = ev.target.closest('[data-adv]');
            if (!b) return;
            b.disabled = true;
            if (b.dataset.next === 'done') burst(b);
            try {
                if (b.dataset.kind === 'pm') await updateDoc(doc(db, 'pm_tasks', b.dataset.adv), { status: b.dataset.next, completedAt: b.dataset.next === 'done' ? iso(new Date()) : '', updatedAt: serverTimestamp() });
                else await setDoc(doc(db, 'calendar_events', b.dataset.adv), { status: b.dataset.next, updatedAt: serverTimestamp(), updatedBy: uid }, { merge: true });
                loadTasks(uid);
            } catch (e) { b.disabled = false; alert('บันทึกไม่สำเร็จ: ' + e.message); }
        };
    } catch (e) {
        console.error(e);
        box.innerHTML = '<div class="today-empty">โหลดงานไม่สำเร็จ ลองรีเฟรชหน้านี้</div>';
    }
}

async function loadPending(isAdmin) {
    const box = document.getElementById('pending');
    const rows = await Promise.all(PENDING.map(async (p) => {
        try {
            const snap = await getDocs(collection(db, p.col));
            return { ...p, n: snap.docs.filter(d => (d.data().status || 'Pending') === p.status).length };
        } catch { return { ...p, n: null }; }
    }));
    if (isAdmin) {
        try {
            const snap = await getDocs(collection(db, 'fin_transactions'));
            rows.push({ label: 'รายการเบิกจ่ายรออนุมัติ', go: 'financial', n: snap.docs.filter(d => d.data().payment_status === 1).length });
        } catch { /* ledger unavailable */ }
    }
    const ok = rows.filter(r => r.n !== null);
    if (!ok.length) { box.innerHTML = '<div class="today-empty">ไม่มีรายการรอดำเนินการ</div>'; return; }
    box.innerHTML = ok.map(r => `<a href="#" class="pending-row" data-go="${r.go || 'document-record'}"><span>${esc(r.label)}</span><span class="pending-count${r.n ? '' : ' zero'}">${r.n}</span></a>`).join('');
}

// ── One-tap time clock (same records as the attendance page) ──
const LATE_AFTER = '09:15';
const pad2 = (n) => String(n).padStart(2, '0');
async function initClock(uid, name) {
    const nowEl = document.getElementById('clock-now'), sub = document.getElementById('clock-sub'), btn = document.getElementById('clock-btn');
    const tick = () => { const d = new Date(); nowEl.textContent = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`; };
    tick(); setInterval(tick, 15000);
    const day = iso(new Date());
    const ref = doc(db, 'attendance', `${uid}_${day}`);
    let rec = null;
    const paint = () => {
        btn.disabled = false;
        if (!rec) { btn.textContent = 'เข้างาน'; sub.textContent = 'วันนี้ยังไม่ได้ลงเวลาเข้างาน'; }
        else if (!rec.checkOut) { btn.textContent = 'ออกงาน'; sub.textContent = `เข้างาน ${rec.checkIn} น.${rec.checkIn > LATE_AFTER ? ' (สาย)' : ''}`; }
        else { btn.textContent = 'แก้เวลาออกงาน'; sub.textContent = `เข้า ${rec.checkIn} · ออก ${rec.checkOut} น.`; }
    };
    try { const s = await getDoc(ref); rec = s.exists() ? s.data() : null; } catch (e) { sub.textContent = 'โหลดเวลาทำงานไม่สำเร็จ'; return; }
    paint();
    btn.addEventListener('click', async () => {
        btn.disabled = true;
        const t = `${pad2(new Date().getHours())}:${pad2(new Date().getMinutes())}`;
        try {
            if (!rec) { rec = { uid, name, date: day, checkIn: t, checkOut: '' }; await setDoc(ref, { ...rec, createdAt: serverTimestamp() }); }
            else { rec.checkOut = t; await updateDoc(ref, { checkOut: t, updatedAt: serverTimestamp() }); }
        } catch (e) { alert('บันทึกเวลาไม่สำเร็จ: ' + e.message); rec = null; try { const s = await getDoc(ref); rec = s.exists() ? s.data() : null; } catch (_) {} }
        paint();
    });
}

// ── Small numbers + a daily company value ──
async function loadStats() {
    const month = iso(new Date()).slice(0, 7), day = iso(new Date());
    const count = async (col, pred) => { try { return (await getDocs(collection(db, col))).docs.filter(d => pred(d.data())).length; } catch (e) { return null; } };
    const [staff, here, q, i, r] = await Promise.all([
        count('staff_directory', () => true),
        count('attendance', d => d.date === day),
        count('quotations', d => String(d.docDate || '').startsWith(month)),
        count('invoices', d => String(d.docDate || '').startsWith(month)),
        count('receipts', d => String(d.docDate || '').startsWith(month))
    ]);
    const team = document.getElementById('st-team'), docs = document.getElementById('st-docs');
    if (team) team.textContent = staff == null || here == null ? '–' : `${here}/${staff}`;
    if (docs) { if ([q, i, r].some(v => v == null)) docs.textContent = '–'; else countTo(docs, q + i + r); }
}

function showDailyValue() {
    const vals = COMPANY_INFO.values || [];
    const box = document.getElementById('today-value');
    if (!box || !vals.length) return;
    const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
    const v = vals[dayOfYear % vals.length];
    box.innerHTML = `<span class="tv-letter">${esc(v.letter || '')}</span><div><small>ค่านิยมวันนี้ · KITTEN VALUES</small><b>${esc(v.en)}</b><p>${esc(v.th)}</p></div>`;
    box.hidden = false;
}

// Tiles lean toward the pointer, like picking up a card.
(function lean() {
    if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let el = null;
    const reset = () => { if (el) { el.style.transform = ''; el = null; } };
    document.addEventListener('pointermove', (e) => {
        const t = e.target.closest && e.target.closest('.today-stat, .quick-grid a, .today-value');
        if (t !== el) reset();
        if (!t) return;
        el = t; const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        t.style.transform = `perspective(700px) rotateX(${(-y * 4).toFixed(1)}deg) rotateY(${(x * 5).toFixed(1)}deg) translateY(-2px)`;
    });
    document.addEventListener('pointerleave', reset);
})();

// The finder lives in the shell; the big box on the home page opens it.
document.getElementById('today-find').addEventListener('click', () => { const find = window.parent !== window && window.parent.KCFind; if (find) find(); });

// Sales documents in the order they are made, with what is waiting at each step.
async function loadFlow() {
    const month = iso(new Date()).slice(0, 7);
    const text = {
        quotations: (rows) => `รออนุมัติ ${rows.filter((d) => (d.status || 'Pending') === 'Pending').length}`,
        invoices: (rows) => `รอชำระ ${rows.filter((d) => (d.status || 'Pending') === 'Pending').length}`,
        deliveries: (rows) => `เดือนนี้ ${rows.filter((d) => String(d.docDate || '').startsWith(month)).length}`,
        receipts: (rows) => `เดือนนี้ ${rows.filter((d) => String(d.docDate || '').startsWith(month)).length}`
    };
    await Promise.all([...document.querySelectorAll('#flow li')].map(async (li) => {
        const small = li.querySelector('small');
        try { small.textContent = text[li.dataset.col]((await getDocs(collection(db, li.dataset.col))).docs.map((d) => d.data())); }
        catch (e) { small.textContent = 'โหลดจำนวนไม่ได้'; }
    }));
}
