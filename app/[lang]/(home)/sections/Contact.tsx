'use client';
// Home page: #contact section.
import { useEffect, useRef, useState, type MutableRefObject, type RefObject } from 'react';
import { useI18n } from '../../../_site/i18n';
import { copyText, SITE_MAIL } from '../../../_site/dom';
import { leaflet } from '../../../_site/vendor';

// Office map (Leaflet from npm, OpenStreetMap tiles). The tile server sees the visitor's IP, so nothing loads
// until the visitor allows "External media" in the cookie notice or presses "Show map".
function mediaAllowed() {
  try { const c = JSON.parse(localStorage.getItem('kc-consent') || 'null'); return !!(c && c.v === 1 && c.media); } catch (e) { return false; }
}
function useOfficeMap(ref: RefObject<HTMLDivElement | null>, startRef: MutableRefObject<() => void>) {
  useEffect(() => {
    const box = ref.current;
    const canvas = box && box.querySelector<HTMLElement>('.kc-map-canvas');
    if (!box || !canvas) return;
    const LAT = parseFloat(box.getAttribute('data-lat') || ''), LNG = parseFloat(box.getAttribute('data-lng') || '');
    let started = false, io: IntersectionObserver | null = null;
    const draw = (L: typeof import('leaflet')) => {
      box.classList.remove('is-loading');
      box.classList.add('is-live');
      const map = L.map(canvas, { scrollWheelZoom: false, zoomControl: true }).setView([LAT, LNG], 16);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
      }).addTo(map);
      const pin = L.divIcon({ className: 'kc-pin', html: '<span><img src="/assets/img/map-pin-logo.png" alt=""></span>', iconSize: [56, 64], iconAnchor: [28, 64], popupAnchor: [0, -62] });
      L.marker([LAT, LNG], { icon: pin, title: 'KITTEN CODE', alt: 'KITTEN CODE' }).addTo(map)
        .bindPopup('<strong>KITTEN CODE</strong><br>347/11 Moo 3, Tha Pho<br>Phitsanulok 65000');
      // a page scroll should not zoom the map; a click on the map hands the wheel to it
      map.on('click', () => map.scrollWheelZoom.enable());
      canvas.addEventListener('mouseleave', () => map.scrollWheelZoom.disable());
    };
    const start = () => {
      if (started) return;
      started = true;
      box.classList.add('is-loading');
      leaflet().then(draw, () => { box.classList.remove('is-loading'); box.classList.add('is-failed'); });
    };
    startRef.current = start;
    // allowing external media in the cookie notice loads it straight away
    const onConsent = (e: Event) => { const d = (e as CustomEvent<{ media?: boolean } | null>).detail; if (d && d.media) start(); };
    document.addEventListener('kc:consent', onConsent);
    // already allowed: load once the map is about to scroll into view
    if (mediaAllowed()) {
      if ('IntersectionObserver' in window) {
        const watch = new IntersectionObserver((entries) => {
          if (entries.some((en) => en.isIntersecting)) { watch.disconnect(); start(); }
        }, { rootMargin: '300px 0px' });
        io = watch;
        watch.observe(box);
      } else start();
    }
    return () => { document.removeEventListener('kc:consent', onConsent); if (io) io.disconnect(); };
  }, [ref, startRef]);
}

