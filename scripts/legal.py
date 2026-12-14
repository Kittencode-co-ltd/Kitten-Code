#!/usr/bin/env python3
"""Build the text of the privacy, terms and cookies pages from scripts/legal_content.py into
app/_site/data/legal.json ({page: {"th": html, "en": html}}); app/(legal)/<page>/page.jsx shows it.
Run after editing the text:  python3 scripts/legal.py && python3 scripts/seo.py
"""
import json
from pathlib import Path
from legal_content import DOCS, TITLES, EFFECTIVE, COMPANY, CONTACT, COOKIES

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'app/_site/data/legal.json'

LABELS = {
    'th': {'toc': 'ในหน้านี้', 'effective': 'มีผลตั้งแต่', 'note': 'เอกสารนี้มีฉบับภาษาไทยและภาษาอังกฤษ หากมีความแตกต่าง ให้ถือฉบับภาษาไทยเป็นหลัก',
           'cols': ('ชื่อ', 'ประเภท', 'ใช้ทำอะไร', 'เก็บนานเท่าไร'),
           'kinds': {'necessary': 'จำเป็น', 'preferences': 'การตั้งค่าเพิ่มเติม', 'media': 'สื่อภายนอก'}},
    'en': {'toc': 'On this page', 'effective': 'Effective', 'note': 'This document is available in Thai and English. If they differ, the Thai version prevails.',
           'cols': ('Name', 'Type', 'What it does', 'Kept for'),
           'kinds': {'necessary': 'Necessary', 'preferences': 'Preferences', 'media': 'External media'}},
}


def cookie_table(lang):
    L = LABELS[lang]
    rows = ''.join(
        '<tr><td><code>%s</code></td><td><span class="legal-kind legal-kind-%s">%s</span></td><td>%s</td><td>%s</td></tr>'
        % (name, kind, L['kinds'][kind], p_th if lang == 'th' else p_en, k_th if lang == 'th' else k_en)
        for name, kind, p_th, p_en, k_th, k_en in COOKIES)
    head = ''.join('<th scope="col">%s</th>' % c for c in L['cols'])
    return '<div class="legal-table-wrap"><table class="legal-table"><thead><tr>%s</tr></thead><tbody>%s</tbody></table></div>' % (head, rows)


def version(doc, lang):
    """The inside of one language version: contents list and the numbered sections."""
    sections = DOCS[doc][lang]
    toc = ''.join('<li><a href="#%s-%s">%s</a></li>' % (lang, sid, title) for sid, title, _ in sections)
    body = ''
    for n, (sid, title, text) in enumerate(sections, 1):
        text = text.replace('{company}', COMPANY[lang]).replace('{contact}', CONTACT[lang])
        if '{table}' in text:
            text = text.replace('{table}', cookie_table(lang))
        body += '<section id="%s-%s" class="legal-section"><h2><span class="legal-num">%d.</span> %s</h2>%s</section>' % (lang, sid, n, title, text)
    return ('<aside class="legal-toc"><p class="legal-toc-title">%s</p><ol>%s</ol></aside>'
            '<article class="legal-body"><p class="legal-meta">%s %s</p><p class="legal-note">%s</p>%s</article>'
            % (LABELS[lang]['toc'], toc, LABELS[lang]['effective'], EFFECTIVE[lang], LABELS[lang]['note'], body))


data = {d: {'title': TITLES[d]['en'], 'th': version(d, 'th'), 'en': version(d, 'en')} for d in ('privacy', 'terms', 'cookies')}
OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print('wrote', OUT.relative_to(ROOT))
