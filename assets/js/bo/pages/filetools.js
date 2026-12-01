// File tools: compress PDF / images, merge and split PDFs — all in the browser, nothing is uploaded.
import { requireUser, toast, esc } from '../core/session.js';

const $ = (id) => document.getElementById(id);
const fmt = (n) => (n >= 1048576 ? (n / 1048576).toFixed(2) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
const MAX_BYTES = 200 * 1024 * 1024;
const TOOLS = {
    pdf: { accept: '.pdf,application/pdf', multi: true, run: 'เริ่มบีบอัด', drop: 'เลือกไฟล์ PDF ที่ต้องการบีบอัด', sub: 'ได้หลายไฟล์ · แต่ละไฟล์ไม่เกิน 200 MB' },
    img: { accept: 'image/jpeg,image/png,image/webp', multi: true, run: 'เริ่มบีบอัด', drop: 'เลือกรูปภาพ (JPG, PNG, WebP)', sub: 'ได้หลายไฟล์' },
    merge: { accept: '.pdf,application/pdf', multi: true, run: 'รวมเป็นไฟล์เดียว', drop: 'เลือก PDF ที่จะรวม แล้วจัดลำดับ', sub: 'ลำดับในรายการ = ลำดับหน้า' },
    split: { accept: '.pdf,application/pdf', multi: false, run: 'แยกหน้า', drop: 'เลือก PDF ที่จะแยกหน้า', sub: 'ไฟล์เดียว' }
};
let tool = 'pdf', files = [], results = [], busy = false;
const opt = { pdfLevel: 'medium', imgQ: 75, imgW: 0, imgFmt: 'jpeg', range: '', each: false };

requireUser().then(() => { build(); });

function build() {
    $('ft-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (b) setTool(b.dataset.t); });
    const drop = $('ft-drop');
    ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
    ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
    drop.addEventListener('drop', (e) => addFiles([...e.dataTransfer.files]));
    drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('ft-file').click(); } });
    $('ft-file').addEventListener('change', (e) => { addFiles([...e.target.files]); e.target.value = ''; });
    $('ft-clear').addEventListener('click', () => { files = []; results = []; paint(); });
    $('ft-run').addEventListener('click', run);
    $('ft-list').addEventListener('click', onList);
    $('ft-opts').addEventListener('input', onOpt); $('ft-opts').addEventListener('click', onOpt);
    setTool('pdf');
}
function setTool(t) {
    tool = t; files = []; results = [];
    document.querySelectorAll('#ft-tabs .tab').forEach((b) => b.classList.toggle('active', b.dataset.t === t));
    const T = TOOLS[t]; $('ft-file').accept = T.accept; $('ft-file').multiple = T.multi; $('ft-drop-t').textContent = T.drop; $('ft-drop-s').textContent = T.sub; $('ft-run-t').textContent = T.run;
    $('ft-note').textContent = t === 'pdf' ? 'เบา = คงข้อความและลิงก์ไว้ (ลดได้น้อย) · ปานกลาง/สูง = แปลงแต่ละหน้าเป็นรูป ไฟล์เล็กลงมาก แต่เลือกข้อความและค้นหาไม่ได้' : '';
    optsHtml(); paint();
}
function optsHtml() {
    const seg = (key, items) => `<div class="ft-seg" data-seg="${key}">${items.map(([v, l]) => `<button type="button" data-v="${v}" class="${String(opt[key]) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
    const h = {
        pdf: `<div class="form-group"><label>ระดับการบีบอัด</label>${seg('pdfLevel', [['light', 'เบา'], ['medium', 'ปานกลาง'], ['high', 'สูง']])}</div>`,
        img: `<div class="form-group"><label>คุณภาพ: <span id="ft-q">${opt.imgQ}</span>%</label><input type="range" min="30" max="95" value="${opt.imgQ}" data-range="imgQ"></div>
              <div class="form-group"><label>ความกว้างสูงสุด</label>${seg('imgW', [[0, 'เดิม'], [2560, '2560'], [1920, '1920'], [1280, '1280']])}</div>
              <div class="form-group"><label>ไฟล์ผลลัพธ์</label>${seg('imgFmt', [['jpeg', 'JPG'], ['webp', 'WebP']])}</div>`,
        merge: '',
        split: `<div class="form-group"><label>หน้าที่ต้องการ (เช่น 1-3,5,8-)</label><input type="text" id="ft-range" value="${esc(opt.range)}" placeholder="เว้นว่าง = ทุกหน้า"></div>
                <div class="form-group"><label class="ft-chk"><input type="checkbox" id="ft-each" ${opt.each ? 'checked' : ''}> แยกเป็นไฟล์ละหน้า</label></div>`
    };
    $('ft-opts').innerHTML = h[tool];
}
function onOpt(e) {
    const b = e.target.closest('[data-v]');
    if (b && e.type === 'click') { const key = b.parentElement.dataset.seg; opt[key] = isNaN(b.dataset.v) ? b.dataset.v : Number(b.dataset.v); b.parentElement.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); return; }
    if (e.target.dataset.range) { opt[e.target.dataset.range] = Number(e.target.value); const q = $('ft-q'); if (q) q.textContent = e.target.value; }
    if (e.target.id === 'ft-range') opt.range = e.target.value;
    if (e.target.id === 'ft-each') opt.each = e.target.checked;
}

