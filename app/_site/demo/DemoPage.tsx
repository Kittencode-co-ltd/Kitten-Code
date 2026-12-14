// The page around a live demo (demo/<slug>.html): intro, the working demo (children), what a full version
// includes, questions people ask, and the email call to action. Text is in assets/i18n/*.json.
import type { ReactNode } from 'react';
import Site from '../Site';
import { JsonLd } from '../seo';
import { A, T, TList } from '../T';
import { enGroup, fb, text } from '../en';

type Props = {
  lang: string;
  /** demo/<file>, for the JSON-LD */
  file: string;
  /** the demo's key under demo.* in assets/i18n */
  k: string;
  tags: string[];
  /** the related service: [page under /services/, i18n key, English name] */
  related: [string, string, string];
  mailto: string;
  children: ReactNode;
};

export default function DemoPage({ lang, file, k: key, tags, related: [relHref, relKey, relName], mailto, children }: Props) {
  const d = enGroup('demo.' + key), common = enGroup('demo.common');
  return (
    <Site active="services">
      <main className="main">
        <section className="demo-hero demo-hero-sm">
          <div className="container">
            <nav className="breadcrumbs svc-crumbs" aria-label="Breadcrumb">
              <ol>
                <li><T as="a" href="/" k="nav.home" fb="Home" /></li>
                <li><T as="a" href="/demo" k="demo.hub.title" fb="Live demos" /></li>
                <T as="li" className="current" k={`demo.items.${key}.title`} fb={fb(`demo.items.${key}.title`)} />
              </ol>
            </nav>
            <p className="demo-tags">{tags.map((t) => <span key={t}>{t}</span>)}</p>
            <T as="h1" className="demo-h1" k={`demo.${key}.h1`} fb={text(d.h1)} />
            <T as="p" className="demo-lead" k={`demo.${key}.lead`} fb={text(d.lead)} />
            <div className="svc-ctas">
              <a className="btn-kc" href="#try"><i className="bi bi-play-fill" aria-hidden="true"></i>{' '}<T k="demo.common.start" fb={text(common.start)} /></a>
              <a className="svc-cta-link" href={mailto}><T k="demo.common.want" fb={text(common.want)} />{' '}<i className="bi bi-arrow-right" aria-hidden="true"></i></a>
            </div>
          </div>
        </section>

        {children}

        <section className="demo-info section">
          <div className="container">
            <div className="row gy-5">
              <div className="col-lg-7">
                <T as="p" className="demo-kicker" k="demo.common.features" fb={text(common.features)} />
                <TList as="ul" className="svc-features demo-features" k={`demo.${key}.features`} icon="bi-check2">
                  {(d.features as string[]).map((f, i) => <li key={i}><i className="bi bi-check2" aria-hidden="true"></i>{' ' + f}</li>)}
                </TList>
              </div>
              <div className="col-lg-5">
                <T as="p" className="demo-kicker" k="demo.common.fits" fb={text(common.fits)} />
                <TList as="ul" className="demo-fits" k={`demo.${key}.fits`}>
                  {(d.fits as string[]).map((f, i) => <li key={i}>{f}</li>)}
                </TList>
                <p className="demo-related"><A href={'/services/' + relHref}><T k={relKey} fb={relName} />{' '}<i className="bi bi-arrow-right" aria-hidden="true"></i></A></p>
              </div>
            </div>
          </div>
        </section>

        <section className="demo-faq section">
          <div className="container">
            <div className="row gy-4">
              <div className="col-lg-4">
                <T as="p" className="demo-kicker" k="demo.common.faq" fb={text(common.faq)} />
              </div>
              <div className="col-lg-8">
                {[1, 2, 3, 4].map((i) => (
                  <details key={i} className="demo-qa" open={i === 1}>
                    <T as="summary" k={`demo.${key}.faq_q${i}`} fb={text(d['faq_q' + i])} />
                    <T as="p" k={`demo.${key}.faq_a${i}`} fb={text(d['faq_a' + i])} />
                  </details>
                ))}
              </div>
            </div>
            <div className="svc-cta-card demo-cta">
              <div>
                <T as="h2" k="demo.common.want" fb={text(common.want)} />
                <T as="p" k="demo.common.want_desc" fb={text(common.want_desc)} />
              </div>
              <a className="btn-kc" href={mailto}><i className="bi bi-envelope" aria-hidden="true"></i>{' '}<T k="mail.kicker" fb="Email us" /></a>
            </div>
            <p className="demo-back"><A href="/demo"><i className="bi bi-arrow-left" aria-hidden="true"></i>{' '}<T k="demo.common.all_demos" fb={text(common.all_demos)} /></A></p>
          </div>
        </section>
      </main>
      <JsonLd rel={'demo/' + file} lang={lang} />
    </Site>
  );
}
