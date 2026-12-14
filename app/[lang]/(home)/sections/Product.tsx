'use client';
// Home page: #product section.
import { useEffect, useRef, useState } from 'react';
import { reduceMotion } from '../../../_site/dom';
import { useI18n } from '../../../_site/i18n';
import Image from 'next/image';
import imgFufuLogo from '../../../../assets/img/fufu/fufu-logo.png';
import imgFufuAppScan from '../../../../assets/img/fufu/fufu-app-scan.png';
import imgFufuAppHome from '../../../../assets/img/fufu/fufu-app-home.png';
import imgFufuAppChat from '../../../../assets/img/fufu/fufu-app-chat.png';

// the accuracy figure counts up once the card is in view, landing with the ring in CSS
function Count({ to }: { to: number }) {
  const [n, setN] = useState(String(to));
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (reduceMotion() || !('MutationObserver' in window)) return;
    const card = ref.current && ref.current.closest('.product-card');
    if (!card) return;
    setN('0');
    let raf = 0;
    const mo = new MutationObserver(() => {
      if (!card.classList.contains('in-view')) return;
      mo.disconnect();
      let start: number | null = null;
      const tick = (t: number) => {
        if (start === null) start = t;
        // same 1.6s ease-out (after a 0.3s wait) as the ring in CSS, so number and ring land together
        const k = Math.min(Math.max((t - start - 300) / 1600, 0), 1);
        setN(String(Math.round(to * (1 - Math.pow(1 - k, 3)))));
        if (k < 1) raf = requestAnimationFrame(tick);
        else { const box = ref.current && ref.current.closest('.product-proof'); if (box) box.classList.add('counted'); }
      };
      raf = requestAnimationFrame(tick);
    });
    mo.observe(card, { attributes: true, attributeFilter: ['class'] });
    return () => { mo.disconnect(); cancelAnimationFrame(raf); };
  }, [to]);
  return <span className="product-count" data-to={String(to)} ref={ref}>{n}</span>;
}

export default function Product() {
  const { tx, s } = useI18n();
  return (
    <section id="product" className="product section light-background">
      <div className="container section-title" data-aos="fade-up">
        <h2 data-i18n="products.heading">{tx("products.heading", "Our Products")}</h2>
        <p data-i18n="products.subheading">{tx("products.subheading", "Built and run by our own team")}</p>
      </div>
      <div className="container">
        <article className="product-card" data-aos="fade-up">
          <div className="product-info">
            <div className="product-brand">
              <Image src={imgFufuLogo} alt="FUFU Pet Care" className="product-logo" sizes="56px" />
              <div>
                <h3>FUFU Pet Care</h3>
                <p className="product-slogan" data-i18n="fufu.slogan">{tx("fufu.slogan", "Because they are family")}</p>
              </div>
            </div>
            <p className="product-intro" data-i18n="fufu.intro">{tx("fufu.intro", "We don't only build for clients. FUFU Pet Care is a pet-care app we designed, built and run ourselves, from the AI model to the app and the clinic portal.")}</p>
            <ul className="product-features">
              <li style={{ "--i": "0" }}>
                <i className="bi bi-camera"></i>
                <span data-i18n="fufu.f1">{tx("fufu.f1", "AI skin and coat screening from a photo, with 4 urgency levels")}</span>
              </li>
              <li style={{ "--i": "1" }}>
                <i className="bi bi-chat-heart"></i>
                <span data-i18n="fufu.f2">{tx("fufu.f2", "FUFU AI Vet: ask about your pet any time, 24 hours")}</span>
              </li>
              <li style={{ "--i": "2" }}>
                <i className="bi bi-journal-medical"></i>
                <span data-i18n="fufu.f3">{tx("fufu.f3", "A health record for each pet: vaccines, deworming, weight and reminders")}</span>
              </li>
              <li style={{ "--i": "3" }}>
                <i className="bi bi-hospital"></i>
                <span data-i18n="fufu.f4">{tx("fufu.f4", "Cases referred to partner clinics with photos and history, through the FUFU Partner Portal")}</span>
              </li>
            </ul>
            <div className="product-proof">
              <div className="proof-ring">
                <svg viewBox="0 0 64 64" aria-hidden="true">
                  <circle className="track" cx="32" cy="32" r="28"></circle>
                  {" "}
                  <circle className="bar" cx="32" cy="32" r="28" pathLength="100"></circle>
                </svg>
                <strong><Count to={94} /><small>%</small></strong>
              </div>
              <div className="proof-text">
                <span className="proof-label">
                  <i className="bi bi-stars"></i>
                  {" "}
                  <span data-i18n="fufu.proof_label">{tx("fufu.proof_label", "AI model")}</span>
                </span>
                {" "}
                <span className="proof-desc" data-i18n="fufu.proof">{tx("fufu.proof", "Accuracy of the skin screening model")}</span>
              </div>
            </div>
            <p className="product-disclaimer" data-i18n="fufu.disclaimer">{tx("fufu.disclaimer", "Preliminary screening only, not a diagnosis. A veterinarian makes the final call.")}</p>
            <div className="product-links">
              <a href="https://app.fufupetcare.com" className="btn-kc" target="_blank" rel="noopener">
                <span data-i18n="fufu.cta_app">{tx("fufu.cta_app", "Open the web app")}</span>
                {" "}
                <i className="bi bi-arrow-up-right"></i>
              </a>
              {" "}
              <a href="https://fufupetcare.com" className="btn-kc-ghost" target="_blank" rel="noopener">fufupetcare.com</a>
            </div>
          </div>
          <div className="product-visual">
            <div className="product-phones" aria-label="FUFU Pet Care app screens">
              <div className="phone phone-back-left">
                <Image src={imgFufuAppScan} alt={s("fufu.alt_scan", "")} data-i18n-alt="fufu.alt_scan" sizes="140px" />
              </div>
              <div className="phone phone-front">
                <Image src={imgFufuAppHome} alt={s("fufu.alt_home", "")} data-i18n-alt="fufu.alt_home" sizes="140px" />
              </div>
              <div className="phone phone-back-right">
                <Image src={imgFufuAppChat} alt={s("fufu.alt_chat", "")} data-i18n-alt="fufu.alt_chat" sizes="140px" />
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
