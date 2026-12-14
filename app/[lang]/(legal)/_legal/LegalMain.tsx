'use client';
// Privacy, terms and cookies: the page band plus the Thai and English versions of the text.
// The text is written by scripts/legal.py from scripts/legal_content.py into app/_site/data/legal.json.
import { useHref, useI18n } from '../../../_site/i18n';
import LEGAL from '../../../_site/data/legal.json';

export type LegalDoc = keyof typeof LEGAL;

export default function LegalMain({ doc }: { doc: LegalDoc }) {
  const { tx } = useI18n();
  const h = useHref();
  const key = `policy.${doc}_title`, title = LEGAL[doc].title;
  // links inside the legal text go to the same language's pages
  const local = (html: string) => html.replace(/href="(\/[^"]*)"/g, (_, u: string) => 'href="' + h(u) + '"');
  return (
    <main className="main">
      <div className="page-title dark-background" data-aos="fade" style={{ backgroundImage: "url(/assets/img/page-title-bg.webp)" }}>
        <div className="container position-relative">
          <h1 data-i18n={key}>{tx(key, title)}</h1>
          <nav className="breadcrumbs">
            <ol>
              <li><a href={h("/")} data-i18n="nav.home">{tx("nav.home", "Home")}</a></li>
              <li className="current" data-i18n={key}>{tx(key, title)}</li>
            </ol>
          </nav>
        </div>
      </div>
      <section className="section legal-page">
        <div className="container">
          <p className="legal-lang-note" data-i18n="policy.lang_note">{tx("policy.lang_note", "This document is available in Thai and English. The English version is shown below.")}</p>
          <div className="legal-version legal-th" lang="th" dangerouslySetInnerHTML={{ __html: local(LEGAL[doc].th) }} />
          <div className="legal-version legal-en" lang="en" dangerouslySetInnerHTML={{ __html: local(LEGAL[doc].en) }} />
        </div>
      </section>
    </main>
  );
}
