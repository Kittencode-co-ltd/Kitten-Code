// File tools: compress PDF / images (with target size), merge, split, images <-> PDF — all in the browser, nothing is uploaded.
import { requireUser, toast, esc } from '../core/session.js';

const $ = (id) => document.getElementById(id);
const fmt = (n) => (n >= 1048576 ? (n / 1048576).toFixed(2) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
const MAX_BYTES = 200 * 1024 * 1024;
const TOOLS = {
    pdf: { accept: '.pdf,application/pdf', multi: true, run: 'เริ่มบีบอัด', drop: 'เลือกไฟล์ PDF ที่ต้องการบีบอัด', sub: 'ได้หลายไฟล์ · แต่ละไฟล์ไม่เกิน 200 MB' },
    img: { accept: 'image/jpeg,image/png,image/webp', multi: true, run: 'เริ่มบีบอัด', drop: 'เลือกรูปภาพ (JPG, PNG, WebP)', sub: 'ได้หลายไฟล์' },
    merge: { accept: '.pdf,application/pdf', multi: true, run: 'รวมเป็นไฟล์เดียว', drop: 'เลือก PDF ที่จะรวม แล้วจัดลำดับ', sub: 'ลำดับในรายการ = ลำดับหน้า' },
    split: { accept: '.pdf,application/pdf', multi: false, run: 'แยกหน้า', drop: 'เลือก PDF ที่จะแยกหน้า', sub: 'ไฟล์เดียว' },
    topdf: { accept: 'image/jpeg,image/png,image/webp', multi: true, run: 'สร้างเป็น PDF', drop: 'เลือกรูปภาพที่จะรวมเป็น PDF แล้วจัดลำดับ', sub: 'ลำดับในรายการ = ลำดับหน้า · JPG, PNG, WebP' },
    toimg: { accept: '.pdf,application/pdf', multi: false, run: 'แปลงเป็นรูป', drop: 'เลือก PDF ที่จะแปลงเป็นรูปภาพ', sub: 'ไฟล์เดียว · ได้รูปหนึ่งรูปต่อหน้า' }
};
const IMG_TOOLS = ['img', 'topdf'], ORDER_TOOLS = ['merge', 'topdf'];
let tool = 'pdf', files = [], results = [], busy = false, cancelled = false;
const opt = { pdfLevel: 'medium', pdfTarget: 2, imgQ: 75, imgW: 0, imgFmt: 'jpeg', imgTarget: 0, range: '', each: false, pageFit: 'a4', toimgScale: 2, toimgFmt: 'jpeg' };
const stop = () => { if (cancelled) throw new Error('ยกเลิกแล้ว'); };

requireUser().then(() => { build(); });

function build() {
    $('ft-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (b) setTool(b.dataset.t); });
    $('ft-qr').addEventListener('click', () => { if (window.parent !== window) window.parent.location.hash = '#qr'; else window.location.href = 'qr-gen.html'; });
    const drop = $('ft-drop');
    ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
    ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
    drop.addEventListener('drop', (e) => addFiles([...e.dataTransfer.files]));
    drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('ft-file').click(); } });
    $('ft-file').addEventListener('change', (e) => { addFiles([...e.target.files]); e.target.value = ''; });
    $('ft-clear').addEventListener('click', () => { files = []; results = []; paint(); });
    $('ft-run').addEventListener('click', run);
    $('ft-cancel').addEventListener('click', () => { cancelled = true; $('ft-cancel').disabled = true; });
    $('ft-zip').addEventListener('click', downloadZip);
    $('ft-list').addEventListener('click', onList);
    $('ft-opts').addEventListener('input', onOpt); $('ft-opts').addEventListener('click', onOpt);
    const wanted = new URLSearchParams(window.KCHide ? KCHide.search() : location.search).get('type');
    setTool(TOOLS[wanted] ? wanted : 'pdf');
}
function setTool(t) {
    tool = t; files = []; results = [];
    document.querySelectorAll('#ft-tabs .tab').forEach((b) => b.classList.toggle('active', b.dataset.t === t));
    const T = TOOLS[t]; $('ft-file').accept = T.accept; $('ft-file').multiple = T.multi; $('ft-drop-t').textContent = T.drop; $('ft-drop-s').textContent = T.sub; $('ft-run-t').textContent = T.run;
    $('ft-note').textContent = t === 'pdf' ? 'เบา = คงข้อความและลิงก์ไว้ (ลดได้น้อย) · ปานกลาง/สูง/ระบุขนาด = แปลงแต่ละหน้าเป็นรูป ไฟล์เล็กลงมาก แต่เลือกข้อความและค้นหาไม่ได้ · ถ้าผลลัพธ์ไม่เล็กลง ระบบจะคงไฟล์เดิมให้' : t === 'img' ? 'ถ้าตั้ง "ขนาดไม่เกิน" ระบบจะลดคุณภาพและขนาดภาพทีละขั้นจนถึงเป้า (PNG ปรับคุณภาพไม่ได้ ใช้การลดขนาดภาพแทน)' : '';
    optsHtml(); paint();
}
function optsHtml() {
    const seg = (key, items) => `<div class="ft-seg" data-seg="${key}">${items.map(([v, l]) => `<button type="button" data-v="${v}" class="${String(opt[key]) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
    const h = {
        pdf: `<div class="form-group"><label>ระดับการบีบอัด</label>${seg('pdfLevel', [['light', 'เบา'], ['medium', 'ปานกลาง'], ['high', 'สูง'], ['target', 'ระบุขนาด']])}</div>${opt.pdfLevel === 'target' ? `<div class="form-group"><label>ขนาดไม่เกิน (MB)</label><input type="number" min="0.1" step="0.1" value="${opt.pdfTarget}" data-num="pdfTarget"></div>` : ''}`,
        img: `<div class="form-group"><label>คุณภาพ: <span id="ft-q">${opt.imgQ}</span>%</label><input type="range" min="30" max="95" value="${opt.imgQ}" data-range="imgQ"></div>
              <div class="form-group"><label>ความกว้างสูงสุด</label>${seg('imgW', [[0, 'เดิม'], [2560, '2560'], [1920, '1920'], [1280, '1280']])}</div>
              <div class="form-group"><label>ไฟล์ผลลัพธ์</label>${seg('imgFmt', [['jpeg', 'JPG'], ['webp', 'WebP'], ['png', 'PNG']])}</div>
              <div class="form-group"><label>ขนาดไม่เกิน (KB, 0 = ไม่กำหนด)</label><input type="number" min="0" step="50" value="${opt.imgTarget}" data-num="imgTarget"></div>`,
        merge: '',
        topdf: `<div class="form-group"><label>ขนาดหน้า</label>${seg('pageFit', [['a4', 'A4'], ['fit', 'ตามขนาดรูป']])}</div>`,
        toimg: `<div class="form-group"><label>ความละเอียด</label>${seg('toimgScale', [[1.5, 'มาตรฐาน'], [2, 'สูง'], [3, 'สูงมาก']])}</div><div class="form-group"><label>ไฟล์ผลลัพธ์</label>${seg('toimgFmt', [['jpeg', 'JPG'], ['png', 'PNG']])}</div>`,
        split: `<div class="form-group"><label>หน้าที่ต้องการ (เช่น 1-3,5,8-)</label><input type="text" id="ft-range" value="${esc(opt.range)}" placeholder="เว้นว่าง = ทุกหน้า"></div>
                <div class="form-group"><label class="ft-chk"><input type="checkbox" id="ft-each" ${opt.each ? 'checked' : ''}> แยกเป็นไฟล์ละหน้า</label></div>`
    };
    $('ft-opts').innerHTML = h[tool];
}
function onOpt(e) {
    const b = e.target.closest('[data-v]');
    if (b && e.type === 'click') { const key = b.parentElement.dataset.seg; opt[key] = isNaN(b.dataset.v) ? b.dataset.v : Number(b.dataset.v); b.parentElement.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); if (key === 'pdfLevel') optsHtml(); return; }
    if (e.target.dataset.num) { opt[e.target.dataset.num] = Math.max(0, Number(e.target.value) || 0); return; }
    if (e.target.dataset.range) { opt[e.target.dataset.range] = Number(e.target.value); const q = $('ft-q'); if (q) q.textContent = e.target.value; }
    if (e.target.id === 'ft-range') opt.range = e.target.value;
    if (e.target.id === 'ft-each') opt.each = e.target.checked;
}

