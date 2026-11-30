#!/usr/bin/env python3
"""Build privacy.html, terms.html and cookies.html from scripts/legal_content.py,
using trust.html as the page frame (header, footer, scripts).
Run after editing the text:  python3 scripts/legal.py && python3 scripts/seo.py
"""
import re
from pathlib import Path
from legal_content import DOCS, TITLES, EFFECTIVE, COMPANY, CONTACT, COOKIES

ROOT = Path(__file__).resolve().parent.parent
frame = (ROOT / 'trust.html').read_text(encoding='utf-8')
frame = re.sub(r'\s*<!-- kc-seo.*?<!-- /kc-seo -->', '', frame, flags=re.S)
frame = re.sub(r'\s*<!-- kc-links.*?<!-- /kc-links -->', '', frame, flags=re.S)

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
    sections = DOCS[doc][lang]
    toc = ''.join('<li><a href="#%s-%s">%s</a></li>' % (lang, sid, title) for sid, title, _ in sections)
    body = ''
    for n, (sid, title, text) in enumerate(sections, 1):
        text = text.replace('{company}', COMPANY[lang]).replace('{contact}', CONTACT[lang])
        if '{table}' in text:
            text = text.replace('{table}', cookie_table(lang))
        body += '<section id="%s-%s" class="legal-section"><h2><span class="legal-num">%d.</span> %s</h2>%s</section>\n' % (lang, sid, n, title, text)
    return '''
          <div class="legal-version legal-%(lang)s" lang="%(lang)s">
            <aside class="legal-toc"><p class="legal-toc-title">%(toc_t)s</p><ol>%(toc)s</ol></aside>
            <article class="legal-body">
              <p class="legal-meta">%(eff_t)s %(eff)s</p>
              <p class="legal-note">%(note)s</p>
%(body)s            </article>
          </div>''' % dict(lang=lang, toc_t=LABELS[lang]['toc'], toc=toc, eff_t=LABELS[lang]['effective'],
                         eff=EFFECTIVE[lang], note=LABELS[lang]['note'], body=body)


def build(doc):
    key = 'policy.%s_title' % doc
    en_title = TITLES[doc]['en']
    page = frame.replace('<body class="trust-page i18n-loading" data-i18n-title="trust.title">',
                         '<body class="legal-page-body i18n-loading" data-i18n-title="%s">' % key)
    # page title band
    page = re.sub(r'<h1 data-i18n="trust\.title">[^<]*</h1>', '<h1 data-i18n="%s">%s</h1>' % (key, en_title), page)
    page = re.sub(r'<li class="current" data-i18n="trust\.title">[^<]*</li>', '<li class="current" data-i18n="%s">%s</li>' % (key, en_title.replace('&', '&amp;')), page)
    main = '''<section class="section legal-page">
      <div class="container">
        <p class="legal-lang-note" data-i18n="policy.lang_note">This document is available in Thai and English. The English version is shown below.</p>
%s
%s
      </div>
    </section>''' % (version(doc, 'th'), version(doc, 'en'))
    page = re.sub(r'<section class="section">.*?</section>', lambda m: main, page, count=1, flags=re.S)
    (ROOT / ('%s.html' % doc)).write_text(page, encoding='utf-8')
    print('wrote %s.html' % doc)


for d in ('privacy', 'terms', 'cookies'):
    build(d)
