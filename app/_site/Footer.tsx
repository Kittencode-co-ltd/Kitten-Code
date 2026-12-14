'use client';
// Site footer, back-to-top button and preloader (was assets/js/core/layout.js and parts of main.js).
// The admin links follow the real Firebase Auth session: "Login" when signed out, "Back Office" + "Logout"
// when signed in. Firebase is only loaded when this browser has used Firebase Auth before.
import { useEffect, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';
import { useHref, useI18n } from './i18n';
import { NAV, NAV_FALLBACK, sectionHref } from './Header';
import { onLoad, reduceMotion, replay } from './dom';
import { signOutEverywhere, watchSignIn } from './firebase';
import type { I18n } from './i18n';
import type { SiteLink } from './seo';

// [i18n key, page slug]
export const SERVICES: [string, string][] = [
  ['web_app', 'web-app'], ['mobile_app', 'mobile-app'], ['chatbot', 'chatbot'],
  ['ai_training', 'ai-training'], ['erp', 'erp'], ['system_analysis', 'system-analysis'],
  ['data_analysis', 'data-analysis'], ['multimedia_production', 'multimedia-production'],
  ['consult', 'consult'], ['workshops', 'workshops'], ['rnd', 'rnd'],
  ['pc_build', 'pc-build'], ['phone_repair', 'phone-repair'], ['pc_repair', 'pc-repair']
];
export const SERVICE_FALLBACK: Record<string, string> = {
  web_app: 'Web Application', mobile_app: 'Mobile Application', chatbot: 'Chatbot Development',
  ai_training: 'AI Training', erp: 'ERP / CRM / POS System', system_analysis: 'System Analysis',
  data_analysis: 'Data Analysis & Prediction', multimedia_production: 'Multimedia & Production',
  consult: 'Consult', workshops: 'Workshops', rnd: 'Research & Development',
  pc_build: 'Custom PC Building', phone_repair: 'Phone Repair', pc_repair: 'Computer Repair'
};
const MAIL = 'mailto:kittencode.co.ltd@gmail.com?subject=Project%20inquiry';
function hasFirebaseSession(): Promise<boolean> {
  try {
    for (let i = 0; i < sessionStorage.length; i++) {
      if (String(sessionStorage.key(i)).indexOf('firebase:authUser:') === 0) return Promise.resolve(true);
    }
  } catch (e) { }
  if (!window.indexedDB) return Promise.resolve(false);
  if (typeof indexedDB.databases !== 'function') return Promise.resolve(true); // can't tell: check properly
  return indexedDB.databases().then((dbs) => dbs.some((d) => d.name === 'firebaseLocalStorageDb')).catch(() => true);
}

function useSignedIn(): [boolean, (e: ReactMouseEvent) => void] {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    // Old flag from the previous footer; it never reflected the real session.
    try { localStorage.removeItem('isLoggedIn'); } catch (e) { }
    let unsub: (() => void) | null = null, alive = true;
    // Firebase is only loaded when this browser holds a session, and only once the page is idle.
    const off = onLoad(() => {
      (window.requestIdleCallback || ((fn) => setTimeout(fn, 300)))(() => {
        hasFirebaseSession().then((maybe) => {
          if (!maybe || !alive) return;
          watchSignIn(setSignedIn).then((stop) => { if (alive) unsub = stop; else stop(); })
            .catch((err) => console.warn('Auth check skipped:', err));
        });
      });
    });
    return () => { alive = false; off(); if (unsub) unsub(); };
  }, []);
  const logout = (e: ReactMouseEvent) => {
    e.preventDefault();
    signOutEverywhere().then(() => setSignedIn(false), (err: unknown) => console.error('Logout failed:', err));
  };
  return [signedIn, logout];
}

