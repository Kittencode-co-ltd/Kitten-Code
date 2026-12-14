'use client';
// demo/index.html: page content (the header, footer and extras come from app/_site/Site.tsx).
import { Fragment } from 'react';
import Image from 'next/image';
import { useHref, useI18n } from '../../../_site/i18n';
import { en } from '../../../_site/en';
import { HubCard, HubFilters, HubFoot, HubProvider, HubStat, HubTitle } from '../../../_site/demo/Hub';
import { demoPage, HUB, IND_ICON } from '../../../_site/data/demos';
import { HUB_ART } from './HubArt';

// One demo card: its industry, picture, tags, title, the screens it has and four things to try.
function Card({ slug, ind, min, cats, i }: { slug: string; ind: string; min: number; cats: string; i: number }) {
  const { tx } = useI18n();
  const h = useHref();
  const t = (key: string) => tx(key, en(key));
  const [, k, tags, layout, phoneIcon, consoleIcon] = demoPage(slug)!;
  const first = ind.split(' ')[0];
  return (
    <HubCard className="demo-card is-live" href={h('/demo/' + slug)} data-ind={ind} data-min={String(min)} data-cats={cats} style={{ "--i": String(i) }}>
      {" "}
      <span className="demo-ind">
        <i className={'bi ' + IND_ICON[first]} aria-hidden="true"></i>
        <span data-i18n={'demo.ind.' + first}>{t('demo.ind.' + first)}</span>
      </span>
      {HUB_ART[slug]}
      <div className="demo-card-body">
        <p className="demo-tags">
          {tags.map((tag) => tag === 'Booking'
            ? <span key={tag} data-i18n="demo.cat.booking">{t('demo.cat.booking')}</span>
            : <span key={tag}>{tag}</span>)}
        </p>
        <h2 data-i18n={`demo.items.${k}.title`}>{t(`demo.items.${k}.title`)}</h2>
        <p data-i18n={`demo.items.${k}.desc`}>{t(`demo.items.${k}.desc`)}</p>
        <p className="demo-roles">
          {layout === 'pair' && phoneIcon ? (
            <>
              <i className={'bi ' + phoneIcon} aria-hidden="true"></i>
              <span data-i18n={`demo.${k}.phone_label`}>{t(`demo.${k}.phone_label`)}</span>
              <i className="bi bi-arrow-left-right demo-roles-x" aria-hidden="true"></i>
            </>
          ) : null}
          <i className={'bi ' + consoleIcon} aria-hidden="true"></i>
          <span data-i18n={`demo.${k}.console`}>{t(`demo.${k}.console`)}</span>
        </p>
        <div className="demo-steps">
          <p data-i18n="demo.common.missions">{t('demo.common.missions')}</p>
          <ol>
            {[1, 2, 3, 4].map((n) => <li key={n} data-i18n={`demo.${k}.m${n}`}>{t(`demo.${k}.m${n}`)}</li>)}
          </ol>
        </div>
        <HubFoot className="demo-foot">
          <span className="demo-go">
            <span data-i18n="demo.common.try">{t('demo.common.try')}</span>
            {" "}
            <i className="bi bi-arrow-right" aria-hidden="true"></i>
          </span>
        </HubFoot>
      </div>
    </HubCard>
  );
}