function addFiles(list) {
    const T = TOOLS[tool], isPdf = (f) => /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name), isImg = (f) => /^image\/(jpeg|png|webp)$/.test(f.type);
    const ok = list.filter((f) => (tool === 'img' ? isImg(f) : isPdf(f)));
    if (ok.length < list.length) toast('ข้ามไฟล์ที่ชนิดไม่ตรงกับเครื่องมือนี้', false);
    const big = ok.filter((f) => f.size > MAX_BYTES); if (big.length) toast('ข้ามไฟล์ที่ใหญ่เกิน 200 MB', false);
    const use = ok.filter((f) => f.size <= MAX_BYTES);
    files = T.multi ? files.concat(use.map((f) => ({ file: f }))) : use.slice(0, 1).map((f) => ({ file: f }));
    results = []; paint();
}
function onList(e) {
    const b = e.target.closest('button'); if (!b) return; const i = Number(b.dataset.i);
    if (b.dataset.rm) { files.splice(i, 1); results = []; paint(); }
    else if (b.dataset.mv) { const j = i + Number(b.dataset.mv); if (j >= 0 && j < files.length) { [files[i], files[j]] = [files[j], files[i]]; paint(); } }
    else if (b.dataset.dl) download(results[Number(b.dataset.dl) - 1]);
}
function paint() {
    $('ft-clear').hidden = !files.length; $('ft-run').disabled = busy || !files.length || (tool === 'merge' && files.length < 2);
    if (results.length) {
        $('ft-list').innerHTML = results.map((r, i) => `<div class="ft-row"><i class="bi bi-file-earmark-check ok"></i><div class="grow"><b>${esc(r.name)}</b><small>${r.before ? `${fmt(r.before)} → <span class="${r.after < r.before ? 'ok' : ''}">${fmt(r.after)}</span>${r.after < r.before ? ` (ลดลง ${Math.round((1 - r.after / r.before) * 100)}%)` : ' (ไม่เล็กลง — ใช้ไฟล์เดิมจะดีกว่า)'}` : fmt(r.after)}${r.note ? ' · ' + esc(r.note) : ''}</small></div><button type="button" class="btn btn-primary tm-btn-sm" data-dl="${i + 1}"><i class="bi bi-download"></i> ดาวน์โหลด</button></div>`).join('');
        return;
    }
    $('ft-list').innerHTML = files.map((f, i) => `<div class="ft-row"><i class="bi ${tool === 'img' ? 'bi-image' : 'bi-file-earmark-pdf'}"></i><div class="grow"><b>${esc(f.file.name)}</b><small id="ft-s${i}">${fmt(f.file.size)}</small><div class="ft-bar" hidden id="ft-b${i}"><i></i></div></div>`
        + (tool === 'merge' ? `<div class="ft-mv"><button type="button" data-mv="-1" data-i="${i}" ${i === 0 ? 'disabled' : ''} title="ขึ้น">↑</button><button type="button" data-mv="1" data-i="${i}" ${i === files.length - 1 ? 'disabled' : ''} title="ลง">↓</button></div>` : '')
        + `<button type="button" class="btn tm-btn-sm" data-rm="1" data-i="${i}" aria-label="เอาออก">✕</button></div>`).join('');
}
function progress(i, p, text) { const b = $('ft-b' + i); if (b) { b.hidden = false; b.firstElementChild.style.width = Math.round(p * 100) + '%'; } const s = $('ft-s' + i); if (s && text) s.textContent = text; }
function download(r) { if (!r) return; const a = document.createElement('a'); a.href = URL.createObjectURL(r.blob); a.download = r.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
const base = (n) => n.replace(/\.[^.]+$/, '');

async function run() {
    if (busy) return; if (!files.length) return;
    if (tool !== 'img' && !(window.PDFLib && window.pdfjsLib)) return toast('โหลดตัวประมวลผล PDF ไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่', false);
    busy = true; paint(); const out = [];
    try {
        if (tool === 'pdf') for (let i = 0; i < files.length; i++) { try { out.push(await compressPdf(files[i].file, i)); } catch (e) { console.error(e); toast(`${files[i].file.name}: ${e.message || 'บีบอัดไม่สำเร็จ'}`, false); } }
        else if (tool === 'img') for (let i = 0; i < files.length; i++) { try { out.push(await compressImg(files[i].file, i)); } catch (e) { console.error(e); toast(`${files[i].file.name}: ${e.message || 'บีบอัดไม่สำเร็จ'}`, false); } }
        else if (tool === 'merge') out.push(await mergePdf());
        else out.push(...await splitPdf());
    } catch (e) { console.error(e); toast(e.message || 'ทำรายการไม่สำเร็จ', false); }
    busy = false; if (out.length) { results = out; toast('เสร็จแล้ว'); } paint();
}

async function compressPdf(file, idx) {
    const buf = await file.arrayBuffer(); progress(idx, 0.05, 'กำลังอ่านไฟล์…');
    let blob;
    if (opt.pdfLevel === 'light') {
        const doc = await PDFLib.PDFDocument.load(buf, { ignoreEncryption: true, updateMetadata: false });
        blob = new Blob([await doc.save({ useObjectStreams: true })], { type: 'application/pdf' });
    } else {
        const cfg = opt.pdfLevel === 'medium' ? { scale: 1.5, q: 0.72 } : { scale: 1.0, q: 0.5 };
        const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise, outDoc = await PDFLib.PDFDocument.create();
        for (let p = 1; p <= pdf.numPages; p++) {
            const page = await pdf.getPage(p), v0 = page.getViewport({ scale: 1 }), vp = page.getViewport({ scale: cfg.scale });
            const c = document.createElement('canvas'); c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
            const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
            await page.render({ canvasContext: g, viewport: vp }).promise;
            const jpg = await new Promise((r) => c.toBlob(r, 'image/jpeg', cfg.q)); const img = await outDoc.embedJpg(await jpg.arrayBuffer());
            outDoc.addPage([v0.width, v0.height]).drawImage(img, { x: 0, y: 0, width: v0.width, height: v0.height });
            c.width = c.height = 0; progress(idx, 0.1 + 0.9 * (p / pdf.numPages), `หน้า ${p}/${pdf.numPages}`);
        }
        blob = new Blob([await outDoc.save({ useObjectStreams: true })], { type: 'application/pdf' });
    }
    progress(idx, 1, '');
    return { name: `${base(file.name)}-compressed.pdf`, blob, before: file.size, after: blob.size };
}

async function compressImg(file, idx) {
    progress(idx, 0.2, 'กำลังบีบอัด…');
    const bmp = await createImageBitmap(file), w0 = bmp.width, h0 = bmp.height, k = opt.imgW && w0 > opt.imgW ? opt.imgW / w0 : 1;
    const c = document.createElement('canvas'); c.width = Math.round(w0 * k); c.height = Math.round(h0 * k);
    const g = c.getContext('2d'); if (opt.imgFmt === 'jpeg') { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); }
    g.drawImage(bmp, 0, 0, c.width, c.height); bmp.close && bmp.close();
    const type = opt.imgFmt === 'webp' ? 'image/webp' : 'image/jpeg';
    const blob = await new Promise((r) => c.toBlob(r, type, opt.imgQ / 100));
    if (!blob) throw new Error('เบราว์เซอร์นี้สร้างไฟล์รูปแบบนี้ไม่ได้');
    progress(idx, 1, ''); const ext = opt.imgFmt === 'webp' ? 'webp' : 'jpg';
    return { name: `${base(file.name)}-compressed.${ext}`, blob, before: file.size, after: blob.size, note: k < 1 ? `${w0}→${c.width}px` : '' };
}

