'use client';
// Home page: #portfolio section.
import { useEffect, useRef, useState } from 'react';
import { aosInit } from '../../../_site/SiteMotion';
import { onLoad } from '../../../_site/dom';
import { isotope } from '../../../_site/vendor';
import { useI18n } from '../../../_site/i18n';
import Image from 'next/image';
import imgPanich from '../../../../assets/img/portfolio/certificates/panich.png';
import imgCertificateOfCompanyRegistration from '../../../../assets/img/portfolio/certificates/Certificate of Company Registration.png';
import imgFufuCopyright from '../../../../assets/img/portfolio/certificates/fufu_copyright.png';
import imgDbdCertificates from '../../../../assets/img/portfolio/certificates/DBD_certificates.png';
import imgProductFUFU from '../../../../assets/img/portfolio/Product/product-FUFU.jpg';
import imgLicenseScan from '../../../../assets/img/portfolio/certificates/License_scan.jpg';
import imgCopyright001745Chatbot from '../../../../assets/img/portfolio/certificates/copyright-001745-chatbot.jpg';
import imgCopyright001746PartnerPortal from '../../../../assets/img/portfolio/certificates/copyright-001746-partner-portal.jpg';
import imgIpmartShowbiz2026 from '../../../../assets/img/portfolio/certificates/ipmart-showbiz-2026.jpg';
import imgProductKittEDGE from '../../../../assets/img/portfolio/Product/product-Kitt-EDGE.jpg';
import imgProductYANILJEL from '../../../../assets/img/portfolio/Product/product-YANIL_JEL.jpg';
import imgProductTDPetClinic from '../../../../assets/img/portfolio/Product/product-TD_Pet_clinic.jpg';
import imgCertificate1 from '../../../../assets/img/portfolio/certificates/certificate-1.png';
import imgCertificate2 from '../../../../assets/img/portfolio/certificates/certificate-2.png';
import imgCertificateFUFUTedFund2026 from '../../../../assets/img/portfolio/certificates/Certificate_FUFU_Ted_Fund_2026.jpg';
import imgNiaIso56001Natchanon from '../../../../assets/img/portfolio/certificates/nia-iso56001-natchanon.jpg';
import imgNiaIso56001Pimsiree from '../../../../assets/img/portfolio/certificates/nia-iso56001-pimsiree.jpg';

