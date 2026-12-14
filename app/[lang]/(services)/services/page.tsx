// services/index.html: every service on one page, each row linking to its detail page.
import Image from 'next/image';
import Site from '../../../_site/Site';
import { JsonLd, metadataFor, type LangProps } from '../../../_site/seo';
import { A, T, TImg, TList } from '../../../_site/T';
import { en, enList, fb, quote } from '../../../_site/en';
import { SERVICES, SERVICE_DEMOS, photoSize } from '../../../_site/data/site';

export const generateMetadata = async ({ params }: LangProps) => metadataFor('services/index.html', (await params).lang);

function Row({ slug, k }: { slug: string; k: string }) {
  const L = `services.list.${k}`;
  const n = (SERVICE_DEMOS[slug] || []).length;
  const [w, h] = photoSize(slug);
  const dk = n === 1 ? 'demo_one' : 'demo_n';
  return (
    <li className="svc-row" id={slug}>
      <A className="svc-row-img" href={`/services/service-${slug}`} tabIndex={-1} aria-hidden="true"><Image src={'/assets/img/' + SERVICES.find((s) => s[0] === slug)?.[3]} alt="" width={w} height={h} sizes="220px" /></A>
      <div className="svc-row-body">
        <h2><T as="a" href={`/services/service-${slug}`} k={L + '.title'} fb={fb(L + '.title')} /></h2>
        <T as="p" className="svc-row-desc" k={L + '.description'} fb={fb(L + '.description')} />
        <TList as="ul" className="svc-row-feats" k={L + '.features'}>{enList(L + '.features').map((f, i) => <li key={i}>{f}</li>)}</TList>
      </div>
      <div className="svc-row-side">
        <T as="p" className="svc-row-price" k={L + '.price'} fb={fb(L + '.price')} />
        {n ? <span className="svc-row-demo"><i className="bi bi-play-circle" aria-hidden="true"></i> <b>{n}</b>{' '}<T k={'services.detail.' + dk} fb={fb('services.detail.' + dk)} /></span> : null}
        <A className="svc-row-go" href={`/services/service-${slug}`}><T k="services.all.view" fb={fb('services.all.view')} />{' '}<i className="bi bi-arrow-right" aria-hidden="true"></i></A>
      </div>
    </li>
  );
}

export default async function ServicesIndex({ params }: LangProps) {
  const { lang } = await params;
  return (
    <Site active="services">
      <main className="main svc-all-page">
        <section className="svc-all-hero">
          <div className="container">
            <nav className="breadcrumbs svc-crumbs" aria-label="Breadcrumb">
              <ol>
                <li><T as="a" href="/" k="nav.home" fb="Home" /></li>
                <T as="li" className="current" k="services.all.title" fb={fb('services.all.title')} />
              </ol>
            </nav>
            <div className="row align-items-center gy-4">
              <div className="col-lg-6">
                <T as="h1" k="services.all.title" fb={fb('services.all.title')} />
                <T as="p" className="svc-lead" k="services.all.lead" fb={fb('services.all.lead')} />
              </div>
              <div className="col-lg-6">
                <A className="svc-all-demo" href="/demo">
                  <TImg src="/assets/img/demo/demo-hero.jpg" width={1200} height={800} sizes="(max-width: 991px) 100vw, 560px" priority altKey="demo.hub.hero_alt" alt={en('demo.hub.hero_alt')} />
                  <span className="svc-all-demo-go"><T k="demo.hub.see_all" fb={fb('demo.hub.see_all')} />{' '}<i className="bi bi-arrow-right" aria-hidden="true"></i></span>
                </A>
              </div>
            </div>
          </div>
        </section>

        <section className="svc-all section">
          <div className="container">
            <ol className="svc-rows">
              {SERVICES.map(([slug, k]) => <Row key={slug} slug={slug} k={k} />)}
            </ol>
            <div className="svc-cta-card">
              <div>
                <T as="h2" k="services.cta.title" fb={fb('services.cta.title')} />
                <T as="p" k="services.cta.text" fb={fb('services.cta.text')} />
              </div>
              <a className="btn-kc" href={`mailto:kittencode.co.ltd@gmail.com?subject=${quote('Project inquiry')}`}><i className="bi bi-envelope" aria-hidden="true"></i>{' '}<T k="hero.cta_email" fb={fb('hero.cta_email')} /></a>
            </div>
          </div>
        </section>
      </main>
      <JsonLd rel="services/index.html" lang={lang} />
    </Site>
  );
}
