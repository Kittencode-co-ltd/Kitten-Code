'use client';
// Home page: #credentials section.
import { useEffect, useRef, type RefObject } from 'react';
import { useHref, useI18n } from '../../../_site/i18n';
import { reduceMotion } from '../../../_site/dom';
import Image from 'next/image';
import imgDocCopyright000520 from '../../../../assets/img/credentials/doc-copyright-000520.png';
import imgDocCopyright000636 from '../../../../assets/img/credentials/doc-copyright-000636.png';
import imgDocCompanyRegistration from '../../../../assets/img/credentials/doc-company-registration.png';
import imgDocDbdRegistered from '../../../../assets/img/credentials/doc-dbd-registered.png';
import imgDocGemini from '../../../../assets/img/credentials/doc-gemini.png';
import imgDocNvidia from '../../../../assets/img/credentials/doc-nvidia.png';

// numbers count up and registration numbers decode, once each card is in view
function useCredentialMotion(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (reduceMotion() || !('IntersectionObserver' in window)) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const countUp = (el: Element) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const nodes: Node[] = [];
      while (walker.nextNode()) if (/\d/.test(walker.currentNode.nodeValue || '')) nodes.push(walker.currentNode);
      nodes.forEach((node) => {
        const finalText = node.nodeValue || '';
        let start: number | null = null;
        const tick = (now: number) => {
          if (start === null) start = now;
          const k = Math.min((now - start) / 900, 1), e = 1 - Math.pow(1 - k, 3);
          node.nodeValue = finalText.replace(/\d+/g, (n) => String(Math.round(parseInt(n, 10) * e)));
          if (k < 1) requestAnimationFrame(tick); else node.nodeValue = finalText;
        };
        tick(performance.now());
      });
    };
    const decodeCode = (el: Element, delay: number) => {
      const real = el.textContent || '';
      timers.push(setTimeout(() => {
        let frame = 0;
        const total = 16;
        const timer = setInterval(() => {
          frame++;
          const settled = Math.floor(real.length * frame / total);
          el.textContent = real.split('').map((ch, i) => (i < settled || !/\d/.test(ch) ? ch : String(Math.floor(Math.random() * 10)))).join('');
          if (frame >= total) { clearInterval(timer); el.textContent = real; }
        }, 40);
        timers.push(timer);
      }, delay));
    };
    const seen = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        seen.unobserve(en.target);
        const hl = en.target.querySelector('.rec-highlight');
        if (hl) timers.push(setTimeout(() => countUp(hl), 200 + (parseInt((en.target as HTMLElement).style.getPropertyValue('--i'), 10) || 0) * 150));
        en.target.querySelectorAll('.proof-list code').forEach((code, i) => {
          if (/\d{3,}/.test(code.textContent || '')) decodeCode(code, 300 + i * 100);
        });
      });
    }, { threshold: 0.35 });
    ref.current?.querySelectorAll('.rec-card, .proof-card').forEach((c) => seen.observe(c));
    return () => { seen.disconnect(); timers.forEach((t) => { clearTimeout(t); clearInterval(t); }); };
  }, [ref]);
}

