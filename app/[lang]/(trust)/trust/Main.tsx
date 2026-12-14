'use client';
// trust.html: page content (the header, footer and extras come from app/_site/Site.tsx).
import { I18nList, useHref, useI18n } from '../../../_site/i18n';

export default function TrustMain() {
  const { tx } = useI18n();
  const h = useHref();
  return (
    <main className="main">
      <div className="page-title dark-background" data-aos="fade" style={{ backgroundImage: "url(/assets/img/page-title-bg.webp)" }}>
        <div className="container position-relative">
          <h1 data-i18n="trust.title">{tx("trust.title", "Trust & data care")}</h1>
          <nav className="breadcrumbs">
            <ol>
              <li><a href={h("/")} data-i18n="nav.home">{tx("nav.home", "Home")}</a></li>
              <li className="current" data-i18n="trust.title">{tx("trust.title", "Trust & data care")}</li>
            </ol>
          </nav>
        </div>
      </div>
      <section className="section">
        <div className="container">
          <p className="trust-intro" data-aos="fade-up" data-i18n="trust.intro">{tx("trust.intro", "How we work with you, how we look after your data and ideas, and the facts you can check about us.")}</p>
          <div className="row g-4">
            <div className="col-lg-6" data-aos="fade-up">
              <article className="trust-card">
                <i className="bi bi-patch-check"></i>
                <h2 data-i18n="trust.quality.title">{tx("trust.quality.title", "Quality you can rely on")}</h2>
                <I18nList as="ul" k="trust.quality.items">
                  <li>We understand what you need before we start, and agree the scope in writing.</li>
                  <li>Every delivery is checked for quality before it reaches you.</li>
                  <li>We set measurable goals, review results and keep improving.</li>
                  <li>Everyone on the team owns the quality of their own work.</li>
                </I18nList>
              </article>
            </div>
            <div className="col-lg-6" data-aos="fade-up" data-aos-delay="100">
              <article className="trust-card">
                <i className="bi bi-shield-lock"></i>
                <h2 data-i18n="trust.data.title">{tx("trust.data.title", "Your data stays protected")}</h2>
                <I18nList as="ul" k="trust.data.items">
                  <li>Only people who need your data for the work can access it.</li>
                  <li>We never put your data or personal data into outside tools, including AI tools, that are not approved.</li>
                  <li>We collect and use personal data in line with Thailand's Personal Data Protection Act B.E. 2562 (PDPA).</li>
                  <li>Anything unusual is reported and handled straight away.</li>
                </I18nList>
              </article>
            </div>
            <div className="col-lg-6" data-aos="fade-up">
              <article className="trust-card">
                <i className="bi bi-lightbulb"></i>
                <h2 data-i18n="trust.innovation.title">{tx("trust.innovation.title", "Innovation with care for your ideas")}</h2>
                <I18nList as="ul" k="trust.innovation.items">
                  <li>We set aside time and resources to experiment with new technology.</li>
                  <li>Every idea is recorded, assessed and given feedback.</li>
                  <li>We learn from what doesn't work and use it next time.</li>
                  <li>We protect our intellectual property and yours.</li>
                </I18nList>
              </article>
            </div>
            <div className="col-lg-6" data-aos="fade-up" data-aos-delay="100">
              <article className="trust-card">
                <i className="bi bi-tree"></i>
                <h2 data-i18n="trust.env.title">{tx("trust.env.title", "Light on resources")}</h2>
                <I18nList as="ul" k="trust.env.items">
                  <li>Digital documents and signatures first; we print only when needed.</li>
                  <li>We save energy in the office and on our equipment.</li>
                  <li>Old electronics go to proper e-waste handlers.</li>
                </I18nList>
              </article>
            </div>
          </div>
          <div className="trust-facts" data-aos="fade-up">
            <h2 className="h4 mb-4" data-i18n="trust.facts.title">{tx("trust.facts.title", "Facts you can check")}</h2>
            <dl>
              <dt data-i18n="trust.facts.company">{tx("trust.facts.company", "Company")}</dt>
              <dd>บริษัท คิทเท่น โค้ด จำกัด · KITTEN CODE Co.,Ltd.</dd>
              <dt data-i18n="legal.reg">{tx("legal.reg", "Juristic person registration no.")}</dt>
              <dd>
                {"0655569001411 · "}
                <span data-i18n="legal.date">{tx("legal.date", "Registered 6 May 2026")}</span>
              </dd>
              <dt data-i18n="trust.facts.trustmark">{tx("trust.facts.trustmark", "E-commerce trustmark")}</dt>
              <dd>
                {"DBD Registered · "}
                <a href="https://dbdregistered.dbd.go.th/api/public/shopinfo?param=6F643C2B561EB1F700BA0F9EA370D5664DBDD6BCBF5BB8D5A8718499F48C33BD" target="_blank" rel="noopener">
                  <span data-i18n="credentials.verify">{tx("credentials.verify", "Verify")}</span>
                  {" "}
                  <i className="bi bi-box-arrow-up-right"></i>
                </a>
              </dd>
              <dt data-i18n="trust.facts.ip">{tx("trust.facts.ip", "Intellectual property")}</dt>
              <dd data-i18n="trust.facts.ip_value">{tx("trust.facts.ip_value", "4 software copyright notifications with the Department of Intellectual Property")}</dd>
              <dt data-i18n="trust.facts.mgmt">{tx("trust.facts.mgmt", "Management system")}</dt>
              <dd data-i18n="trust.facts.mgmt_value">{tx("trust.facts.mgmt_value", "Building an integrated management system along ISO 9001, ISO/IEC 27001, ISO 14001 and ISO 56001 lines; not yet certified.")}</dd>
              <dt data-i18n="trust.facts.contact">{tx("trust.facts.contact", "Contact")}</dt>
              <dd>
                <a href="mailto:kittencode.co.ltd@gmail.com">kittencode.co.ltd@gmail.com</a>
                {" · "}
                <a href="tel:+66808850555">+66 8 0885 0555</a>
              </dd>
            </dl>
          </div>
          <p className="trust-note" data-i18n="trust.note">{tx("trust.note", "Need an NDA or a specific security requirement for your project? Tell us at the scoping call and we will agree it in writing.")}</p>
          <div className="text-center mt-4">
            <a href={h("/#credentials")} className="btn-kc-ghost">
              <i className="bi bi-award"></i>
              {" "}
              <span data-i18n="trust.back">{tx("trust.back", "See awards & credentials")}</span>
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