function ScrollTop() {
  const a = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (!a.current) return;
    const btn: HTMLAnchorElement = a.current;
    let ticking = false;
    function update() {
      btn.classList.toggle('active', window.scrollY > 100);
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
      btn.style.setProperty('--p', (progress * 100).toFixed(1));
      const bar = document.querySelector<HTMLElement>('.scroll-progress');
      if (bar) bar.style.transform = 'scaleX(' + progress + ')';
      ticking = false;
    }
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    update();
    const off = onLoad(update);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { off(); window.removeEventListener('scroll', onScroll); };
  }, []);
  return (
    <a href="#" id="scroll-top" className="scroll-top d-flex align-items-center justify-content-center" aria-label="Back to top" ref={a}
      onClick={(e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (reduceMotion()) return;
        replay(a.current, 'launch');
        setTimeout(() => a.current && a.current.classList.remove('launch'), 700);
      }}>
      <svg className="scroll-top-ring" viewBox="0 0 52 52" aria-hidden="true"><circle className="track" cx="26" cy="26" r="23"></circle>
        <circle className="bar" cx="26" cy="26" r="23" pathLength="100"></circle></svg>
      <i className="bi bi-arrow-up-short" aria-hidden="true"></i>
    </a>
  );
}

function Preloader() {
  const [gone, setGone] = useState(false);
  useEffect(() => onLoad(() => setGone(true)), []);
  return gone ? null : <div id="preloader"></div>;
}

function Li({ href, k, fb, tx }: { href: string; k: string; fb: string; tx: I18n['tx'] }) {
  const h = useHref();
  return <li><a href={h(href)} data-i18n={k}>{tx(k, fb)}</a></li>;
}