function addFiles(list) {
    const T = TOOLS[tool], isPdf = (f) => /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name), isImg = (f) => /^image\/(jpeg|png|webp)$/.test(f.type);
    const ok = list.filter((f) => (IMG_TOOLS.includes(tool) ? isImg(f) : isPdf(f)));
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
    const step = results.length ? 3 : files.length ? 2 : 1;
    $('ft-steps').querySelectorAll('li').forEach((li, i) => { li.classList.toggle('on', i + 1 === step); li.classList.toggle('done', i + 1 < step); });
    document.querySelector('.ft-card').dataset.step = step;
    $('ft-clear').hidden = !files.length; $('ft-clear').textContent = results.length ? 'ทำไฟล์ใหม่' : 'ล้างรายการ'; $('ft-run').disabled = busy || !files.length || (tool === 'merge' && files.length < 2); $('ft-run').hidden = busy; $('ft-cancel').hidden = !busy; $('ft-cancel').disabled = false; $('ft-zip').hidden = results.length < 2 || !window.JSZip;
    if (results.length) {
        const tb = results.reduce((n, r) => n + (r.before || 0), 0), ta = results.reduce((n, r) => n + r.after, 0);
        $('ft-sum').textContent = tb && ['pdf', 'img'].includes(tool) ? `รวม ${fmt(tb)} → ${fmt(ta)}${ta < tb ? ` · ประหยัด ${fmt(tb - ta)} (${Math.round((1 - ta / tb) * 100)}%)` : ''}` : '';
        $('ft-list').innerHTML = results.map((r, i) => `<div class="ft-row">${r.blob.type.startsWith('image/') ? `<img class="ft-th" src="${r.url || (r.url = URL.createObjectURL(r.blob))}" alt="">` : '<i class="bi bi-file-earmark-check ok"></i>'}<div class="grow"><b>${esc(r.name)}</b><small>${r.before && ['pdf', 'img'].includes(tool) ? `${fmt(r.before)} → <span class="${r.after < r.before ? 'ok' : ''}">${fmt(r.after)}</span>${r.after < r.before ? ` (ลดลง ${Math.round((1 - r.after / r.before) * 100)}%)` : ' (ไม่เล็กลง — ใช้ไฟล์เดิมจะดีกว่า)'}` : fmt(r.after)}${r.note ? ' · ' + esc(r.note) : ''}</small></div><button type="button" class="btn btn-primary tm-btn-sm" data-dl="${i + 1}"><i class="bi bi-download"></i> ดาวน์โหลด</button></div>`).join('');
        return;
    }
    $('ft-sum').textContent = '';
    $('ft-list').innerHTML = files.map((f, i) => `<div class="ft-row">${IMG_TOOLS.includes(tool) ? `<img class="ft-th" src="${thumb(f)}" alt="">` : '<i class="bi bi-file-earmark-pdf"></i>'}<div class="grow"><b>${esc(f.file.name)}</b><small id="ft-s${i}">${fmt(f.file.size)}</small><div class="ft-bar" hidden id="ft-b${i}"><i></i></div></div>`
        + (ORDER_TOOLS.includes(tool) ? `<div class="ft-mv"><button type="button" data-mv="-1" data-i="${i}" ${i === 0 ? 'disabled' : ''} title="ขึ้น">↑</button><button type="button" data-mv="1" data-i="${i}" ${i === files.length - 1 ? 'disabled' : ''} title="ลง">↓</button></div>` : '')
        + `<button type="button" class="btn tm-btn-sm" data-rm="1" data-i="${i}" aria-label="เอาออก">✕</button></div>`).join('');
}
function thumb(f) { return f.url || (f.url = URL.createObjectURL(f.file)); }
function progress(i, p, text) { const b = $('ft-b' + i); if (b) { b.hidden = false; b.firstElementChild.style.width = Math.round(p * 100) + '%'; } const s = $('ft-s' + i); if (s && text) s.textContent = text; }
function download(r) { if (!r) return; const a = document.createElement('a'); a.href = URL.createObjectURL(r.blob); a.download = r.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
const base = (n) => n.replace(/\.[^.]+$/, '');

async function run() {
    if (busy) return; if (!files.length) return;
    if (tool !== 'img' && !(window.PDFLib && window.pdfjsLib)) return toast('โหลดตัวประมวลผล PDF ไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่', false);
    busy = true; cancelled = false; paint(); const out = [];
    try {
        if (tool === 'pdf') for (let i = 0; i < files.length; i++) { stop(); try { out.push(await compressPdf(files[i].file, i)); } catch (e) { if (cancelled) throw e; console.error(e); toast(`${files[i].file.name}: ${e.message || 'บีบอัดไม่สำเร็จ'}`, false); } }
        else if (tool === 'img') for (let i = 0; i < files.length; i++) { stop(); try { out.push(await compressImg(files[i].file, i)); } catch (e) { if (cancelled) throw e; console.error(e); toast(`${files[i].file.name}: ${e.message || 'บีบอัดไม่สำเร็จ'}`, false); } }
        else if (tool === 'merge') out.push(await mergePdf());
        else if (tool === 'topdf') out.push(await imagesToPdf());
        else if (tool === 'toimg') out.push(...await pdfToImages());
        else out.push(...await splitPdf());
    } catch (e) { if (!cancelled) { console.error(e); toast(e.message || 'ทำรายการไม่สำเร็จ', false); } }
    busy = false; if (out.length) { results = out; toast(cancelled ? 'ยกเลิกแล้ว (แสดงไฟล์ที่เสร็จก่อนหน้า)' : 'เสร็จแล้ว'); } paint();
}

async function renderPdfJpegs(pdf, cfg, idx, base0, span) {
    const outDoc = await PDFLib.PDFDocument.create();
    for (let p = 1; p <= pdf.numPages; p++) {
        stop();
        const page = await pdf.getPage(p), v0 = page.getViewport({ scale: 1 }), vp = page.getViewport({ scale: cfg.scale });
        const c = document.createElement('canvas'); c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
        const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
        await page.render({ canvasContext: g, viewport: vp }).promise;
        const jpg = await new Promise((r) => c.toBlob(r, 'image/jpeg', cfg.q)); const img = await outDoc.embedJpg(await jpg.arrayBuffer());
        outDoc.addPage([v0.width, v0.height]).drawImage(img, { x: 0, y: 0, width: v0.width, height: v0.height });
        c.width = c.height = 0; progress(idx, base0 + span * (p / pdf.numPages), `หน้า ${p}/${pdf.numPages}`);
    }
    return new Blob([await outDoc.save({ useObjectStreams: true })], { type: 'application/pdf' });
}
async function compressPdf(file, idx) {
    const buf = await file.arrayBuffer(); progress(idx, 0.05, 'กำลังอ่านไฟล์…');
    let blob, note = '';
    if (opt.pdfLevel === 'light') {
        const doc = await PDFLib.PDFDocument.load(buf, { ignoreEncryption: true, updateMetadata: false });
        blob = new Blob([await doc.save({ useObjectStreams: true })], { type: 'application/pdf' });
    } else {
        const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise;
        const ladder = opt.pdfLevel === 'medium' ? [{ scale: 1.5, q: 0.72 }] : opt.pdfLevel === 'high' ? [{ scale: 1.0, q: 0.5 }]
            : [{ scale: 1.5, q: 0.72 }, { scale: 1.2, q: 0.6 }, { scale: 1.0, q: 0.5 }, { scale: 0.85, q: 0.4 }, { scale: 0.7, q: 0.32 }];
        const goal = opt.pdfLevel === 'target' ? Math.max(0.1, opt.pdfTarget) * 1048576 : 0;
        for (let k = 0; k < ladder.length; k++) {
            blob = await renderPdfJpegs(pdf, ladder[k], idx, 0.1 + 0.9 * (k / ladder.length), 0.9 / ladder.length);
            if (!goal || blob.size <= goal) break;
            if (k === ladder.length - 1) note = `ลดสุดแล้วยังเกิน ${opt.pdfTarget} MB`;
        }
    }
    progress(idx, 1, '');
    if (blob.size >= file.size) return { name: file.name, blob: file, before: file.size, after: file.size, note: 'ไฟล์เดิมเล็กพออยู่แล้ว จึงคงไว้' };
    return { name: `${base(file.name)}-compressed.pdf`, blob, before: file.size, after: blob.size, note };
}

async function compressImg(file, idx) {
    progress(idx, 0.2, 'กำลังบีบอัด…');
    const bmp = await createImageBitmap(file), w0 = bmp.width, h0 = bmp.height;
    const type = opt.imgFmt === 'webp' ? 'image/webp' : opt.imgFmt === 'png' ? 'image/png' : 'image/jpeg', goal = opt.imgTarget * 1024;
    let k = opt.imgW && w0 > opt.imgW ? opt.imgW / w0 : 1, blob, w = w0, noteQ = '';
    const enc = async (kk, q) => {
        const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w0 * kk)); c.height = Math.max(1, Math.round(h0 * kk)); w = c.width;
        const g = c.getContext('2d'); if (type === 'image/jpeg') { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); }
        g.drawImage(bmp, 0, 0, c.width, c.height);
        const out = await new Promise((r) => c.toBlob(r, type, q)); c.width = c.height = 0; return out;
    };
    blob = await enc(k, opt.imgQ / 100);
    if (blob && goal && blob.size > goal) {
        for (let round = 0; round < 6 && blob.size > goal; round++) {
            stop(); progress(idx, 0.3 + round * 0.1, 'กำลังลดให้ถึงขนาดเป้าหมาย…');
            if (type !== 'image/png') { let lo = 0.25, hi = opt.imgQ / 100, best = null; for (let i = 0; i < 6; i++) { const mid = (lo + hi) / 2, t = await enc(k, mid); if (t.size <= goal) { best = t; lo = mid; } else hi = mid; } if (best) { blob = best; break; } }
            k *= 0.85; blob = await enc(k, type === 'image/png' ? undefined : 0.6);
        }
        if (blob.size > goal) noteQ = `ลดสุดแล้วยังเกิน ${opt.imgTarget} KB`;
    }
    bmp.close && bmp.close();
    if (!blob) throw new Error('เบราว์เซอร์นี้สร้างไฟล์รูปแบบนี้ไม่ได้');
    progress(idx, 1, ''); const ext = opt.imgFmt === 'webp' ? 'webp' : opt.imgFmt === 'png' ? 'png' : 'jpg', sameType = file.type === type;
    if (sameType && blob.size >= file.size && w === w0) return { name: file.name, blob: file, before: file.size, after: file.size, note: 'ไฟล์เดิมเล็กพออยู่แล้ว จึงคงไว้' };
    return { name: `${base(file.name)}-compressed.${ext}`, blob, before: file.size, after: blob.size, note: [w < w0 ? `${w0}→${w}px` : '', noteQ].filter(Boolean).join(' · ') };
}

