'use client';
// Site-wide motion and page behaviour (was the generic parts of assets/js/core/main.js):
// header shadow after scrolling, reading-progress bar, AOS reveals, in-view classes that drive the CSS
// line draws and pops, cards that lean towards the mouse, and the scroll to a #hash after loading.
// Everything that moves is skipped when the visitor has "reduce motion" turned on.
import { useEffect } from 'react';
import { finePointer, onLoad, reduceMotion } from './dom';
import { aos, aosRefresh, counters, lightbox, swiper } from './vendor';

export const REVEAL = '.section-title, .process-list, .stats, .timeline, .product-card, .vision-statement, .about-media, .about-facts, .mission-list, .feat-card, .kc-footer, .kc-sheet, .kc-sheet-foot, .rec-card, .proof-card, .tm-group, .svc-hero, .svc-block, .svc-cta-card';
const TILT = '.svc-card, .feat-card, .value-card, .rec-card, .proof-card, .tm-card, .trust-card';

/** start AOS, or re-measure it if it is already running */
export function aosInit() {
  void aos().then(() => aosRefresh());
}

export default function SiteMotion() {
  // .scrolled on <body> once the page has moved 100px
  useEffect(() => {
    const header = document.getElementById('header');
    function toggleScrolled() {
      if (!header || (!header.classList.contains('scroll-up-sticky') && !header.classList.contains('sticky-top') && !header.classList.contains('fixed-top'))) return;
      document.body.classList.toggle('scrolled', window.scrollY > 100);
    }
    document.addEventListener('scroll', toggleScrolled);
    const off = onLoad(toggleScrolled);
    return () => { document.removeEventListener('scroll', toggleScrolled); off(); };
  }, []);

  // AOS on load (refreshed when a lazy image arrives), then lightbox, counters and sliders, each loaded
  // only when the page has something for it
  useEffect(() => {
    let box: { destroy(): void } | null = null, alive = true;
    const onImg = (e: Event) => { if (e.target instanceof HTMLImageElement) aosRefresh(); };
    const off = onLoad(() => {
      if (document.querySelector('[data-aos]')) void aos();
      if (document.querySelector('.glightbox')) void lightbox().then((b) => { if (alive) box = b; else b.destroy(); });
      if (document.querySelector('.purecounter')) void counters();
      const sliders = document.querySelectorAll<HTMLElement>('.init-swiper');
      sliders.forEach((el) => {
        const config = el.querySelector('.swiper-config');
        if (el.classList.contains('swiper-initialized') || !config || el.querySelector('[data-portfolio-folder]')) return; // PortfolioWrapper starts its own
        void swiper(el, JSON.parse(config.innerHTML.trim())).then(aosRefresh);
      });
      document.body.addEventListener('load', onImg, true);
    });
    return () => { alive = false; off(); if (box) box.destroy(); document.body.removeEventListener('load', onImg, true); };
  }, []);

  // Section links (#about, /#contact) scroll without putting #section in the address bar: it stays
  // kitten-code.com/. Arriving from another page with a #hash: scroll there once everything has
  // loaded, then drop the hash from the address.
  useEffect(() => {
    const find = (hash: string): HTMLElement | null => {
      if (!hash || hash === '#') return null;
      try { return document.getElementById(decodeURIComponent(hash.slice(1))); } catch (e) { return null; }
    };
    const gap = (section: HTMLElement) => section.getBoundingClientRect().top - (parseInt(getComputedStyle(section).scrollMarginTop) || 0);
    let settle: ReturnType<typeof setTimeout> | undefined;
    // Scroll to a section. Images and sections above it can still grow while the page moves (lazy
    // loading), so once the scroll has stopped, line it up again if it ended a little off.
    const go = (section: HTMLElement, how: ScrollBehavior) => {
      window.scrollTo({ top: window.scrollY + gap(section), behavior: how });
      clearTimeout(settle);
      let last = -1;
      const check = () => {
        if (window.scrollY !== last) { last = window.scrollY; settle = setTimeout(check, 250); return; } // still moving
        const off = gap(section);
        if (Math.abs(off) > 16 && Math.abs(off) < 600) window.scrollTo({ top: window.scrollY + off, behavior: 'auto' });
      };
      settle = setTimeout(check, 400);
    };
    const bare = () => window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    const onClick = (e: MouseEvent) => {
      const a = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href*="#"]') : null;
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target && a.target !== '_self') return;
      const u = new URL(a.href, window.location.href);
      if (u.origin !== window.location.origin || u.pathname !== window.location.pathname || u.search !== window.location.search) return;
      const section = find(u.hash);
      if (!section) return; // e.g. href="#" buttons, lightbox links: leave them alone
      e.preventDefault();
      go(section, reduceMotion() ? 'auto' : 'smooth');
      if (window.location.hash) bare();
    };
    // The visitor scrolling by hand cancels the correction.
    const stop = () => clearTimeout(settle);
    // #section typed into the address bar of this same page
    const onHash = () => {
      const section = find(window.location.hash);
      if (section) { go(section, 'smooth'); bare(); }
    };
    document.addEventListener('click', onClick);
    window.addEventListener('hashchange', onHash);
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    const off = onLoad(() => {
      const section = find(window.location.hash);
      if (!section) return;
      setTimeout(() => { go(section, 'smooth'); bare(); }, 100);
    });
    return () => {
      document.removeEventListener('click', onClick);
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
      clearTimeout(settle);
      off();
    };
  }, []);

  // in-view reveals and card tilt
  useEffect(() => {
    const watch = document.querySelectorAll(REVEAL);
    if (reduceMotion()) { watch.forEach((el) => el.classList.add('in-view')); return; }
    const cleanups: (() => void)[] = [];
    if (finePointer()) {
      document.querySelectorAll<HTMLElement>(TILT).forEach((card) => {
        card.classList.add('tilt');
        const move = (e: PointerEvent) => {
          const r = card.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          card.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg');
          card.style.setProperty('--rx', (y * -8).toFixed(2) + 'deg');
          card.style.setProperty('--gx', ((x + 0.5) * 100).toFixed(1) + '%');
          card.style.setProperty('--gy', ((y + 0.5) * 100).toFixed(1) + '%');
        };
        const leave = () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); };
        card.addEventListener('pointermove', move);
        card.addEventListener('pointerleave', leave);
        cleanups.push(() => { card.removeEventListener('pointermove', move); card.removeEventListener('pointerleave', leave); });
      });
    }
    if (!('IntersectionObserver' in window)) { watch.forEach((el) => el.classList.add('in-view')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { (reveal.get(en.target) || en.target).classList.add('in-view'); io.unobserve(en.target); }
      });
    }, { threshold: 0.25 });
    const reveal = new WeakMap<Element, Element>(); // scroll box -> the element it reveals
    watch.forEach((el) => {
      // the timeline is several screens wide, so watch its (screen-wide) scroll box instead
      const box = el.classList.contains('timeline') && el.closest('.timeline-scroll');
      if (box) { reveal.set(box, el); io.observe(box); } else io.observe(el);
    });
    return () => { io.disconnect(); cleanups.forEach((f) => f()); };
  }, []);

  return <div className="scroll-progress" aria-hidden="true"></div>;
}
