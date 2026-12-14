// One service page per service (services/service-<slug>.html), built from app/_site/data/site.ts.
// Text comes from assets/i18n/<lang>.json under services.list.<key>.*; English is rendered on the server.
import { notFound } from 'next/navigation';
import Site from '../../../../_site/Site';
import { JsonLd, metadataFor } from '../../../../_site/seo';
import { A, T, TImg, TList } from '../../../../_site/T';
import { en, enList, fb, quote } from '../../../../_site/en';
import { SERVICES, SERVICE_DEMOS, demoByKey, photoSize } from '../../../../_site/data/site';

import { SITE_MAIL as MAIL } from '../../../../_site/data/site';
const find = (file: string) => SERVICES.find(([slug]) => 'service-' + slug === file);

export const dynamicParams = false;
export function generateStaticParams() {
  return SERVICES.map(([slug]) => ({ file: 'service-' + slug }));
}
type Props = { params: Promise<{ file: string; lang: string }> };

export async function generateMetadata({ params }: Props) {
  const { file, lang } = await params;
  return metadataFor('services/' + file + '.html', lang);
}

function Demos({ slug }: { slug: string }) {
  const keys = SERVICE_DEMOS[slug] || [];
  if (!keys.length) return null;
  return (
    <div className="svc-block svc-demos" id="svc-demos">
      <T as="p" className="svc-kicker" k="services.detail.demos" fb={fb('services.detail.demos')} />
      <T as="p" className="svc-demos-desc" k="services.detail.demos_desc" fb={fb('services.detail.demos_desc')} />
      <div className="svc-demo-grid">
        {keys.map((k) => {
          const [, page, icon] = demoByKey[k];
          return (
            <A key={k} className="svc-demo" href={'/demo/' + page}>
              <span className="svc-demo-ic"><i className={'bi ' + icon} aria-hidden="true"></i></span>
              <span className="svc-demo-txt"><T as="b" k={`demo.items.${k}.title`} fb={fb(`demo.items.${k}.title`)} /><T as="small" k={`demo.items.${k}.desc`} fb={fb(`demo.items.${k}.desc`)} /></span>
              <span className="svc-demo-go"><T k="demo.common.try" fb={fb('demo.common.try')} />{' '}<i className="bi bi-arrow-right" aria-hidden="true"></i></span>
            </A>
          );
        })}
      </div>
    </div>
  );
}

export default async function ServicePage({ params }: Props) {
  const { file, lang } = await params;
  const svc = find(file);
  if (!svc) notFound();
  const [slug, key, icon, img, altKey] = svc;
  const L = `services.list.${key}`;
  const subject = quote(`Project inquiry: ${en(L + '.title')}`);
  const mail = `mailto:${MAIL}?subject=${subject}`;
  const [w, hgt] = photoSize(slug);

  return (
    <Site active="services">
      <main className="main svc-page">
        <section className="svc-hero">
          <div className="container">
            <nav className="breadcrumbs svc-crumbs" aria-label="Breadcrumb">
              <ol>
                <li><T as="a" href="/" k="nav.home" fb="Home" /></li>
                <li><T as="a" href="/services" k="nav.services" fb="Services" /></li>
                <T as="li" className="current" k={L + '.title'} fb={fb(L + '.title')} />
              </ol>
            </nav>
            <div className="row align-items-center gy-5">
              <div className="col-lg-6 svc-hero-text">
                <span className="svc-badge"><i className={'bi ' + icon} aria-hidden="true"></i></span>
                <T as="h1" k={L + '.title'} fb={fb(L + '.title')} />
                <T as="p" className="svc-lead" k={L + '.description'} fb={fb(L + '.description')} />
                <T as="p" className="svc-price" k={L + '.price'} fb={fb(L + '.price')} />
                <div className="svc-ctas">
                  <a className="btn-kc svc-cta-main" href={mail}><i className="bi bi-envelope" aria-hidden="true"></i>{' '}<T k="services.detail.contact_cta" fb={fb('services.detail.contact_cta')} /></a>
                  <a className="svc-cta-link" href="#svc-offer"><T k="services.detail.what_we_offer" fb={fb('services.detail.what_we_offer')} />{' '}<i className="bi bi-arrow-down" aria-hidden="true"></i></a>
                </div>
              </div>
              <div className="col-lg-6">
                <figure className="svc-hero-img">
                  <TImg src={'/assets/img/' + img} altKey={altKey} alt={en(altKey)} width={w} height={hgt} sizes="(max-width: 991px) 100vw, 560px" priority />
                </figure>
              </div>
            </div>
          </div>
        </section>

        <section id="svc-offer" className="svc-body section">
          <div className="container">
            <div className="row gy-5">
              <div className="col-lg-8 order-lg-2">
                <div className="svc-block">
                  <T as="p" className="svc-kicker" k="services.detail.what_we_offer" fb={fb('services.detail.what_we_offer')} />
                  <TList as="ul" className="svc-features" k={L + '.features'} icon="bi-check2">
                    {enList(L + '.features').map((f, i) => <li key={i}><i className="bi bi-check2" aria-hidden="true"></i>{' ' + f}</li>)}
                  </TList>
                </div>
                <Demos slug={slug} />
                <div className="svc-block">
                  <T as="h2" className="svc-kicker" k="process.heading" fb={fb('process.heading')} />
                  <ol className="svc-steps">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <li key={n} style={{ '--i': n - 1 }}>
                        <span className="svc-step-dot" aria-hidden="true"></span>
                        <T as="h3" k={`process.s${n}.title`} fb={fb(`process.s${n}.title`)} />
                        <T as="p" k={`process.s${n}.desc`} fb={fb(`process.s${n}.desc`)} />
                      </li>
                    ))}
                  </ol>
                </div>
                <div className="svc-cta-card">
                  <div>
                    <T as="h2" k="services.detail.ready" fb={fb('services.detail.ready')} />
                    <T as="p" k="services.detail.contact_cta_desc" fb={fb('services.detail.contact_cta_desc')} />
                  </div>
                  <a className="btn-kc" href={mail}><i className="bi bi-envelope" aria-hidden="true"></i>{' '}<T k="services.detail.contact_cta" fb={fb('services.detail.contact_cta')} /></a>
                </div>
              </div>

              <aside className="col-lg-4 order-lg-1">
                <nav className="svc-nav" aria-label="Services">
                  <T as="p" className="svc-kicker" k="services.detail.nav_label" fb={fb('services.detail.nav_label')} />
                  <div className="svc-nav-list">
                    {SERVICES.map(([s, k, ic]) => (
                      <A key={s} href={'/services/service-' + s} {...(s === slug ? { className: 'active', 'aria-current': 'page' } : {})}>
                        <i className={'bi ' + ic} aria-hidden="true"></i><T k={`services.list.${k}.title`} fb={fb(`services.list.${k}.title`)} />
                      </A>
                    ))}
                  </div>
                </nav>
              </aside>
            </div>
          </div>
        </section>
      </main>
      <JsonLd rel={'services/' + file + '.html'} lang={lang} />
    </Site>
  );
}