async function imagesToPdf() {
    const doc = await PDFLib.PDFDocument.create(), A4 = [595.28, 841.89];
    for (let i = 0; i < files.length; i++) {
        stop(); progress(i, 0.3, 'กำลังใส่รูป…');
        const f = files[i].file; let bytes, kind;
        if (f.type === 'image/jpeg') { bytes = await f.arrayBuffer(); kind = 'jpg'; }
        else if (f.type === 'image/png') { bytes = await f.arrayBuffer(); kind = 'png'; }
        else { const bmp = await createImageBitmap(f), c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height; c.getContext('2d').drawImage(bmp, 0, 0); bytes = await (await new Promise((r) => c.toBlob(r, 'image/png'))).arrayBuffer(); kind = 'png'; }
        const img = kind === 'jpg' ? await doc.embedJpg(bytes) : await doc.embedPng(bytes);
        if (opt.pageFit === 'fit') doc.addPage([img.width, img.height]).drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
        else {
            const m = 28, land = img.width > img.height, pw = land ? A4[1] : A4[0], ph = land ? A4[0] : A4[1], r = Math.min((pw - 2 * m) / img.width, (ph - 2 * m) / img.height), w = img.width * r, h = img.height * r;
            doc.addPage([pw, ph]).drawImage(img, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
        }
        progress(i, 1, '');
    }
    const blob = new Blob([await doc.save({ useObjectStreams: true })], { type: 'application/pdf' });
    return { name: 'images.pdf', blob, before: files.reduce((n, f) => n + f.file.size, 0), after: blob.size, note: `${doc.getPageCount()} หน้า` };
}

async function pdfToImages() {
    const f = files[0].file, pdf = await pdfjsLib.getDocument({ data: new Uint8Array(await f.arrayBuffer()) }).promise, out = [], png = opt.toimgFmt === 'png';
    if (pdf.numPages > 100) throw new Error('แปลงได้ไม่เกิน 100 หน้าต่อครั้ง');
    for (let p = 1; p <= pdf.numPages; p++) {
        stop(); progress(0, p / pdf.numPages, `หน้า ${p}/${pdf.numPages}`);
        const page = await pdf.getPage(p), vp = page.getViewport({ scale: opt.toimgScale }), c = document.createElement('canvas'); c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
        const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); await page.render({ canvasContext: g, viewport: vp }).promise;
        const blob = await new Promise((r) => c.toBlob(r, png ? 'image/png' : 'image/jpeg', 0.9)); c.width = c.height = 0;
        out.push({ name: `${base(f.name)}-p${String(p).padStart(2, '0')}.${png ? 'png' : 'jpg'}`, blob, before: 0, after: blob.size, note: `${vp.width | 0}×${vp.height | 0}px` });
    }
    return out;
}

async function downloadZip() {
    if (!window.JSZip || results.length < 2) return;
    const z = new JSZip(), seen = {};
    results.forEach((r) => { let n = r.name; if (seen[n]) { const m = n.match(/^(.*?)(\.[^.]+)?$/); n = `${m[1]}-${seen[n]}${m[2] || ''}`; } seen[r.name] = (seen[r.name] || 0) + 1; z.file(n, r.blob); });
    const blob = await z.generateAsync({ type: 'blob', compression: 'STORE' });
    download({ name: `kitten-files-${isoStamp()}.zip`, blob });
}
const isoStamp = () => new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '');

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