export default function Portfolio() {
  const { tx, s } = useI18n();
  const grid = useRef<HTMLDivElement>(null);
  const loadMore = useRef(() => { });
  const [more, setMore] = useState(true);
  useEffect(() => {
    const box = grid.current;
    if (!box) return;
    const layout = box.getAttribute('data-layout') ?? 'masonry';
    const filter = box.getAttribute('data-default-filter') ?? '*';
    const sort = box.getAttribute('data-sort') ?? 'original-order';
    // items marked .portfolio-hidden stay collapsed until "Load more" is clicked
    const withHidden = (f: string | null) => (box.querySelector('.isotope-item.portfolio-hidden') ? f + ':not(.portfolio-hidden)' : f);
    const filtersEl = box.querySelector<HTMLElement>('.isotope-filters');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let iso: IsotopeGrid | null = null, seen: IntersectionObserver | null = null, alive = true;
    const offs: (() => void)[] = [];
    const on = (el: EventTarget, ev: string, fn: EventListener) => { el.addEventListener(ev, fn); offs.push(() => el.removeEventListener(ev, fn)); };
    // slide the marker under the active filter
    const moveMarker = () => {
      const active = filtersEl && filtersEl.querySelector<HTMLElement>('.filter-active');
      if (!filtersEl || !active) return;
      filtersEl.style.setProperty('--x', active.offsetLeft + 'px');
      filtersEl.style.setProperty('--w', active.offsetWidth + 'px');
    };
    // how many items each filter shows (hidden "Load more" items included)
    const countFilters = () => {
      if (!filtersEl) return;
      filtersEl.querySelectorAll('li').forEach((li) => {
        const f = li.getAttribute('data-filter');
        const c = li.querySelector('.pf-count');
        if (c) c.textContent = String(box.querySelectorAll('.isotope-item' + (f === '*' ? '' : f)).length);
      });
      moveMarker();
    };
    // cards wipe in as they scroll into view
    if (!reduce && 'IntersectionObserver' in window) {
      box.classList.add('pf-js');
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('pf-in'); io.unobserve(e.target); } });
      }, { threshold: 0.15 });
      seen = io;
      box.querySelectorAll('.isotope-item').forEach((item) => io.observe(item));
    }
    // the grid library loads with the page, then lays out once the photos are in
    const container = box.querySelector('.isotope-container');
    const off = container ? onLoad(() => {
      void isotope(container, {
        itemSelector: '.isotope-item',
        layoutMode: layout,
        filter: withHidden(filter),
        sortBy: sort,
        stagger: reduce ? 0 : 40,
        transitionDuration: reduce ? 0 : '0.55s',
        hiddenStyle: { opacity: 0, transform: 'scale(0.9) translateY(14px)' },
        visibleStyle: { opacity: 1, transform: 'scale(1)' }
      }).then((grid) => {
        if (!alive) return;
        iso = grid;
        countFilters();
      });
    }) : () => { };
    countFilters();
    const pick = (li: Element) => {
      const current = box.querySelector('.isotope-filters .filter-active');
      if (current) current.classList.remove('filter-active');
      li.classList.add('filter-active');
      moveMarker();
      if (iso) iso.arrange({ filter: withHidden(li.getAttribute('data-filter')) });
      // cards brought in by a filter are already on screen: show them
      box.querySelectorAll('.isotope-item').forEach((item) => item.classList.add('pf-in'));
      aosInit();
    };
    box.querySelectorAll('.isotope-filters li').forEach((li) => {
      on(li, 'click', () => pick(li));
      on(li, 'keydown', (ev) => { const e = ev as KeyboardEvent; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(li); } });
    });
    on(window, 'resize', moveMarker);
    on(document, 'kc:langchange', () => requestAnimationFrame(() => { moveMarker(); if (iso) iso.layout(); }));
    const hiddenCount = box.querySelectorAll('.isotope-item.portfolio-hidden').length;
    const moreN = box.parentElement?.querySelector('.pf-more-n');
    if (moreN && hiddenCount) moreN.textContent = '+' + hiddenCount;
    loadMore.current = () => {
      box.querySelectorAll('.isotope-item.portfolio-hidden').forEach((item) => item.classList.remove('portfolio-hidden'));
      const activeFilter = box.querySelector('.isotope-filters .filter-active');
      if (iso) iso.arrange({ filter: activeFilter ? activeFilter.getAttribute('data-filter') : '*' });
      setMore(false);
    };
    return () => { alive = false; offs.forEach((f) => f()); if (seen) seen.disconnect(); off(); };
  }, []);
  return (
    <section id="portfolio" className="portfolio section light-background">
      <div className="container section-title" data-aos="fade-up">
        <h2 data-i18n="portfolio.heading">{tx("portfolio.heading", "Portfolio")}</h2>
        <p data-i18n="portfolio.subheading">{tx("portfolio.subheading", "CHECK OUR PORTFOLIO")}</p>
      </div>
      <div className="container">
        <div className="isotope-layout" data-default-filter="*" data-layout="masonry" data-sort="original-order" ref={grid}>
          <ul className="portfolio-filters isotope-filters" data-aos="fade-up" data-aos-delay="100">
            <li data-filter="*" className="filter-active" tabIndex={0} role="button">
              <span data-i18n="portfolio.filters.all">{tx("portfolio.filters.all", "All")}</span>
              <small className="pf-count"></small>
            </li>
            <li data-filter=".filter-product" tabIndex={0} role="button">
              <span data-i18n="portfolio.filters.product">{tx("portfolio.filters.product", "Product")}</span>
              <small className="pf-count"></small>
            </li>
            <li data-filter=".filter-certificates" tabIndex={0} role="button">
              <span data-i18n="portfolio.filters.certificates">{tx("portfolio.filters.certificates", "Certificates")}</span>
              <small className="pf-count"></small>
            </li>
          </ul>
          <div className="row gy-4 isotope-container" data-aos="fade-up" data-aos-delay="200">
            <div className="col-lg-4 col-md-6 portfolio-item isotope-item filter-certificates">
              <article className="portfolio-content pf-card" style={{ "--i": "0" }}>
                <a href="/assets/img/portfolio/certificates/panich.png" data-gallery="portfolio-gallery-certificates" className="glightbox pf-media">
                  {" "}
                  <Image src={imgPanich} className="img-fluid" alt={s("portfolio.items.commerce", "Commercial registration certificate")} data-i18n-alt="portfolio.items.commerce" sizes="(max-width: 767px) 100vw, (max-width: 991px) 50vw, 420px" />
                  {" "}
                  <span className="pf-corners" aria-hidden="true">
                    <i></i>
                    <i></i>
                    <i></i>
                    <i></i>
                  </span>
                  {" "}
                  <span className="pf-zoom" aria-hidden="true"><i className="bi bi-arrows-angle-expand"></i></span>
                  {" "}
                </a>
                <div className="pf-info">
                  <span className="pf-tag">
                    <i className="bi bi-patch-check" aria-hidden="true"></i>
                    <span data-i18n="portfolio.filters.certificates">{tx("portfolio.filters.certificates", "Certificate")}</span>
                  </span>
                  <h3 data-i18n="portfolio.items.commerce">{tx("portfolio.items.commerce", "Commercial registration certificate")}</h3>
                </div>
              </article>
            </div>
            <div className="col-lg-4 col-md-6 portfolio-item isotope-item filter-certificates">
              <article className="portfolio-content pf-card" style={{ "--i": "1" }}>
                <a href="/assets/img/portfolio/certificates/Certificate of Company Registration.png" data-gallery="portfolio-gallery-certificates" className="glightbox pf-media">
                  {" "}
                  <Image src={imgCertificateOfCompanyRegistration} className="img-fluid" alt={s("portfolio.items.company_reg", "Certificate of company registration")} data-i18n-alt="portfolio.items.company_reg" sizes="(max-width: 767px) 100vw, (max-width: 991px) 50vw, 420px" />
                  {" "}
                  <span className="pf-corners" aria-hidden="true">
                    <i></i>
                    <i></i>
                    <i></i>
                    <i></i>
                  </span>
                  {" "}
                  <span className="pf-zoom" aria-hidden="true"><i className="bi bi-arrows-angle-expand"></i></span>
                  {" "}
                </a>
                <div className="pf-info">
                  <span className="pf-tag">
                    <i className="bi bi-patch-check" aria-hidden="true"></i>
                    <span data-i18n="portfolio.filters.certificates">{tx("portfolio.filters.certificates", "Certificate")}</span>
                  </span>
                  <h3 data-i18n="portfolio.items.company_reg">{tx("portfolio.items.company_reg", "Certificate of company registration")}</h3>
                </div>
              </article>
            </div>
            <div className="col-lg-4 col-md-6 portfolio-item isotope-item filter-certificates">
              <article className="portfolio-content pf-card" style={{ "--i": "2" }}>
                <a href="/assets/img/portfolio/certificates/fufu_copyright.png" data-gallery="portfolio-gallery-certificates" className="glightbox pf-media">
                  {" "}
                  <Image src={imgFufuCopyright} className="img-fluid" alt={s("portfolio.items.copyright_fufu", "FUFU Pet Care software copyright")} data-i18n-alt="portfolio.items.copyright_fufu" sizes="(max-width: 767px) 100vw, (max-width: 991px) 50vw, 420px" />
                  {" "}
                  <span className="pf-corners" aria-hidden="true">
                    <i></i>
                    <i></i>
                    <i></i>
                    <i></i>
                  </span>
                  {" "}
                  <span className="pf-zoom" aria-hidden="true"><i className="bi bi-arrows-angle-expand"></i></span>
                  {" "}
                </a>
                <div className="pf-info">
                  <span className="pf-tag">
                    <i className="bi bi-patch-check" aria-hidden="true"></i>
                    <span data-i18n="portfolio.filters.certificates">{tx("portfolio.filters.certificates", "Certificate")}</span>
                  </span>
                  <h3 data-i18n="portfolio.items.copyright_fufu">{tx("portfolio.items.copyright_fufu", "FUFU Pet Care software copyright")}</h3>
                </div>
              </article>
            </div>
            <div className="col-lg-4 col-md-6 portfolio-item isotope-item filter-certificates">
              <article className="portfolio-content pf-card" style={{ "--i": "0" }}>
                <a href="/assets/img/portfolio/certificates/DBD_certificates.png" data-gallery="portfolio-gallery-certificates" className="glightbox pf-media">
                  {" "}
                  <Image src={imgDbdCertificates} className="img-fluid" alt={s("portfolio.items.dbd", "DBD Registered trustmark")} data-i18n-alt="portfolio.items.dbd" sizes="(max-width: 767px) 100vw, (max-width: 991px) 50vw, 420px" />
                  {" "}
                  <span className="pf-corners" aria-hidden="true">
                    <i></i>
                    <i></i>
                    <i></i>
                    <i></i>
                  </span>
                  {" "}
                  <span className="pf-zoom" aria-hidden="true"><i className="bi bi-arrows-angle-expand"></i></span>
                  {" "}
                </a>
                <div className="pf-info">
                  <span className="pf-tag">
                    <i className="bi bi-patch-check" aria-hidden="true"></i>
                    <span data-i18n="portfolio.filters.certificates">{tx("portfolio.filters.certificates", "Certificate")}</span>
                  </span>
                  <h3 data-i18n="portfolio.items.dbd">{tx("portfolio.items.dbd", "DBD Registered trustmark")}</h3>
                </div>
              </article>
            </div>
            <div className="col-lg-4 col-md-6 portfolio-item isotope-item filter-product">
              <article className="portfolio-content pf-card" style={{ "--i": "1" }}>
                <a href="/assets/img/portfolio/Product/product-FUFU.jpg" data-gallery="portfolio-gallery-product" className="glightbox pf-media">
                  {" "}
                  <Image src={imgProductFUFU} className="img-fluid" alt={s("portfolio.items.fufu", "FUFU Pet Care app")} data-i18n-alt="portfolio.items.fufu" sizes="(max-width: 767px) 100vw, (max-width: 991px) 50vw, 420px" />
                  {" "}
                  <span className="pf-corners" aria-hidden="true">
                    <i></i>
                    <i></i>
                    <i></i>
                    <i></i>
                  </span>
                  {" "}
                  <span className="pf-zoom" aria-hidden="true"><i className="bi bi-arrows-angle-expand"></i></span>
                  {" "}
                </a>
                <div className="pf-info">
                  <span className="pf-tag">
                    <i className="bi bi-box-seam" aria-hidden="true"></i>
                    <span data-i18n="portfolio.filters.product">{tx("portfolio.filters.product", "Product")}</span>
                  </span>
                  <h3 data-i18n="portfolio.items.fufu">{tx("portfolio.items.fufu", "FUFU Pet Care app")}</h3>
                </div>
              </article>
            </div>
            <div className="col-lg-4 col-md-6 portfolio-item isotope-item filter-certificates">
              <article className="portfolio-content pf-card" style={{ "--i": "2" }}>
                <a href="/assets/img/portfolio/certificates/License_scan.jpg" data-gallery="portfolio-gallery-certificates" className="glightbox pf-media">
                  {" "}
                  <Image src={imgLicenseScan} className="img-fluid" alt={s("portfolio.items.copyright_ai", "Copyright: AI model for pet skin disease screening")} data-i18n-alt="portfolio.items.copyright_ai" sizes="(max-width: 767px) 100vw, (max-width: 991px) 50vw, 420px" />
                  {" "}
                  <span className="pf-corners" aria-hidden="true">
                    <i></i>
                    <i></i>
                    <i></i>
                    <i></i>
                  </span>
                  {" "}
                  <span className="pf-zoom" aria-hidden="true"><i className="bi bi-arrows-angle-expand"></i></span>
                  {" "}
                </a>
                <div className="pf-info">
                  <span className="pf-tag">
                    <i className="bi bi-patch-check" aria-hidden="true"></i>
                    <span data-i18n="portfolio.filters.certificates">{tx("portfolio.filters.certificates", "Certificate")}</span>
                  </span>
                  <h3 data-i18n="portfolio.items.copyright_ai">{tx("portfolio.items.copyright_ai", "Copyright: AI model for pet skin disease screening")}</h3>
                </div>
              </article>
            </div>
            <div className="col-lg-4 col-md-6 portfolio-item isotope-item filter-certificates">
              <article className="portfolio-content pf-card" style={{ "--i": "0" }}>
                <a href="/assets/img/portfolio/certificates/copyright-001745-chatbot.jpg" data-gallery="portfolio-gallery-certificates" className="glightbox pf-media">
                  {" "}
                  <Image src={imgCopyright001745Chatbot} className="img-fluid" alt={s("portfolio.items.copyright_chatbot", "Copyright: Smart AI Veterinary Assistant Chatbot")} data-i18n-alt="portfolio.items.copyright_chatbot" sizes="(max-width: 767px) 100vw, (max-width: 991px) 50vw, 420px" />
                  {" "}
                  <span className="pf-corners" aria-hidden="true">
                    <i></i>
                    <i></i>
                    <i></i>
                    <i></i>
                  </span>
                  {" "}
                  <span className="pf-zoom" aria-hidden="true"><i className="bi bi-arrows-angle-expand"></i></span>
                  {" "}
                </a>
                <div className="pf-info">
                  <span className="pf-tag">
                    <i className="bi bi-patch-check" aria-hidden="true"></i>
                    <span data-i18n="portfolio.filters.certificates">{tx("portfolio.filters.certificates", "Certificate")}</span>
                  </span>
                  <h3 data-i18n="portfolio.items.copyright_chatbot">{tx("portfolio.items.copyright_chatbot", "Copyright: Smart AI Veterinary Assistant Chatbot")}</h3>
                </div>
              </article>
            </div>
            <div className="col-lg-4 col-md-6 portfolio-item isotope-item filter-certificates">
              <article className="portfolio-content pf-card" style={{ "--i": "1" }}>
                <a href="/assets/img/portfolio/certificates/copyright-001746-partner-portal.jpg" data-gallery="portfolio-gallery-certificates" className="glightbox pf-media">
                  {" "}
                  <Image src={imgCopyright001746PartnerPortal} className="img-fluid" alt={s("portfolio.items.copyright_partner", "Copyright: FUFU Partner Portal: Pet Business Management System")} data-i18n-alt="portfolio.items.copyright_partner" sizes="(max-width: 767px) 100vw, (max-width: 991px) 50vw, 420px" />
                  {" "}
                  <span className="pf-corners" aria-hidden="true">
                    <i></i>
                    <i></i>
                    <i></i>
                    <i></i>
                  </span>
                  {" "}
                  <span className="pf-zoom" aria-hidden="true"><i className="bi bi-arrows-angle-expand"></i></span>
                  {" "}
                </a>
                <div className="pf-info">
                  <span className="pf-tag">
                    <i className="bi bi-patch-check" aria-hidden="true"></i>
                    <span data-i18n="portfolio.filters.certificates">{tx("portfolio.filters.certificates", "Certificate")}</span>
                  </span>
                  <h3 data-i18n="portfolio.items.copyright_partner">{tx("portfolio.items.copyright_partner", "Copyright: FUFU Partner Portal: Pet Business Management System")}</h3>
                </div>
              </article>
            </div>
            <div className="col-lg-4 col-md-6 portfolio-item isotope-item filter-certificates">
              <article className="portfolio-content pf-card" style={{ "--i": "2" }}>
                <a href="/assets/img/portfolio/certificates/ipmart-showbiz-2026.jpg" data-gallery="portfolio-gallery-certificates" className="glightbox pf-media">
                  {" "}
                  <Image src={imgIpmartShowbiz2026} className="img-fluid" alt={s("portfolio.items.ipmart", "IP MART SHOWBIZ 2026: Pitching ideas For IP SHOWBIZ 2025")} data-i18n-alt="portfolio.items.ipmart" sizes="(max-width: 767px) 100vw, (max-width: 991px) 50vw, 420px" />
                  {" "}
                  <span className="pf-corners" aria-hidden="true">
                    <i></i>
                    <i></i>
                    <i></i>
                    <i></i>
                  </span>
                  {" "}
                  <span className="pf-zoom" aria-hidden="true"><i className="bi bi-arrows-angle-expand"></i></span>
                  {" "}
                </a>
                <div className="pf-info">
                  <span className="pf-tag">
                    <i className="bi bi-patch-check" aria-hidden="true"></i>
                    <span data-i18n="portfolio.filters.certificates">{tx("portfolio.filters.certificates", "Certificate")}</span>
                  </span>
                  <h3 data-i18n="portfolio.items.ipmart">{tx("portfolio.items.ipmart", "IP MART SHOWBIZ 2026: Pitching ideas For IP SHOWBIZ 2025")}</h3>
                </div>
              </article>
            </div>
            <div className="col-lg-4 col-md-6 portfolio-item isotope-item filter-product">
              <article className="portfolio-content pf-card" style={{ "--i": "0" }}>
                <a href="/assets/img/portfolio/Product/product-Kitt-EDGE.jpg" data-gallery="portfolio-gallery-product" className="glightbox pf-media">
                  {" "}
                  <Image src={imgProductKittEDGE} className="img-fluid" alt={s("portfolio.items.kitt_edge", "Kitt-EDGE")} data-i18n-alt="portfolio.items.kitt_edge" sizes="(max-width: 767px) 100vw, (max-width: 991px) 50vw, 420px" />
                  {" "}
                  <span className="pf-corners" aria-hidden="true">
                    <i></i>
                    <i></i>
                    <i></i>
                    <i></i>
                  </span>
                  {" "}
                  <span className="pf-zoom" aria-hidden="true"><i className="bi bi-arrows-angle-expand"></i></span>
                  {" "}
                </a>
                <div className="pf-info">
                  <span className="pf-tag">
                    <i className="bi bi-box-seam" aria-hidden="true"></i>
                    <span data-i18n="portfolio.filters.product">{tx("portfolio.filters.product", "Product")}</span>
                  </span>
                  <h3 data-i18n="portfolio.items.kitt_edge">{tx("portfolio.items.kitt_edge", "Kitt-EDGE")}</h3>
                </div>
              </article>
            </div>
            <div className="col-lg-4 col-md-6 portfolio-item isotope-item portfolio-hidden filter-product">
              <article className="portfolio-content pf-card" style={{ "--i": "1" }}>
                <a href="/assets/img/portfolio/Product/product-YANIL_JEL.jpg" data-gallery="portfolio-gallery-product" className="glightbox pf-media">
                  {" "}
                  <Image src={imgProductYANILJEL} className="img-fluid" alt={s("portfolio.items.yanil_jel", "YANIL JEL")} data-i18n-alt="portfolio.items.yanil_jel" sizes="(max-width: 767px) 100vw, (max-width: 991px) 50vw, 420px" />
                  {" "}
                  <span className="pf-corners" aria-hidden="true">
                    <i></i>
                    <i></i>
                    <i></i>
                    <i></i>
                  </span>
                  {" "}
                  <span className="pf-zoom" aria-hidden="true"><i className="bi bi-arrows-angle-expand"></i></span>
                  {" "}
                </a>
                <div className="pf-info">
                  <span className="pf-tag">
                    <i className="bi bi-box-seam" aria-hidden="true"></i>
                    <span data-i18n="portfolio.filters.product">{tx("portfolio.filters.product", "Product")}</span>
                  </span>
                  <h3 data-i18n="portfolio.items.yanil_jel">{tx("portfolio.items.yanil_jel", "YANIL JEL")}</h3>
                </div>
              </article>
            </div>
            <div className="col-lg-4 col-md-6 portfolio-item isotope-item portfolio-hidden filter-product">
              <article className="portfolio-content pf-card" style={{ "--i": "2" }}>
                <a href="/assets/img/portfolio/Product/product-TD_Pet_clinic.jpg" data-gallery="portfolio-gallery-product" className="glightbox pf-media">
                  {" "}
                  <Image src={imgProductTDPetClinic} className="img-fluid" alt={s("portfolio.items.td_pet", "TD Pet Clinic website")} data-i18n-alt="portfolio.items.td_pet" sizes="(max-width: 767px) 100vw, (max-width: 991px) 50vw, 420px" />
                  {" "}
                  <span className="pf-corners" aria-hidden="true">
                    <i></i>
                    <i></i>
                    <i></i>
                    <i></i>
                  </span>
                  {" "}
                  <span className="pf-zoom" aria-hidden="true"><i className="bi bi-arrows-angle-expand"></i></span>
                  {" "}
                </a>
                <div className="pf-info">
                  <span className="pf-tag">
                    <i className="bi bi-box-seam" aria-hidden="true"></i>
                    <span data-i18n="portfolio.filters.product">{tx("portfolio.filters.product", "Product")}</span>
                  </span>
                  <h3 data-i18n="portfolio.items.td_pet">{tx("portfolio.items.td_pet", "TD Pet Clinic website")}</h3>
                </div>
              </article>
            </div>
            <div className="col-lg-4 col-md-6 portfolio-item isotope-item filter-certificates">
              <article className="portfolio-content pf-card" style={{ "--i": "0" }}>
                <a href="/assets/img/portfolio/certificates/certificate-1.png" data-gallery="portfolio-gallery-certificates" className="glightbox pf-media">
                  {" "}
                  <Image src={imgCertificate1} className="img-fluid" alt={s("portfolio.items.nvidia", "NVIDIA Academy: AI for All, from Basics to GenAI Practice")} data-i18n-alt="portfolio.items.nvidia" sizes="(max-width: 767px) 100vw, (max-width: 991px) 50vw, 420px" />
                  {" "}
                  <span className="pf-corners" aria-hidden="true">
                    <i></i>
                    <i></i>
                    <i></i>
                    <i></i>
                  </span>
                  {" "}
                  <span className="pf-zoom" aria-hidden="true"><i className="bi bi-arrows-angle-expand"></i></span>
                  {" "}
                </a>
                <div className="pf-info">
                  <span className="pf-tag">
                    <i className="bi bi-patch-check" aria-hidden="true"></i>
                    <span data-i18n="portfolio.filters.certificates">{tx("portfolio.filters.certificates", "Certificate")}</span>
                  </span>
                  <h3 data-i18n="portfolio.items.nvidia">{tx("portfolio.items.nvidia", "NVIDIA Academy: AI for All, from Basics to GenAI Practice")}</h3>
                </div>
              </article>
            </div>
            <div className="col-lg-4 col-md-6 portfolio-item isotope-item filter-certificates">
              <article className="portfolio-content pf-card" style={{ "--i": "1" }}>
                <a href="/assets/img/portfolio/certificates/certificate-2.png" data-gallery="portfolio-gallery-certificates" className="glightbox pf-media">
                  {" "}
                  <Image src={imgCertificate2} className="img-fluid" alt={s("portfolio.items.gemini", "Gemini Certified Educator, Google for Education")} data-i18n-alt="portfolio.items.gemini" sizes="(max-width: 767px) 100vw, (max-width: 991px) 50vw, 420px" />
                  {" "}
                  <span className="pf-corners" aria-hidden="true">
                    <i></i>
                    <i></i>
                    <i></i>
                    <i></i>
                  </span>
                  {" "}
                  <span className="pf-zoom" aria-hidden="true"><i className="bi bi-arrows-angle-expand"></i></span>
                  {" "}
                </a>
                <div className="pf-info">
                  <span className="pf-tag">
                    <i className="bi bi-patch-check" aria-hidden="true"></i>
                    <span data-i18n="portfolio.filters.certificates">{tx("portfolio.filters.certificates", "Certificate")}</span>
                  </span>
                  <h3 data-i18n="portfolio.items.gemini">{tx("portfolio.items.gemini", "Gemini Certified Educator, Google for Education")}</h3>
                </div>
              </article>
            </div>
            <div className="col-lg-4 col-md-6 portfolio-item isotope-item portfolio-hidden filter-certificates">
              <article className="portfolio-content pf-card" style={{ "--i": "2" }}>
                <a href="/assets/img/portfolio/certificates/Certificate_FUFU_Ted_Fund_2026.jpg" data-gallery="portfolio-gallery-certificates" className="glightbox pf-media">
                  {" "}
                  <Image src={imgCertificateFUFUTedFund2026} className="img-fluid" alt={s("portfolio.items.ted", "TED Youth Startup Ignite Forum 2026 certificate")} data-i18n-alt="portfolio.items.ted" sizes="(max-width: 767px) 100vw, (max-width: 991px) 50vw, 420px" />
                  {" "}
                  <span className="pf-corners" aria-hidden="true">
                    <i></i>
                    <i></i>
                    <i></i>
                    <i></i>
                  </span>
                  {" "}
                  <span className="pf-zoom" aria-hidden="true"><i className="bi bi-arrows-angle-expand"></i></span>
                  {" "}
                </a>
                <div className="pf-info">
                  <span className="pf-tag">
                    <i className="bi bi-patch-check" aria-hidden="true"></i>
                    <span data-i18n="portfolio.filters.certificates">{tx("portfolio.filters.certificates", "Certificate")}</span>
                  </span>
                  <h3 data-i18n="portfolio.items.ted">{tx("portfolio.items.ted", "TED Youth Startup Ignite Forum 2026 certificate")}</h3>
                </div>
              </article>
            </div>
            <div className="col-lg-4 col-md-6 portfolio-item isotope-item portfolio-hidden filter-certificates">
              <article className="portfolio-content pf-card" style={{ "--i": "0" }}>
                <a href="/assets/img/portfolio/certificates/nia-iso56001-natchanon.jpg" data-gallery="portfolio-gallery-certificates" className="glightbox pf-media">
                  {" "}
                  <Image src={imgNiaIso56001Natchanon} className="img-fluid" alt={s("portfolio.items.iso_natchanon", "ISO 56001:2024 Innovation Capability Building Program: Natchanon Jaruteekampron")} data-i18n-alt="portfolio.items.iso_natchanon" sizes="(max-width: 767px) 100vw, (max-width: 991px) 50vw, 420px" />
                  {" "}
                  <span className="pf-corners" aria-hidden="true">
                    <i></i>
                    <i></i>
                    <i></i>
                    <i></i>
                  </span>
                  {" "}
                  <span className="pf-zoom" aria-hidden="true"><i className="bi bi-arrows-angle-expand"></i></span>
                  {" "}
                </a>
                <div className="pf-info">
                  <span className="pf-tag">
                    <i className="bi bi-patch-check" aria-hidden="true"></i>
                    <span data-i18n="portfolio.filters.certificates">{tx("portfolio.filters.certificates", "Certificate")}</span>
                  </span>
                  <h3 data-i18n="portfolio.items.iso_natchanon">{tx("portfolio.items.iso_natchanon", "ISO 56001:2024 Innovation Capability Building Program: Natchanon Jaruteekampron")}</h3>
                </div>
              </article>
            </div>
            <div className="col-lg-4 col-md-6 portfolio-item isotope-item portfolio-hidden filter-certificates">
              <article className="portfolio-content pf-card" style={{ "--i": "1" }}>
                <a href="/assets/img/portfolio/certificates/nia-iso56001-pimsiree.jpg" data-gallery="portfolio-gallery-certificates" className="glightbox pf-media">
                  {" "}
                  <Image src={imgNiaIso56001Pimsiree} className="img-fluid" alt={s("portfolio.items.iso_pimsiree", "ISO 56001:2024 Innovation Capability Building Program: Pimsiree Anurakchanachai")} data-i18n-alt="portfolio.items.iso_pimsiree" sizes="(max-width: 767px) 100vw, (max-width: 991px) 50vw, 420px" />
                  {" "}
                  <span className="pf-corners" aria-hidden="true">
                    <i></i>
                    <i></i>
                    <i></i>
                    <i></i>
                  </span>
                  {" "}
                  <span className="pf-zoom" aria-hidden="true"><i className="bi bi-arrows-angle-expand"></i></span>
                  {" "}
                </a>
                <div className="pf-info">
                  <span className="pf-tag">
                    <i className="bi bi-patch-check" aria-hidden="true"></i>
                    <span data-i18n="portfolio.filters.certificates">{tx("portfolio.filters.certificates", "Certificate")}</span>
                  </span>
                  <h3 data-i18n="portfolio.items.iso_pimsiree">{tx("portfolio.items.iso_pimsiree", "ISO 56001:2024 Innovation Capability Building Program: Pimsiree Anurakchanachai")}</h3>
                </div>
              </article>
            </div>
          </div>
          {more ? (
            <div className="text-center mt-5">
              <button type="button" className="portfolio-load-more" onClick={() => loadMore.current()}>
                <span data-i18n="portfolio.load_more">{tx("portfolio.load_more", "Load More")}</span>
                <small className="pf-more-n"></small>
                <i className="bi bi-arrow-down" aria-hidden="true"></i>
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