export default function Credentials() {
  const { tx, s } = useI18n();
  const h = useHref();
  const ref = useRef<HTMLElement>(null);
  useCredentialMotion(ref);
  return (
    <section id="credentials" className="credentials section" ref={ref}>
      <div className="container section-title" data-aos="fade-up">
        <h2 data-i18n="credentials.heading">{tx("credentials.heading", "Awards & Credentials")}</h2>
        <p data-i18n="credentials.subheading">{tx("credentials.subheading", "Proof you can check")}</p>
      </div>
      <div className="container">
        <div className="row g-4 mb-5">
          <div className="col-xl-3 col-md-6" data-aos="fade-up" data-aos-delay="100">
            <article className="rec-card" style={{ "--i": 0 }}>
              <svg className="rec-trace" aria-hidden="true"><rect pathLength="100"></rect></svg>
              <div className="rec-top">
                <div className="rec-issuer"><img src="/assets/img/client/depa.png" alt="depa" loading="lazy" /></div>
                <span className="rec-date" data-i18n="rec.depa.date">{tx("rec.depa.date", "Jul 2026")}</span>
              </div>
              <p className="rec-highlight" data-i18n="rec.depa.highlight">{tx("rec.depa.highlight", "1 of 19 digital startups")}</p>
              <h3 data-i18n="rec.depa.title">{tx("rec.depa.title", "depa Digital Startup Fund")}</h3>
              <p className="rec-note" data-i18n="rec.depa.note">{tx("rec.depa.note", "Selected from applicants nationwide in the 4th depa Digital Startup Fund call of 2026")}</p>
              <a className="rec-source" href="https://www.facebook.com/depathai/posts/pfbid0DgsECqSBw4NsVUpSKdVY7RWB2sZ1ruZL1fsKMUbqZb1nWXiQahZPNtoSSjigcSLzl" target="_blank" rel="noopener">
                <span data-i18n="rec.depa.source">{tx("rec.depa.source", "See depa's announcement")}</span>
                {" "}
                <i className="bi bi-arrow-up-right" aria-hidden="true"></i>
              </a>
            </article>
          </div>
          <div className="col-xl-3 col-md-6" data-aos="fade-up" data-aos-delay="160">
            <article className="rec-card" style={{ "--i": 1 }}>
              <svg className="rec-trace" aria-hidden="true"><rect pathLength="100"></rect></svg>
              <div className="rec-top">
                <div className="rec-issuer"><img src="/assets/img/client/dip.png" alt="DIP" loading="lazy" /></div>
                <span className="rec-date" data-i18n="rec.ipmart.date">{tx("rec.ipmart.date", "Aug 2026")}</span>
              </div>
              <p className="rec-highlight" data-i18n="rec.ipmart.highlight">{tx("rec.ipmart.highlight", "Top 10 pitching stage")}</p>
              <h3 data-i18n="rec.ipmart.title">{tx("rec.ipmart.title", "IP MART SHOWBIZ 2026")}</h3>
              <p className="rec-note" data-i18n="rec.ipmart.note">{tx("rec.ipmart.note", "FUFU Pet Care: Intelligent Pet Healthcare Ecosystem Platform was selected for the Pitching Ideas stage in the IP Mart zone of IP X Venture Rise Thailand 2026 at IMPACT Muang Thong Thani")}</p>
              <a className="rec-source" href="https://www.facebook.com/permalink.php?story_fbid=pfbid02AqCD2AbvAgWkimEmVt3TQfdHZ5CCN1hmqSHYibZ6FgHG7Rn76NH2YL3d4FKeda3Ql&id=61558708244064" target="_blank" rel="noopener">
                <span data-i18n="rec.ipmart.source">{tx("rec.ipmart.source", "See IP Mart's announcement")}</span>
                {" "}
                <i className="bi bi-arrow-up-right" aria-hidden="true"></i>
              </a>
            </article>
          </div>
          <div className="col-xl-3 col-md-6" data-aos="fade-up" data-aos-delay="220">
            <article className="rec-card" style={{ "--i": 2 }}>
              <svg className="rec-trace" aria-hidden="true"><rect pathLength="100"></rect></svg>
              <div className="rec-top">
                <div className="rec-issuer"><img src="/assets/img/client/depa.png" alt="depa" loading="lazy" /></div>
                <span className="rec-date" data-i18n="rec.asean.date">{tx("rec.asean.date", "Nov 2026")}</span>
              </div>
              <p className="rec-highlight" data-i18n="rec.asean.highlight">{tx("rec.asean.highlight", "FUFU Pet Care")}</p>
              <h3 data-i18n="rec.asean.title">{tx("rec.asean.title", "ASEAN Digital Awards 2027: 1 of 14 entries through to the national selection round, Digital Startup category (depa)")}</h3>
              <p className="rec-note" data-i18n="rec.asean.note">{tx("rec.asean.note", "Announced by the Digital Economy Promotion Agency (depa). This round selects Thailand's entries for the ASEAN-level awards")}</p>
              <a className="rec-source" href="https://www.facebook.com/depathai/posts/pfbid02EcpFqjNh7jmCx5DzQ3UuSFd4vmCcRNG3fNGvS3NBC9zuUouPJ2RKiX85GrvVqSz8l" target="_blank" rel="noopener">
                <span data-i18n="rec.asean.source">{tx("rec.asean.source", "See depa's announcement")}</span>
                {" "}
                <i className="bi bi-arrow-up-right" aria-hidden="true"></i>
              </a>
            </article>
          </div>
          <div className="col-xl-3 col-md-6" data-aos="fade-up" data-aos-delay="280">
            <article className="rec-card" style={{ "--i": 3 }}>
              <svg className="rec-trace" aria-hidden="true"><rect pathLength="100"></rect></svg>
              <div className="rec-top">
                <div className="rec-issuer"><img src="/assets/img/client/ted-fund.png" alt="TED Fund" loading="lazy" /></div>
                <span className="rec-date" data-i18n="rec.vote.date">{tx("rec.vote.date", "Mar 2026")}</span>
              </div>
              <p className="rec-highlight" data-i18n="rec.vote.highlight">{tx("rec.vote.highlight", "Popular Vote")}</p>
              <h3 data-i18n="rec.vote.title">{tx("rec.vote.title", "Popular Vote award for FUFU Pet Care at TED Youth Startup - IGNITE Forum 2026, Northeast region (TED Fund)")}</h3>
              <p className="rec-note" data-i18n="rec.vote.note">{tx("rec.vote.note", "With thanks to our official supporter, TED Fellow: Khon Kaen Business School (KKBS), Khon Kaen University")}</p>
            </article>
          </div>
        </div>
        <div className="row g-4">
          <div className="col-lg-4" data-aos="fade-up">
            <article className="proof-card">
              <div className="proof-docs">
                <a className="glightbox proof-doc" href={h("/assets/img/portfolio/certificates/fufu_copyright.png")} data-gallery="proof-1">
                  <Image src={imgDocCopyright000520} alt={s("portfolio.items.copyright_fufu", "FUFU Pet Care software copyright")} data-i18n-alt="portfolio.items.copyright_fufu" sizes="160px" />
                </a>
                {" "}
                <a className="glightbox proof-doc" href={h("/assets/img/portfolio/certificates/License_scan.jpg")} data-gallery="proof-1">
                  <Image src={imgDocCopyright000636} alt={s("portfolio.items.copyright_ai", "Copyright: AI model for pet skin disease screening")} data-i18n-alt="portfolio.items.copyright_ai" sizes="160px" />
                </a>
                {" "}
                <a className="glightbox" href={h("/assets/img/portfolio/certificates/copyright-001745-chatbot.jpg")} data-gallery="proof-1" hidden aria-hidden="true" tabIndex={-1}></a>
                {" "}
                <a className="glightbox" href={h("/assets/img/portfolio/certificates/copyright-001746-partner-portal.jpg")} data-gallery="proof-1" hidden aria-hidden="true" tabIndex={-1}></a>
                {" "}
                <span className="proof-view">
                  <i className="bi bi-zoom-in"></i>
                  {" "}
                  <span data-i18n="credentials.view_doc">{tx("credentials.view_doc", "View document")}</span>
                </span>
              </div>
              <span className="proof-kicker">
                <img src="/assets/img/client/dip.png" alt="" loading="lazy" />
                {" "}
                <span data-i18n="credentials.ip.issuer">{tx("credentials.ip.issuer", "Department of Intellectual Property")}</span>
              </span>
              <h3 data-i18n="credentials.ip.title">{tx("credentials.ip.title", "4 registered software copyrights")}</h3>
              <ul className="proof-list">
                <li><code>{"\u0e271.000520"}</code>{" FUFU Pet Care :ฟูฟู เพ็ทแคร์"}</li>
                <li><code>{"\u0e271.000636"}</code>{" โมเดลอัจฉริยะตรวจจับ และวิเคราะห์โรคผิวหนัง ในสุนัขและแมวจากการถ่ายภาพ"}</li>
                <li><code>{"\u0e271.001745"}</code>{" Smart AI Veterinary Assistant Chatbot"}</li>
                <li><code>{"\u0e271.001746"}</code>{" FUFU Partner Portal: Pet Business Management System"}</li>
              </ul>
              <p className="proof-note" data-i18n="credentials.ip.note">{tx("credentials.ip.note", "Copyright notifications (จดแจ้งลิขสิทธิ์), computer programs.")}</p>
            </article>
          </div>
          <div className="col-lg-4" data-aos="fade-up" data-aos-delay="100">
            <article className="proof-card">
              <div className="proof-docs">
                <a className="glightbox proof-doc" href={h("/assets/img/portfolio/certificates/Certificate of Company Registration.png")} data-gallery="proof-2">
                  <Image src={imgDocCompanyRegistration} alt={s("portfolio.items.company_reg", "Certificate of company registration")} data-i18n-alt="portfolio.items.company_reg" sizes="160px" />
                </a>
                {" "}
                <a className="glightbox proof-doc" href={h("/assets/img/portfolio/certificates/DBD_certificates.png")} data-gallery="proof-2">
                  <Image src={imgDocDbdRegistered} alt={s("portfolio.items.dbd", "DBD Registered trustmark")} data-i18n-alt="portfolio.items.dbd" sizes="160px" />
                </a>
                {" "}
                <span className="proof-view">
                  <i className="bi bi-zoom-in"></i>
                  {" "}
                  <span data-i18n="credentials.view_doc">{tx("credentials.view_doc", "View document")}</span>
                </span>
              </div>
              <span className="proof-kicker">
                <img src="/assets/img/client/DBD.png" alt="" loading="lazy" />
                {" "}
                <span data-i18n="credentials.biz.issuer">{tx("credentials.biz.issuer", "Department of Business Development")}</span>
              </span>
              <h3 data-i18n="credentials.biz.title">{tx("credentials.biz.title", "A registered, verifiable company")}</h3>
              <ul className="proof-list">
                <li>
                  <span data-i18n="credentials.biz.reg">{tx("credentials.biz.reg", "Juristic person registration no.")}</span>
                  {" "}
                  <code>{"0655569001411"}</code>
                </li>
                <li data-i18n="credentials.biz.founded">{tx("credentials.biz.founded", "Company incorporated 6 May 2026, registered capital 1,000,000 baht")}</li>
                <li>
                  <span data-i18n="credentials.biz.trustmark">{tx("credentials.biz.trustmark", "DBD Registered e-commerce trustmark")}</span>
                  {" "}
                  <a className="proof-verify" href="https://dbdregistered.dbd.go.th/api/public/shopinfo?param=6F643C2B561EB1F700BA0F9EA370D5664DBDD6BCBF5BB8D5A8718499F48C33BD" target="_blank" rel="noopener">
                    <span data-i18n="credentials.verify">{tx("credentials.verify", "Verify")}</span>
                    {" "}
                    <i className="bi bi-box-arrow-up-right"></i>
                  </a>
                </li>
              </ul>
            </article>
          </div>
          <div className="col-lg-4" data-aos="fade-up" data-aos-delay="200">
            <article className="proof-card">
              <div className="proof-docs proof-docs-wide">
                <a className="glightbox proof-doc" href={h("/assets/img/portfolio/certificates/certificate-2.png")} data-gallery="proof-3">
                  <Image src={imgDocGemini} alt={s("portfolio.items.gemini", "Gemini Certified Educator, Google for Education")} data-i18n-alt="portfolio.items.gemini" sizes="160px" />
                </a>
                {" "}
                <a className="glightbox proof-doc" href={h("/assets/img/portfolio/certificates/certificate-1.png")} data-gallery="proof-3">
                  <Image src={imgDocNvidia} alt={s("portfolio.items.nvidia", "NVIDIA Academy: AI for All certificate")} data-i18n-alt="portfolio.items.nvidia" sizes="160px" />
                </a>
                {" "}
                <span className="proof-view">
                  <i className="bi bi-zoom-in"></i>
                  {" "}
                  <span data-i18n="credentials.view_doc">{tx("credentials.view_doc", "View document")}</span>
                </span>
              </div>
              <span className="proof-kicker">
                <i className="bi bi-mortarboard"></i>
                {" "}
                <span data-i18n="credentials.team.issuer">{tx("credentials.team.issuer", "Team certifications")}</span>
              </span>
              <h3 data-i18n="credentials.team.title">{tx("credentials.team.title", "Certified in AI, data and innovation")}</h3>
              <ul className="proof-list">
                <li><strong>Gemini Certified Educator</strong>{" · Google for Education"}</li>
                <li>
                  <strong>AI for All: From Basics to GenAI Practice</strong>
                  {" · NVIDIA Academy "}
                  <span data-i18n="credentials.team.completion">{tx("credentials.team.completion", "(certificate of completion)")}</span>
                </li>
                <li>
                  <strong>Innovation Service Provider (ISP)</strong>
                  {" "}
                  <code>{"ISP6910-0053"}</code>
                  {" · "}
                  <span data-i18n="credentials.team.nia">{tx("credentials.team.nia", "National Innovation Agency (NIA), Data Science and Prediction")}</span>
                  {" "}
                  <a className="proof-verify" href="https://www.facebook.com/share/p/1RnqBuioZf/" target="_blank" rel="noopener">
                    <span data-i18n="credentials.team.nia_post">{tx("credentials.team.nia_post", "See the post")}</span>
                    {" "}
                    <i className="bi bi-box-arrow-up-right"></i>
                  </a>
                </li>
              </ul>
            </article>
          </div>
        </div>
        <div className="credentials-foot" data-aos="fade-up">
          <a href={h("/trust")} className="btn-kc">
            <span data-i18n="credentials.trust_cta">{tx("credentials.trust_cta", "How we look after your work and data")}</span>
            {" "}
            <i className="bi bi-arrow-right"></i>
          </a>
        </div>
      </div>
    </section>
  );
}