export default function Footer({ isHome = false, links = [] }: { isHome?: boolean; links?: SiteLink[] }) {
  const { tx } = useI18n();
  const h = useHref();
  const [signedIn, logout] = useSignedIn();
  const [year, setYear] = useState(2026);
  useEffect(() => setYear(new Date().getFullYear()), []);

  return (
    <>
      <footer id="footer" className="footer kc-footer dark-background">
        {/* 1. Invitation to get in touch */}
        <div className="container"><div className="kc-foot-cta">
          <div><h2 data-i18n="footer.cta_title">{tx('footer.cta_title', "Have an idea in mind? Let’s talk.")}</h2>
            <p data-i18n="footer.cta_text">{tx('footer.cta_text', "Tell us what you want to build. The first scoping call and budget estimate are free.")}</p></div>
          <a className="btn-kc kc-foot-cta-btn" href={MAIL}><i className="bi bi-envelope"></i> <span data-i18n="hero.cta_email">{tx('hero.cta_email', "Email us")}</span></a>
        </div></div>

        {/* 2. Brand, links, services, contact */}
        <div className="container"><div className="kc-foot-grid">
          <div className="kc-foot-col kc-foot-brand" style={{ '--i': 0 }}>
            <a href={h("/")} className="kc-foot-logo">KITTEN CODE</a>
            <p data-i18n="footer.tagline">{tx('footer.tagline', "A registered digital agency in Thailand, building web, apps, AI and media.")}</p>
            <div className="kc-foot-social">
              <a href="https://www.facebook.com/people/Kitten-Code/61578657051567/" target="_blank" rel="noopener" aria-label="Facebook"><i className="bi bi-facebook"></i></a>
              <a href="https://www.instagram.com/kitten.code/" target="_blank" rel="noopener" aria-label="Instagram"><i className="bi bi-instagram"></i></a>
              <a href="https://www.tiktok.com/@kittencode.co.ltd" target="_blank" rel="noopener" aria-label="TikTok"><i className="bi bi-tiktok"></i></a>
              <a href="https://www.youtube.com/@KittenCode-co-ltd" target="_blank" rel="noopener" aria-label="YouTube"><i className="bi bi-youtube"></i></a>
              <a href={MAIL} aria-label="Email"><i className="bi bi-envelope"></i></a>
            </div>
          </div>

          <div className="kc-foot-col" style={{ '--i': 1 }}><h3 data-i18n="footer.useful_links">{tx('footer.useful_links', "Useful Links")}</h3><ul className="kc-foot-links">
            {NAV.map(([key, id]) => <Li key={key} href={sectionHref(isHome, id)} k={'nav.' + key} fb={NAV_FALLBACK[key]} tx={tx} />)}
            <Li href="/trust" k="footer.trust" fb="Trust & data care" tx={tx} />
            <Li href="/demo" k="footer.demos" fb="Live demos" tx={tx} />
          </ul></div>

          <div className="kc-foot-col kc-foot-services" style={{ '--i': 2 }}><h3 data-i18n="footer.our_services">{tx('footer.our_services', "Our Services")}</h3><ul className="kc-foot-links">
            {SERVICES.map(([key, slug]) => <Li key={key} href={'/services/service-' + slug} k={'services.list.' + key + '.title'} fb={SERVICE_FALLBACK[key]} tx={tx} />)}
          </ul></div>

          <div className="kc-foot-col" style={{ '--i': 3 }}><h3 data-i18n="nav.contact">{tx('nav.contact', "Contact")}</h3><ul className="kc-foot-contact">
            <li><i className="bi bi-geo-alt"></i><span data-i18n="footer.address_html">{tx("footer.address_html", "347/11 M.3 Tha Pho,<br>Phitsanulok 65000, Thailand")}</span></li>
            <li><i className="bi bi-telephone"></i><span><a href="tel:+66808850555">+66 8 0885 0555</a><br /><a href="tel:+66833303393">+66 8 3330 3393</a></span></li>
            <li><i className="bi bi-envelope"></i><a href="mailto:kittencode.co.ltd@gmail.com">kittencode.co.ltd@gmail.com</a></li>
          </ul></div>
        </div></div>

        {/* 3. Legal line and admin */}
        <div className="container"><div className="kc-foot-bottom">
          <p>© <span className="kc-year">{year}</span> <strong>KITTEN CODE Co., Ltd.</strong>{' '}
            <span data-i18n="footer.rights">{tx('footer.rights', "All rights reserved.")}</span><br />
            <span className="footer-legal">บริษัท คิทเท่น โค้ด จำกัด · <span data-i18n="legal.reg">{tx('legal.reg', "Juristic person registration no.")}</span> 0655569001411</span></p>
          <div className="kc-foot-end">
            <ul className="kc-foot-legal">
              <Li href="/privacy" k="policy.privacy_title" fb="Privacy Policy" tx={tx} />
              <Li href="/terms" k="policy.terms_title" fb="Terms & Conditions" tx={tx} />
              <Li href="/cookies" k="policy.cookies_title" fb="Cookie Policy" tx={tx} />
              <li><button type="button" className="kc-link-btn" data-open-consent="" data-i18n="footer.cookie_settings">{tx('footer.cookie_settings', "Cookie settings")}</button></li>
            </ul>
            <ul id="adminLinks" className="kc-foot-admin" aria-label="Admin">
              {signedIn ? <>
                <Li href="/back-office/back-office.html" k="footer.back_office" fb="Back Office" tx={tx} />
                <li><a href="#" data-kc-logout="" data-i18n="footer.logout" onClick={logout}>{tx('footer.logout', "Logout")}</a></li>
              </> : <Li href="/back-office/login.html" k="footer.login" fb="Login" tx={tx} />}
            </ul>
          </div>
        </div></div>

        {/* 4. Large wordmark, drawn in as the footer scrolls into view */}
        <div className="kc-foot-mark" aria-hidden="true">
          {'KITTEN CODE'.split('').map((c, i) => <span key={i} style={{ '--i': i }}>{c === ' ' ? ' ' : c}</span>)}
        </div>
      </footer>
      <ScrollTop />
      <Preloader />
      <noscript>
        <nav aria-label="Site map">
          <ul>{links.map((l) => <li key={l.href}><a href={h(l.href)}>{l.name}</a></li>)}</ul>
        </nav>
      </noscript>
    </>
  );
}