async function mergePdf() {
    const outDoc = await PDFLib.PDFDocument.create();
    for (let i = 0; i < files.length; i++) {
        progress(i, 0.3, 'กำลังรวม…');
        const src = await PDFLib.PDFDocument.load(await files[i].file.arrayBuffer(), { ignoreEncryption: true });
        (await outDoc.copyPages(src, src.getPageIndices())).forEach((pg) => outDoc.addPage(pg)); progress(i, 1, '');
    }
    const blob = new Blob([await outDoc.save({ useObjectStreams: true })], { type: 'application/pdf' });
    return { name: 'merged.pdf', blob, before: files.reduce((n, f) => n + f.file.size, 0), after: blob.size, note: `${outDoc.getPageCount()} หน้า` };
}

function parseRange(text, n) {
    const out = []; const t = String(text || '').replace(/\s/g, '');
    if (!t) return Array.from({ length: n }, (_, i) => i);
    for (const part of t.split(',')) {
        const m = /^(\d*)-(\d*)$/.exec(part) || /^(\d+)$/.exec(part); if (!m) throw new Error(`ช่วงหน้าไม่ถูกต้อง: "${part}"`);
        const a = m[2] === undefined ? Number(m[1]) : (m[1] === '' ? 1 : Number(m[1])), b = m[2] === undefined ? a : (m[2] === '' ? n : Number(m[2]));
        if (a < 1 || b > n || a > b) throw new Error(`หน้าที่ระบุอยู่นอกช่วง 1–${n}: "${part}"`);
        for (let i = a; i <= b; i++) if (!out.includes(i - 1)) out.push(i - 1);
    }
    return out;
}
async function splitPdf() {
    const f = files[0].file, src = await PDFLib.PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true }), n = src.getPageCount();
    const idx = parseRange(opt.range, n); if (!idx.length) throw new Error('ไม่ได้เลือกหน้า');
    const mk = async (pages, name) => { const d = await PDFLib.PDFDocument.create(); (await d.copyPages(src, pages)).forEach((p) => d.addPage(p)); const blob = new Blob([await d.save({ useObjectStreams: true })], { type: 'application/pdf' }); return { name, blob, before: 0, after: blob.size, note: `${pages.length} หน้า` }; };
    if (opt.each) { if (idx.length > 100) throw new Error('แยกเป็นไฟล์ละหน้าได้ไม่เกิน 100 หน้า'); const r = []; for (const i of idx) r.push(await mk([i], `${base(f.name)}-p${i + 1}.pdf`)); return r; }
    return [await mk(idx, `${base(f.name)}-pages.pdf`)];
}