export default function DemoIndexMain() {
  const { tx, s } = useI18n();
  const h = useHref();
  return (
    <HubProvider>
    <main className="main">
      <section className="demo-hero">
        <div className="container">
          <nav className="breadcrumbs svc-crumbs" aria-label="Breadcrumb">
            <ol>
              <li><a href={h("/")} data-i18n="nav.home">{tx("nav.home", "Home")}</a></li>
              <li className="current" data-i18n="demo.hub.title">{tx("demo.hub.title", "Live demos")}</li>
            </ol>
          </nav>
          <div className="demo-hero-head">
            <HubTitle className="demo-h1" data-i18n="demo.hub.h1">{tx("demo.hub.h1", "Try our systems before you talk to us")}</HubTitle>
            <p className="demo-lead" data-i18n="demo.hub.lead">{tx("demo.hub.lead", "Click around and try them now, no sign-up needed. We tailor every system to the way your organisation works, from web and mobile apps to ERP and AI chatbots. Need something that isn't in the demos? We can build it.")}</p>
            <div className="demo-hero-ctas">
              <a className="btn-kc" href="mailto:kittencode.co.ltd@gmail.com?subject=Custom%20system%20inquiry">
                <i className="bi bi-envelope" aria-hidden="true"></i>
                {" "}
                <span data-i18n="mail.kicker">{tx("mail.kicker", "Email us")}</span>
              </a>
              {" "}
              <a className="demo-hero-link" href="#demo-list">
                <span data-i18n="demo.hub.see_all">{tx("demo.hub.see_all", "See all 25 demos")}</span>
                {" "}
                <i className="bi bi-arrow-down" aria-hidden="true"></i>
              </a>
            </div>
            <dl className="demo-stats" data-demo-stats="">
              <div>
                <HubStat data-stat="demos">25</HubStat>
                <dt data-i18n="demo.hub.stat_demos">{tx("demo.hub.stat_demos", "working demos")}</dt>
              </div>
              <div>
                <HubStat data-stat="ind">9</HubStat>
                <dt data-i18n="demo.hub.stat_ind">{tx("demo.hub.stat_ind", "business types")}</dt>
              </div>
              <div>
                <HubStat data-stat="types">7</HubStat>
                <dt data-i18n="demo.hub.stat_types">{tx("demo.hub.stat_types", "system types")}</dt>
              </div>
            </dl>
            <ul className="demo-facts">
              <li data-i18n="demo.hub.fact1">{tx("demo.hub.fact1", "Works in your browser")}</li>
              <li data-i18n="demo.hub.fact2">{tx("demo.hub.fact2", "Sample data only")}</li>
              <li data-i18n="demo.hub.fact3">{tx("demo.hub.fact3", "No sign-up")}</li>
            </ul>
          </div>
          <figure className="demo-hero-img">
            <Image src="/assets/img/demo/demo-hero.jpg" width={1200} height={800} sizes="(max-width: 991px) 100vw, 1000px" priority alt={s("demo.hub.hero_alt", "KITTEN CODE cat mascot holding a tablet that shows a live demo")} data-i18n-alt="demo.hub.hero_alt" />
          </figure>
        </div>
      </section>
      <section className="demo-hub section" id="demo-list">
        <div className="container">
          <div className="demo-layout">
            <aside className="demo-side">
              <HubFilters className="demo-filters" data-demo-filter="">
                <div className="demo-filter" role="group" data-group="ind" aria-label="Industry">
                  <span className="demo-filter-l" data-i18n="demo.common.by_ind">{tx("demo.common.by_ind", "Industry")}</span>
                </div>
              </HubFilters>
            </aside>
            <div className="demo-grid">
              {HUB.map(([slug, ind, min, cats], i) => <Fragment key={slug}>{" "}<Card slug={slug} ind={ind} min={min} cats={cats} i={i} /></Fragment>)}
            </div>
          </div>
        </div>
      </section>
      <section className="demo-how section">
        <div className="container">
          <p className="demo-kicker" data-i18n="process.heading">{tx("process.heading", "How We Work")}</p>
          <h2 className="demo-how-h" data-i18n="process.subheading">{tx("process.subheading", "From the first idea to after launch")}</h2>
          <ol className="demo-how-steps">
            <li>
              <span className="demo-how-n">01</span>
              <h3 data-i18n="process.s1.title">{tx("process.s1.title", "Free scoping call")}</h3>
              <p data-i18n="process.s1.desc">{tx("process.s1.desc", "Talk through your idea and get a first budget estimate, free of charge.")}</p>
            </li>
            <li>
              <span className="demo-how-n">02</span>
              <h3 data-i18n="process.s2.title">{tx("process.s2.title", "Design")}</h3>
              <p data-i18n="process.s2.desc">{tx("process.s2.desc", "Agree the scope in writing, then design the flow and screens with you.")}</p>
            </li>
            <li>
              <span className="demo-how-n">03</span>
              <h3 data-i18n="process.s3.title">{tx("process.s3.title", "Build")}</h3>
              <p data-i18n="process.s3.desc">{tx("process.s3.desc", "Develop in rounds you can see and try along the way.")}</p>
            </li>
            <li>
              <span className="demo-how-n">04</span>
              <h3 data-i18n="process.s4.title">{tx("process.s4.title", "Measure & hand over")}</h3>
              <p data-i18n="process.s4.desc">{tx("process.s4.desc", "Check quality before delivery, test it with you and hand it over.")}</p>
            </li>
            <li>
              <span className="demo-how-n">05</span>
              <h3 data-i18n="process.s5.title">{tx("process.s5.title", "Care after launch")}</h3>
              <p data-i18n="process.s5.desc">{tx("process.s5.desc", "Stay with you after launch to support and keep improving.")}</p>
            </li>
          </ol>
          <div className="svc-cta-card demo-cta">
            <div>
              <h2 data-i18n="demo.hub.cta_title">{tx("demo.hub.cta_title", "Don't see your kind of system?")}</h2>
              <p data-i18n="demo.hub.cta_text">{tx("demo.hub.cta_text", "These are examples, not a menu. Tell us what your team does every day and we'll suggest what to build first.")}</p>
            </div>
            <a className="btn-kc" href="mailto:kittencode.co.ltd@gmail.com?subject=Custom%20system%20inquiry">
              <i className="bi bi-envelope" aria-hidden="true"></i>
              {" "}
              <span data-i18n="mail.kicker">{tx("mail.kicker", "Email us")}</span>
            </a>
          </div>
        </div>
      </section>
      <section className="demo-faq section">
        <div className="container">
          <div className="row gy-4">
            <div className="col-lg-4">
              <p className="demo-kicker" data-i18n="demo.common.faq">{tx("demo.common.faq", "Questions people ask")}</p>
            </div>
            <div className="col-lg-8">
              <details className="demo-qa" open>
                <summary data-i18n="demo.hub.faq_q1">{tx("demo.hub.faq_q1", "Can KITTEN CODE build a system like these for my business?")}</summary>
                <p data-i18n="demo.hub.faq_a1">{tx("demo.hub.faq_a1", "Yes. Each demo shows a starting point. We adjust the screens, steps, roles and reports to your business and connect it to the tools you already use, such as LINE OA, PromptPay, receipt printers or your accounting software.")}</p>
              </details>
              <details className="demo-qa">
                <summary data-i18n="demo.hub.faq_q2">{tx("demo.hub.faq_q2", "Do the demos save my data?")}</summary>
                <p data-i18n="demo.hub.faq_a2">{tx("demo.hub.faq_a2", "No. The demos keep sample data in your own browser only, so nothing is sent to us. Press “Reset demo” to start again.")}</p>
              </details>
              <details className="demo-qa">
                <summary data-i18n="demo.hub.faq_q3">{tx("demo.hub.faq_q3", "How long does it take and what does it cost?")}</summary>
                <p data-i18n="demo.hub.faq_a3">{tx("demo.hub.faq_a3", "It depends on the scope. After a free scoping call we send a written scope, timeline and quotation, so you know the cost before work starts.")}</p>
              </details>
              <details className="demo-qa">
                <summary data-i18n="demo.hub.faq_q4">{tx("demo.hub.faq_q4", "Can it run on phones, tablets and the web?")}</summary>
                <p data-i18n="demo.hub.faq_a4">{tx("demo.hub.faq_a4", "Yes. We build web apps that work on any screen, and iOS or Android apps when you need features such as offline use or push notifications.")}</p>
              </details>
            </div>
          </div>
        </div>
      </section>
    </main>
    </HubProvider>
  );
}