export default function Contact() {
  const { tx } = useI18n();
  const map = useRef<HTMLDivElement>(null);
  const startMap = useRef(() => { });
  useOfficeMap(map, startMap);
  // the small copy button beside the address
  const [copied, setCopied] = useState(false);
  const copyEmail = () => copyText(SITE_MAIL).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600); }, () => { });
  return (
    <section id="contact" className="contact section">
      <div className="container section-title" data-aos="fade-up">
        <h2 data-i18n="contact.heading">{tx("contact.heading", "Contact")}</h2>
        <p data-i18n="contact.subheading">{tx("contact.subheading", "Kitten Code")}</p>
      </div>
      <div className="container">
        <div className="kc-sheet">
          <div className="kc-sheet-col kc-reach" style={{ "--i": "0" }}>
            <div className="kc-reach-text">
              <p className="kc-reach-kicker" data-i18n="contact.email_title">{tx("contact.email_title", "Email Us")}</p>
              <h3 className="kc-reach-title" data-i18n="contact.reach_title">{tx("contact.reach_title", "Tell us what you want to build")}</h3>
              <p className="kc-sheet-note" data-i18n="contact.email_hint">{tx("contact.email_hint", "Project briefs, quotes and questions")}</p>
              <div className="kc-reach-mail">
                <a className="kc-sheet-big" href="mailto:kittencode.co.ltd@gmail.com?subject=Project%20inquiry">
                  kittencode.co.ltd@gmail.com
                </a>
                {" "}
                <button type="button" className={"kc-reach-copy" + (copied ? " is-done" : "")} data-copy-email="" title="Copy" onClick={copyEmail}>
                  <i className="bi bi-copy" aria-hidden="true"></i>
                  <i className="bi bi-check2" aria-hidden="true"></i>
                  <span className="visually-hidden" data-i18n="mail.copy">{tx("mail.copy", "Copy address")}</span>
                </button>
              </div>
            </div>
            <div className="kc-reach-actions">
              <a className="btn-kc kc-sheet-send" href="mailto:kittencode.co.ltd@gmail.com?subject=Project%20inquiry">
                <i className="bi bi-envelope" aria-hidden="true"></i>
                {" "}
                <span data-i18n="hero.cta_email">{tx("hero.cta_email", "Email us")}</span>
              </a>
              {" "}
              <a className="kc-reach-call" href="tel:+66808850555">
                <i className="bi bi-telephone" aria-hidden="true"></i>
                {" "}
                <span data-i18n="contact.call_now">{tx("contact.call_now", "Call us")}</span>
              </a>
            </div>
          </div>
          <div className="kc-sheet-col" style={{ "--i": "1" }}>
            <span className="kc-sheet-ico" aria-hidden="true"><i className="bi bi-telephone"></i></span>
            <p className="kc-sheet-label" data-i18n="contact.call_title">{tx("contact.call_title", "Call Us")}</p>
            <a className="kc-sheet-big" href="tel:+66808850555">+66 8 0885 0555</a>
            {" "}
            <br />
            <a className="kc-sheet-big" href="tel:+66833303393">+66 8 3330 3393</a>
          </div>
          <div className="kc-sheet-col" style={{ "--i": "2" }}>
            <span className="kc-sheet-ico" aria-hidden="true"><i className="bi bi-geo-alt"></i></span>
            <p className="kc-sheet-label" data-i18n="contact.address_title">{tx("contact.address_title", "Address")}</p>
            <p className="kc-sheet-addr" data-i18n="contact.address_html">{tx("contact.address_html", "347/11 Moo 3, Tha Pho<br>Phitsanulok 65000, Thailand")}</p>
            <a className="kc-sheet-link" href="https://www.google.com/maps/search/?api=1&query=16.768030%2C100.223462" target="_blank" rel="noopener">
              <span data-i18n="contact.map_link">{tx("contact.map_link", "Open in Google Maps")}</span>
              {" ↗"}
            </a>
          </div>
        </div>
        <div className="kc-map" id="kc-map" data-lat="16.768030" data-lng="100.223462" role="region" aria-label="Office map" ref={map} onClick={(e) => { if ((e.target as Element).closest(".kc-map-load")) startMap.current(); }}>
          <div className="kc-map-canvas"></div>
          <div className="kc-map-cover">
            <i className="bi bi-geo-alt" aria-hidden="true"></i>
            <p className="kc-map-title" data-i18n="contact.address_line">{tx("contact.address_line", "347/11 Moo 3, Tha Pho, Phitsanulok 65000")}</p>
            <p className="kc-map-note" data-i18n="contact.map_note">{tx("contact.map_note", "The map loads from OpenStreetMap, which can see your IP address.")}</p>
            <button type="button" className="btn-kc-ghost kc-map-load">
              <i className="bi bi-map" aria-hidden="true"></i>
              {" "}
              <span data-i18n="contact.map_show">{tx("contact.map_show", "Show map")}</span>
            </button>
          </div>
        </div>
        <div className="kc-sheet-foot">
          <p className="kc-sheet-legal">
            <strong>บริษัท คิทเท่น โค้ด จำกัด</strong>
            {" · KITTEN CODE Co.,Ltd."}
            <br />
            {" "}
            <span data-i18n="legal.reg">{tx("legal.reg", "Juristic person registration no.")}</span>
            {" 0655569001411 · "}
            <span data-i18n="legal.date">{tx("legal.date", "Registered 6 May 2026")}</span>
          </p>
          <div className="kc-sheet-social">
            <span className="kc-social-label" data-i18n="contact.follow_title">{tx("contact.follow_title", "Follow us")}</span>
            <div className="kc-social-list">
              <a className="kc-social kc-social-fb" style={{ "--i": "0" }} href="https://www.facebook.com/people/Kitten-Code/61578657051567/" target="_blank" rel="noopener">
                <i className="bi bi-facebook" aria-hidden="true"></i>
                <span>Facebook</span>
                <i className="bi bi-arrow-up-right kc-social-go" aria-hidden="true"></i>
              </a>
              {" "}
              <a className="kc-social kc-social-ig" style={{ "--i": "1" }} href="https://www.instagram.com/kitten.code/" target="_blank" rel="noopener">
                <i className="bi bi-instagram" aria-hidden="true"></i>
                <span>Instagram</span>
                <i className="bi bi-arrow-up-right kc-social-go" aria-hidden="true"></i>
              </a>
              {" "}
              <a className="kc-social kc-social-tt" style={{ "--i": "2" }} href="https://www.tiktok.com/@kittencode.co.ltd" target="_blank" rel="noopener">
                <i className="bi bi-tiktok" aria-hidden="true"></i>
                <span>TikTok</span>
                <i className="bi bi-arrow-up-right kc-social-go" aria-hidden="true"></i>
              </a>
              {" "}
              <a className="kc-social kc-social-yt" style={{ "--i": "3" }} href="https://www.youtube.com/@KittenCode-co-ltd" target="_blank" rel="noopener">
                <i className="bi bi-youtube" aria-hidden="true"></i>
                <span>YouTube</span>
                <i className="bi bi-arrow-up-right kc-social-go" aria-hidden="true"></i>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
