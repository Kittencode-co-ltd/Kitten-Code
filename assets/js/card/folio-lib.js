// Portfolio renderer shared by the public page (folio.html) and the back-office preview. Everything is escaped; links are validated.
import { esc, webUrl, validPhoto, telHref, ACCENTS } from './card-lib.js';

export const MAX_ITEMS = 12;
export const validImg = (v) => typeof v === 'string' && v.length < 60000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v);
const T = {
    th: { skills: 'ทักษะ', works: 'ผลงาน', contact: 'ติดต่อ', visit: 'ดูผลงาน', print: 'พิมพ์ / PDF', copy: 'คัดลอกลิงก์', share: 'แชร์', copied: 'คัดลอกลิงก์แล้ว' },
    en: { skills: 'Skills', works: 'Selected work', contact: 'Contact', visit: 'View project', print: 'Print / PDF', copy: 'Copy link', share: 'Share', copied: 'Link copied' }
};
export const labels = (lang) => T[lang === 'en' ? 'en' : 'th'];
const short = (u) => String(u).replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
const initial = (n) => ([...String(n || '').trim()].filter((c) => !/[เแโใไ\s"'()]/.test(c))[0] || '?').toUpperCase();

export function folioHtml(d) {
    const L = labels(d.lang), acc = ACCENTS.some((a) => a[0] === d.accent) ? d.accent : 'blue';
    const links = [
        d.email && /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(d.email.trim()) ? [`mailto:${d.email.trim()}`, d.email.trim()] : null,
        telHref(d.phone) ? [telHref(d.phone), d.phone] : null,
        webUrl(d.website) ? [webUrl(d.website), short(webUrl(d.website))] : null,
        webUrl(d.linkedin) ? [webUrl(d.linkedin), short(webUrl(d.linkedin))] : null,
        webUrl(d.github) ? [webUrl(d.github), short(webUrl(d.github))] : null
    ].filter(Boolean);
    const skills = String(d.skills || '').split(/[,\n]/).map((x) => x.trim()).filter(Boolean).slice(0, 40);
    const items = (Array.isArray(d.items) ? d.items : []).filter((it) => it && (it.title || it.desc)).slice(0, MAX_ITEMS);
    return `<article class="fo" data-accent="${acc}" data-layout="${d.layout === 'list' ? 'list' : 'grid'}">
    <header class="fo-head">${validPhoto(d.photo) ? `<img class="fo-photo" src="${d.photo}" alt="">` : `<div class="fo-photo fo-init" aria-hidden="true">${esc(initial(d.name))}</div>`}
        <div class="fo-id"><h1>${esc(d.name || '—')}</h1>${d.headline ? `<p class="fo-hl">${esc(d.headline)}</p>` : ''}${d.bio ? `<p class="fo-bio">${esc(d.bio).replace(/\n/g, '<br>')}</p>` : ''}
            ${links.length ? `<ul class="fo-links">${links.map(([h, t]) => `<li><a href="${esc(h)}"${h.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(t)}</a></li>`).join('')}</ul>` : ''}</div></header>
    ${skills.length ? `<section class="fo-sec"><h2>${esc(L.skills)}</h2><div class="fo-tags">${skills.map((x) => `<span>${esc(x)}</span>`).join('')}</div></section>` : ''}
    ${items.length ? `<section class="fo-sec"><h2>${esc(L.works)}</h2><div class="fo-grid">${items.map((it, i) => {
        const h = webUrl(it.link), tags = String(it.tags || '').split(',').map((x) => x.trim()).filter(Boolean).slice(0, 8), meta = [it.role, it.year].filter(Boolean).map(esc).join(' · ');
        return `<div class="fo-item" style="--i:${i}">${validImg(it.img) ? `<img src="${it.img}" alt="">` : ''}<div class="fo-body"><h3>${esc(it.title || '')}</h3>${meta ? `<p class="fo-meta">${meta}</p>` : ''}${it.desc ? `<p class="fo-desc">${esc(it.desc).replace(/\n/g, '<br>')}</p>` : ''}
            ${tags.length ? `<div class="fo-tags sm">${tags.map((x) => `<span>${esc(x)}</span>`).join('')}</div>` : ''}${h ? `<a class="fo-go" href="${esc(h)}" target="_blank" rel="noopener noreferrer">${esc(L.visit)} ↗</a>` : ''}</div></div>`; }).join('')}</div></section>` : ''}
</article>`;
}
