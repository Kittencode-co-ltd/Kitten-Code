/**
 * CV / Resume renderer (3 styles: formal, academic, modern). Shared by the editor preview (resume.html).
 * Classic script: window.KCResume = { LISTS, TEMPLATES, ACCENTS, LABELS, render(data, container) }.
 * The sheet flows over as many A4 pages as needed: a table with repeating spacer rows gives every printed page
 * the same top/bottom margin, and entries never split across pages (break-inside: avoid).
 * data: { template, lang, accent, photo, showPhoto, showPersonal, name, position, phone, email, address, website, linkedin,
 *         birthDate, nationality, summary, <list keys>: [ {…} ] }
 */
(function () {
    'use strict';
    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const pre = (s) => esc(s).replace(/\n/g, '<br>');
    const validPhoto = (v) => typeof v === 'string' && v.length < 70000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v);
    const webHref = (v) => { v = String(v || '').trim(); if (!v) return ''; if (!/^https?:\/\//i.test(v)) { if (/^[a-z][a-z0-9+.-]*:/i.test(v)) return ''; v = 'https://' + v; } return /^https?:\/\/[^\s"'<>]+$/i.test(v) ? v : ''; };
    const short = (u) => String(u).replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');

    const ACCENTS = { blue: '#1f5fbf', violet: '#5b3cc4', green: '#16803c', amber: '#a15c00', rose: '#c2255c', ink: '#1c1b19' };
    const ACCENT_NAMES = [['blue', 'น้ำเงิน'], ['violet', 'ม่วง'], ['green', 'เขียว'], ['amber', 'ส้ม'], ['rose', 'ชมพู'], ['ink', 'ดำ']];
    const TEMPLATES = {
        brand: { th: 'KITTEN CODE', desc: 'หัวกระดาษสีเข้มคาดส้มแบบแบรนด์บริษัท อ่านง่าย พิมพ์สวย', photo: true, personal: true },
        formal: { th: 'ทางการ', desc: 'หน้าเดียวอ่านง่าย แบบสมัครงานทั่วไป มีช่องรูปถ่าย', photo: true, personal: true },
        corporate: { th: 'คอร์ปอเรต', desc: 'แถบหัวสีเข้ม ตัวหัวข้อมีขีดสี เหมาะงานบริษัท', photo: true, personal: true },
        academic: { th: 'วิชาการ', desc: 'แบบ CV มหาวิทยาลัย: หัวข้อคั่นด้วยเส้น รายการเลขข้อ วันที่ชิดซ้าย มีรูปมุมซ้ายบน', photo: true, personal: false },
        modern: { th: 'สวยงาม', desc: 'สองคอลัมน์ มีแถบข้างและสีเน้น เหมาะงานครีเอทีฟ/ดิจิทัล', photo: true, personal: true },
        executive: { th: 'ผู้บริหาร', desc: 'ตัวอักษรมีเชิง จัดกึ่งกลาง สุขุม เหมาะตำแหน่งอาวุโส', photo: false, personal: true }
    };

    // Repeatable sections: key → Thai/English heading + the fields of one entry ([key, label, kind, full, placeholder]).
    const LISTS = {
        positions: { th: 'ตำแหน่งปัจจุบัน', en: 'Position', add: 'ตำแหน่ง', fields: [['text', 'ตำแหน่ง / หน่วยงาน', 'textarea', 1]] },
        education: { th: 'การศึกษา', en: 'Education', add: 'การศึกษา', fields: [['school', 'สถานศึกษา', 'text', 1], ['degree', 'วุฒิ / ปริญญา', 'text'], ['field', 'สาขา / วิชาเอก', 'text'], ['from', 'ปีที่เริ่ม', 'text', 0, '2560'], ['to', 'ปีที่จบ', 'text', 0, '2564'], ['gpa', 'เกรดเฉลี่ย', 'text'], ['note', 'หมายเหตุ (เกียรตินิยม, วิทยานิพนธ์ ฯลฯ)', 'text', 1]] },
        experience: { th: 'ประสบการณ์ทำงาน', en: 'Experience', add: 'ประสบการณ์', fields: [['role', 'ตำแหน่ง', 'text'], ['org', 'หน่วยงาน / บริษัท', 'text'], ['from', 'เริ่ม', 'text', 0, 'ม.ค. 2565'], ['to', 'สิ้นสุด (เว้นว่าง = ปัจจุบัน)', 'text'], ['desc', 'หน้าที่และผลงาน (หนึ่งบรรทัดต่อหนึ่งข้อ)', 'textarea', 1]] },
        projects: { th: 'ผลงานและโครงการ', en: 'Projects', add: 'โครงการ', fields: [['name', 'ชื่อผลงาน / โครงการ', 'text', 1], ['role', 'บทบาท', 'text'], ['year', 'ปี', 'text'], ['link', 'ลิงก์', 'text', 1], ['desc', 'รายละเอียด', 'textarea', 1]] },
        skills: { th: 'ทักษะ', en: 'Skills', add: 'หมวดทักษะ', fields: [['group', 'หมวด', 'text', 0, 'เช่น การเขียนโปรแกรม'], ['items', 'ทักษะ (คั่นด้วยจุลภาค)', 'text', 1, 'JavaScript, SQL, Figma']] },
        languages: { th: 'ภาษา', en: 'Languages', add: 'ภาษา', fields: [['name', 'ภาษา', 'text'], ['level', 'ระดับ', 'text', 0, 'เช่น ดี, IELTS 6.5']] },
        certs: { th: 'ใบรับรอง / การอบรม', en: 'Certifications & Training', add: 'ใบรับรอง', fields: [['name', 'ชื่อหลักสูตร / ใบรับรอง', 'text', 1], ['org', 'หน่วยงานที่ออก', 'text'], ['year', 'ปี', 'text']] },
        awards: { th: 'รางวัลและเกียรติบัตร', en: 'Awards', add: 'รางวัล', fields: [['name', 'ชื่อรางวัล', 'text', 1], ['org', 'หน่วยงานที่มอบ', 'text'], ['year', 'ปี', 'text']] },
        publications: { th: 'ผลงานตีพิมพ์', en: 'Publications', add: 'ผลงานตีพิมพ์', fields: [['text', 'อ้างอิงผลงาน (ผู้แต่ง ชื่อเรื่อง วารสาร ปี)', 'textarea', 1], ['year', 'ปี', 'text']] },
        grants: { th: 'ทุนและโครงการวิจัย', en: 'Research & Grants', add: 'ทุน/วิจัย', fields: [['title', 'ชื่อโครงการ', 'text', 1], ['role', 'บทบาท', 'text'], ['funder', 'แหล่งทุน', 'text'], ['year', 'ปี', 'text']] },
        teaching: { th: 'ประสบการณ์การสอน', en: 'Teaching', add: 'การสอน', fields: [['course', 'รายวิชา / หัวข้อ', 'text', 1], ['org', 'สถาบัน', 'text'], ['year', 'ปี', 'text']] },
        department: { th: 'สังกัด (ภาควิชา / คณะ / สถาบัน)', en: 'Department / Faculty / Institute', add: 'สังกัด', fields: [['text', 'ชื่อและที่อยู่หน่วยงาน', 'textarea', 1]] },
        membership: { th: 'สมาชิกภาพ', en: 'Membership', add: 'สมาชิกภาพ', fields: [['text', 'องค์กร / ศูนย์วิจัย', 'textarea', 1]] },
        ip: { th: 'ทรัพย์สินทางปัญญา', en: 'Intellectual Property', add: 'รายการ', fields: [['kind', 'ประเภท', 'text', 0, 'Copyright / Patent / Petty patent'], ['text', 'ชื่อผลงาน และเลขทะเบียน', 'textarea', 1]] },
        interests: { th: 'สาขาที่สนใจ', en: 'Areas of Interest', add: 'หัวข้อ', fields: [['text', 'หัวข้อ', 'text', 1]] },
        references: { th: 'บุคคลอ้างอิง', en: 'References', add: 'บุคคลอ้างอิง', fields: [['name', 'ชื่อ', 'text'], ['position', 'ตำแหน่ง / หน่วยงาน', 'text'], ['contact', 'ช่องทางติดต่อ', 'text', 1]] }
    };
    const LABELS = {
        th: { summary: 'สรุปประวัติ', personal: 'ข้อมูลส่วนตัว', contact: 'ติดต่อ', birth: 'วันเกิด', nationality: 'สัญชาติ', present: 'ปัจจุบัน', gpa: 'เกรดเฉลี่ย', phone: 'โทร', email: 'อีเมล', web: 'เว็บไซต์', in: 'LinkedIn', addr: 'ที่อยู่', skills: 'ทักษะ' },
        en: { summary: 'Profile', personal: 'Personal Details', contact: 'Contact', birth: 'Date of birth', nationality: 'Nationality', present: 'Present', gpa: 'GPA', phone: 'Tel', email: 'Email', web: 'Web', in: 'LinkedIn', addr: 'Address', skills: 'Skills' }
    };
    const ORDER = {
        corporate: null, executive: null,
        formal: ['summary', 'positions', 'personal', 'education', 'department', 'experience', 'projects', 'skills', 'languages', 'certs', 'awards', 'ip', 'publications', 'grants', 'teaching', 'membership', 'interests', 'references'],
        academic: ['summary', 'positions', 'education', 'department', 'membership', 'experience', 'grants', 'projects', 'ip', 'publications', 'teaching', 'certs', 'skills', 'languages', 'awards', 'interests', 'references'],
        modern: ['summary', 'positions', 'experience', 'education', 'projects', 'certs', 'awards', 'ip', 'publications', 'grants', 'teaching', 'membership', 'interests', 'references']
    };
    ORDER.corporate = ORDER.executive = ORDER.brand = ORDER.formal;
    const SIDE = ['contact', 'personal', 'skills', 'languages'];   // modern: shown in the left column

    const list = (d, k) => (Array.isArray(d[k]) ? d[k] : []).filter((it) => it && Object.values(it).some((v) => String(v || '').trim()));
    const when = (f, t, L) => (f && t ? `${esc(f)} – ${esc(t)}` : f ? `${esc(f)} – ${L.present}` : esc(t || ''));

    // One entry of a section → html. Each entry is a block that never splits across pages.
    const ITEM = {
        education: (it, L) => `<div class="rs-item"><div class="rs-row"><b>${esc(it.school)}</b><span class="rs-when">${when(it.from, it.to, L)}</span></div>`
            + `<div>${[it.degree, it.field].filter(Boolean).map(esc).join(' · ')}${it.gpa ? ` <span class="rs-mut">(${L.gpa} ${esc(it.gpa)})</span>` : ''}</div>${it.note ? `<div class="rs-mut">${esc(it.note)}</div>` : ''}</div>`,
        experience: (it, L) => `<div class="rs-item"><div class="rs-row"><b>${esc(it.role)}</b><span class="rs-when">${when(it.from, it.to, L)}</span></div>${it.org ? `<div class="rs-org">${esc(it.org)}</div>` : ''}${it.desc ? `<div class="rs-desc">${bullets(it.desc)}</div>` : ''}</div>`,
        projects: (it) => { const h = webHref(it.link); return `<div class="rs-item"><div class="rs-row"><b>${esc(it.name)}</b><span class="rs-when">${esc(it.year)}</span></div>${it.role ? `<div class="rs-org">${esc(it.role)}</div>` : ''}${it.desc ? `<div class="rs-desc">${bullets(it.desc)}</div>` : ''}${h ? `<div class="rs-mut">${esc(short(h))}</div>` : ''}</div>`; },
        skills: (it) => `<div class="rs-item rs-line">${it.group ? `<b>${esc(it.group)}:</b> ` : ''}${esc(it.items)}</div>`,
        languages: (it) => `<div class="rs-item rs-line"><b>${esc(it.name)}</b>${it.level ? ` — ${esc(it.level)}` : ''}</div>`,
        certs: (it) => `<div class="rs-item"><div class="rs-row"><span>${esc(it.name)}${it.org ? ` <span class="rs-mut">· ${esc(it.org)}</span>` : ''}</span><span class="rs-when">${esc(it.year)}</span></div></div>`,
        awards: (it) => `<div class="rs-item"><div class="rs-row"><span>${esc(it.name)}${it.org ? ` <span class="rs-mut">· ${esc(it.org)}</span>` : ''}</span><span class="rs-when">${esc(it.year)}</span></div></div>`,
        publications: (it, L, i, tpl) => `<div class="rs-item rs-pub">${tpl === 'academic' ? `<span class="rs-no">[${i + 1}]</span>` : ''}<span>${pre(it.text)}${it.year ? ` <span class="rs-mut">(${esc(it.year)})</span>` : ''}</span></div>`,
        grants: (it) => `<div class="rs-item"><div class="rs-row"><b>${esc(it.title)}</b><span class="rs-when">${esc(it.year)}</span></div><div class="rs-mut">${[it.role, it.funder].filter(Boolean).map(esc).join(' · ')}</div></div>`,
        teaching: (it) => `<div class="rs-item"><div class="rs-row"><span>${esc(it.course)}${it.org ? ` <span class="rs-mut">· ${esc(it.org)}</span>` : ''}</span><span class="rs-when">${esc(it.year)}</span></div></div>`,
        positions: (it) => `<div class="rs-item rs-line">${pre(it.text)}</div>`,
        department: (it) => `<div class="rs-item rs-line">${pre(it.text)}</div>`,
        membership: (it) => `<div class="rs-item rs-line">${pre(it.text)}</div>`,
        interests: (it) => `<div class="rs-item rs-line">${esc(it.text)}</div>`,
        ip: (it) => `<div class="rs-item rs-line">${it.kind ? `<b>${esc(it.kind)}:</b> ` : ''}${pre(it.text)}</div>`,
        references: (it) => `<div class="rs-item"><b>${esc(it.name)}</b>${it.position ? `<div>${esc(it.position)}</div>` : ''}${it.contact ? `<div class="rs-mut">${esc(it.contact)}</div>` : ''}</div>`
    };
    // Lines beginning with "-", "•" or "*" become bullets; other lines stay as plain paragraphs.
    function bullets(text) {
        const lines = String(text || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        if (!lines.length) return '';
        return lines.map((l) => /^[-•*·]\s*/.test(l) ? `<div class="rs-b">${esc(l.replace(/^[-•*·]\s*/, ''))}</div>` : `<div>${esc(l)}</div>`).join('');
    }

    // Academic CV (university format): dated entries sit in a left column, lists are numbered, sections are split by a heavy rule.
    const ACAD_HEAD = { en: { experience: 'Work Experience', projects: 'Ongoing and Completed Research Projects', certs: 'Certificates', skills: 'Skills & Abilities', publications: 'Publications', grants: 'Research Grants' } };
    const num = (i, html) => `<div class="rs-num"><span class="rs-n">${i + 1}.</span><div>${html}</div></div>`;
    const dated = (when, html) => `<div class="rs-dated"><div class="rs-dw">${when}</div><div class="rs-dt">${html}</div></div>`;
    const join = (arr, sep) => arr.filter(Boolean).join(sep);
    const ACAD = {
        positions: (a) => a.map((it, i) => num(i, pre(it.text))).join(''),
        department: (a) => a.map((it) => `<div class="rs-plain">${pre(it.text)}</div>`).join(''),
        membership: (a) => a.map((it) => `<div class="rs-plain">${pre(it.text)}</div>`).join(''),
        education: (a, L) => a.map((it) => dated(when(it.from, it.to, L), esc(join([join([it.degree, it.field && `(${it.field})`], ' '), it.school], ', ')) + (it.gpa ? ` — ${L.gpa} ${esc(it.gpa)}` : '') + (it.note ? `<div class="rs-mut">${esc(it.note)}</div>` : ''))).join(''),
        experience: (a, L) => a.map((it) => dated(when(it.from, it.to, L) + ':', `<div>${esc(join([it.role, it.org], ', '))}</div>${it.desc ? `<div class="rs-desc">${bullets(it.desc)}</div>` : ''}`)).join(''),
        grants: (a) => a.map((it, i) => num(i, esc(join([it.title, join([it.role, it.funder], ', ')], ' — ')) + (it.year ? ` (${esc(it.year)})` : ''))).join(''),
        projects: (a) => a.map((it, i) => num(i, esc(it.name) + (it.role ? ` — ${esc(it.role)}` : '') + (it.year ? ` (${esc(it.year)})` : '') + (it.desc ? `. ${esc(it.desc)}` : ''))).join(''),
        ip: (a) => { const g = []; a.forEach((it) => { const k = (it.kind || '').trim(); let x = g.find((y) => y.k === k); if (!x) g.push(x = { k, items: [] }); x.items.push(it); });
            return g.map((x) => (x.k ? `<div class="rs-sub">${esc(x.k)}</div>` : '') + x.items.map((it, i) => num(i, pre(it.text))).join('')).join(''); },
        publications: (a) => a.map((it, i) => num(i, pre(it.text) + (it.year && !/\b(19|20)\d\d\b/.test(it.text || '') ? ` (${esc(it.year)})` : ''))).join(''),
        teaching: (a) => a.map((it) => dated(esc(it.year) + (it.year ? ':' : ''), esc(join([it.course, it.org], ', ')))).join(''),
        certs: (a) => a.map((it) => dated(esc(it.year) + (it.year ? ':' : ''), esc(join([it.name, it.org], ', ')))).join(''),
        skills: (a) => a.map((it, i) => num(i, (it.group ? `<b>${esc(it.group)}:</b> ` : '') + esc(it.items))).join(''),
        languages: (a) => a.map((it, i) => num(i, esc(it.name) + (it.level ? ` (${esc(it.level)})` : ''))).join(''),
        awards: (a) => a.map((it, i) => num(i, esc(join([it.name, it.org], ', ')) + (it.year ? ` (${esc(it.year)})` : ''))).join(''),
        interests: (a) => a.map((it, i) => num(i, esc(it.text))).join(''),
        references: (a) => a.map((it, i) => num(i, `<b>${esc(it.name)}</b>${it.position ? `, ${esc(it.position)}` : ''}${it.contact ? ` — ${esc(it.contact)}` : ''}`)).join('')
    };
    const section = (title, body) => body ? `<section class="rs-sec"><h2>${esc(title)}</h2>${body}</section>` : '';

    function sectionHtml(key, d, L, lang, tpl) {
        if (key === 'summary') return d.summary && d.summary.trim() ? section(L.summary, `<p class="rs-sum">${pre(d.summary)}</p>`) : '';
        if (key === 'contact') return section(L.contact, contactLines(d, L).map(([k, v]) => `<div class="rs-ct"><span class="rs-mut">${esc(k)}</span> ${esc(v)}</div>`).join(''));
        if (key === 'personal') {
            if (!d.showPersonal) return '';
            const rows = [[L.birth, d.birthDate], [L.nationality, d.nationality]].filter((r) => r[1]);
            return section(L.personal, rows.map(([k, v]) => `<div class="rs-ct"><span class="rs-mut">${esc(k)}</span> ${esc(v)}</div>`).join(''));
        }
        const items = list(d, key); if (!items.length) return '';
        const head = (tpl === 'academic' && ACAD_HEAD[lang] && ACAD_HEAD[lang][key]) || LISTS[key][lang] || LISTS[key].th;
        if (tpl === 'academic' && ACAD[key]) return section(head, ACAD[key](items, L));
        return section(key === 'skills' ? L.skills : head, items.map((it, i) => ITEM[key](it, L, i, tpl)).join(''));
    }
    function contactLines(d, L) {
        return [[L.phone, d.phone], [L.email, d.email], [L.web, short(webHref(d.website) || '')], [L.in, short(webHref(d.linkedin) || '')], [L.addr, d.address]].filter((r) => r[1]);
    }

    // Fictional sample shown in the preview while a CV is still empty (never printed, never saved).
    const SAMPLE = {
        th: { name: 'สมชาย ตัวอย่าง', position: 'ผู้จัดการฝ่ายผลิตภัณฑ์ดิจิทัล', phone: '08x-xxx-xxxx', email: 'name@example.com', address: 'กรุงเทพมหานคร', website: 'example.com', linkedin: 'linkedin.com/in/example', birthDate: '', nationality: 'ไทย',
            summary: 'ผู้จัดการผลิตภัณฑ์ประสบการณ์ 8 ปี เชี่ยวชาญการวางแผนและส่งมอบระบบดิจิทัลให้ตรงเวลา ทำงานร่วมกับทีมออกแบบ วิศวกร และลูกค้า',
            education: [{ school: 'มหาวิทยาลัยตัวอย่าง', degree: 'วท.บ.', field: 'วิทยาการคอมพิวเตอร์', from: '2551', to: '2555', gpa: '3.40', note: '' }],
            experience: [{ role: 'ผู้จัดการฝ่ายผลิตภัณฑ์', org: 'บริษัท ตัวอย่าง จำกัด', from: 'ม.ค. 2563', to: '', desc: '- นำทีม 6 คน ส่งมอบแอปมือถือ 3 รุ่น\n- ลดเวลาพัฒนาลง 30% ด้วยการปรับกระบวนการ' }, { role: 'นักวิเคราะห์ระบบ', org: 'บริษัท เดิม จำกัด', from: 'มิ.ย. 2556', to: 'ธ.ค. 2562', desc: '- วิเคราะห์ความต้องการและเขียนข้อกำหนดระบบ' }],
            projects: [{ name: 'ระบบจัดการลูกค้า', role: 'หัวหน้าโครงการ', year: '2565', link: '', desc: 'ระบบ CRM สำหรับทีมขาย 50 คน' }],
            skills: [{ group: 'เทคนิค', items: 'SQL, Python, Figma' }, { group: 'การจัดการ', items: 'Agile, OKR, การสื่อสารกับลูกค้า' }],
            languages: [{ name: 'ไทย', level: 'เจ้าของภาษา' }, { name: 'English', level: 'ดี' }],
            certs: [{ name: 'PMP', org: 'PMI', year: '2564' }], awards: [{ name: 'พนักงานดีเด่น', org: 'บริษัท ตัวอย่าง', year: '2564' }],
            publications: [{ text: 'ตัวอย่าง ส. (2565). การออกแบบระบบดิจิทัลสำหรับธุรกิจขนาดเล็ก. วารสารตัวอย่าง, 1(2), 3-10.', year: '' }] },
        en: { name: 'Alex Example', position: 'Digital Product Manager', phone: '+66 8x xxx xxxx', email: 'name@example.com', address: 'Bangkok, Thailand', website: 'example.com', linkedin: 'linkedin.com/in/example', birthDate: '', nationality: 'Thai',
            summary: 'Product manager with 8 years of experience planning and delivering digital systems on time, working across design, engineering and clients.',
            education: [{ school: 'Example University', degree: 'B.Sc.', field: 'Computer Science', from: '2008', to: '2012', gpa: '3.40', note: '' }],
            experience: [{ role: 'Product Manager', org: 'Example Co., Ltd.', from: 'Jan 2020', to: '', desc: '- Led a team of 6 and shipped 3 mobile releases\n- Cut delivery time by 30% by improving the process' }, { role: 'Systems Analyst', org: 'Previous Co., Ltd.', from: 'Jun 2013', to: 'Dec 2019', desc: '- Gathered requirements and wrote system specifications' }],
            projects: [{ name: 'Customer management system', role: 'Project lead', year: '2022', link: '', desc: 'CRM for a 50-person sales team' }],
            skills: [{ group: 'Technical', items: 'SQL, Python, Figma' }, { group: 'Management', items: 'Agile, OKRs, client communication' }],
            languages: [{ name: 'Thai', level: 'Native' }, { name: 'English', level: 'Good' }],
            certs: [{ name: 'PMP', org: 'PMI', year: '2021' }], awards: [{ name: 'Employee of the Year', org: 'Example Co., Ltd.', year: '2021' }],
            publications: [{ text: 'Example, A. (2022). Designing digital systems for small businesses. Journal of Examples, 1(2), 3-10.', year: '' }] }
    };
    const isBlank = (d) => !String(d.summary || '').trim() && Object.keys(LISTS).every((k) => !list(d, k).length);

    function render(d, container) {
        d = d || {};
        let sample = false;
        if (isBlank(d)) { const sm = SAMPLE[d.lang === 'en' ? 'en' : 'th']; d = { ...sm, template: d.template, lang: d.lang, accent: d.accent, density: d.density, photo: d.photo, showPhoto: d.showPhoto, showPersonal: true, name: d.name || sm.name, position: d.position || sm.position }; sample = true; }
        const tpl = TEMPLATES[d.template] ? d.template : 'formal', lang = d.lang === 'en' ? 'en' : 'th', L = LABELS[lang];
        const photo = d.showPhoto && validPhoto(d.photo) ? d.photo : '';
        const secs = (keys) => keys.map((k) => sectionHtml(k, d, L, lang, tpl)).join('');
        let body;
        if (tpl === 'modern') {
            const side = secs(SIDE), main = secs(ORDER.modern);
            body = `<div class="rs-cols"><aside class="rs-side">${photo ? `<div class="rs-photo"><img src="${photo}" alt=""></div>` : ''}${side}</aside>`
                + `<main class="rs-main"><h1>${esc(d.name || '—')}</h1>${d.position ? `<div class="rs-pos">${esc(d.position)}</div>` : ''}${main}</main></div>`;
        } else if (tpl === 'corporate' || tpl === 'brand') {
            const contact = contactLines(d, L).map(([k, v]) => `<span${k === L.addr ? '' : ' class="nw"'}>${esc(v)}</span>`).join('<i>·</i>');
            body = `<header class="rs-band"><div class="rs-head-t"><h1>${esc(d.name || '—')}</h1>${d.position ? `<div class="rs-pos">${esc(d.position)}</div>` : ''}<div class="rs-contact">${contact}</div></div>${photo ? `<div class="rs-photo"><img src="${photo}" alt=""></div>` : ''}</header><div class="rs-body">${secs(ORDER.corporate)}</div>`;
        } else {
            const contact = contactLines(d, L).map(([k, v]) => `<span${k === L.addr ? '' : ' class="nw"'}>${esc(v)}</span>`).join('<i>·</i>');
            body = `<header class="rs-head"><div class="rs-head-t"><h1>${esc(d.name || '—')}</h1>${d.position ? `<div class="rs-pos">${esc(d.position)}</div>` : ''}<div class="rs-contact">${contact}</div></div>${photo ? `<div class="rs-photo"><img src="${photo}" alt=""></div>` : ''}</header>${secs(ORDER[tpl])}`;
        }
        container.innerHTML = '';
        const sheet = document.createElement('div');
        sheet.className = `rs-sheet rs-${tpl}${tpl === 'brand' ? ' rs-corporate' : ''} rs-d-${['compact', 'relaxed'].includes(d.density) ? d.density : 'normal'}${sample ? ' rs-sample' : ''}`; sheet.lang = lang;
        sheet.style.setProperty('--ac', ACCENTS[d.accent] || ACCENTS.blue);
        sheet.innerHTML = `<table class="rs-flow"><thead><tr><td><div class="rs-sp"></div></td></tr></thead><tbody><tr><td>${body}</td></tr></tbody><tfoot><tr><td><div class="rs-sp"></div></td></tr></tfoot></table>`;
        container.appendChild(sheet);
        // Scale to the preview width (screen only; print CSS resets the zoom) and estimate the page count.
        sheet.style.zoom = '1';
        const A4H = 1122.5, SP = 14 * 3.7795, usable = A4H - 2 * SP;
        const fill = (sheet.offsetHeight - 2 * SP) / usable, pages = Math.max(1, Math.ceil(fill - 0.001));
        const w = container.clientWidth - 32;
        sheet.style.zoom = String(Math.min(1, Math.max(0.3, w / 794)));
        return { sheet, pages, fill, sample };
    }

    window.KCResume = { LISTS, TEMPLATES, ACCENTS, ACCENT_NAMES, LABELS, SAMPLE, render };
})();
