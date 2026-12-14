'use client';
// Site header: nav, language dropdown, theme switch and the burger menu (was assets/js/core/layout.js,
// main.js mobile nav / scrollspy and theme.js).
import { useEffect, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';
import { useHref, useI18n } from './i18n';
import { reduceMotion, replay } from './dom';

// [nav key, home-page section id]
export const NAV: [string, string][] = [
  ['home', 'hero'], ['about', 'about'], ['services', 'services'],
  ['portfolio', 'portfolio'], ['team', 'team'], ['contact', 'contact']
];
export const NAV_FALLBACK: Record<string, string> = { home: 'Home', about: 'About', services: 'Services', portfolio: 'Portfolio', team: 'Team', contact: 'Contact' };

export const sectionHref = (isHome: boolean, id: string): string => (isHome ? '#' + id : '/#' + id);

/* ---------- Theme (was theme.js) ---------- */
const THEME_KEY = 'kittencode-theme';
type Theme = 'light' | 'dark';
type ThemeClick = (e: ReactMouseEvent<HTMLElement>) => void;
function applyTheme(theme: string): void {
  document.documentElement.setAttribute('data-theme', theme);
  try { localStorage.setItem(THEME_KEY, theme); } catch (e) { }
}
function toggleTheme(e: ReactMouseEvent<HTMLElement> | null, setTheme: (t: Theme) => void): void {
  const root = document.documentElement;
  const next: Theme = (root.getAttribute('data-theme') || 'light') === 'dark' ? 'light' : 'dark';
  const btn = e && e.currentTarget;
  const set = () => { applyTheme(next); setTheme(next); };
  if (btn) {
    // icon spins in, and an orange ripple bursts out of the button
    btn.classList.remove('theme-spin', 'theme-burst');
    void btn.offsetWidth;
    btn.classList.add('theme-spin', 'theme-burst');
    setTimeout(() => btn.classList.remove('theme-burst'), 800);
  }
  if (reduceMotion()) { set(); return; }
  // Older browsers: every colour fades smoothly instead of snapping.
  if (!document.startViewTransition) {
    root.classList.add('theme-fade');
    set();
    setTimeout(() => root.classList.remove('theme-fade'), 650);
    return;
  }
  // A soft-edged sweep across the screen (CSS: html.vt-theme in main.css).
  root.classList.add('vt-theme');
  root.classList.toggle('vt-theme-in', next === 'light');
  const tr = document.startViewTransition(() => { set(); });
  tr.finished.finally(() => root.classList.remove('vt-theme', 'vt-theme-in'));
}

/* ---------- Mobile nav (was main.js) ---------- */
let closeTimer: ReturnType<typeof setTimeout> | undefined;
function mobileNavToggle(btn: HTMLElement | null): void {
  const body = document.body;
  if (!body.classList.contains('mobile-nav-active')) {
    clearTimeout(closeTimer);
    body.classList.remove('mnav-closing');
    const header = document.getElementById('header');
    if (header) document.documentElement.style.setProperty('--mnav-top', Math.round(header.getBoundingClientRect().bottom + 10) + 'px');
    body.classList.add('mobile-nav-active');
    if (btn) btn.setAttribute('aria-expanded', 'true');
  } else if (!body.classList.contains('mnav-closing')) {
    if (btn) btn.setAttribute('aria-expanded', 'false');
    if (reduceMotion()) { body.classList.remove('mobile-nav-active'); return; }
    body.classList.add('mnav-closing');
    closeTimer = setTimeout(() => body.classList.remove('mobile-nav-active', 'mnav-closing'), 260);
  }
}

function LangDropdown() {
  const { active, setLanguage, LANGS } = useI18n();
  const [open, setOpen] = useState(false);
  const dd = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const cur = LANGS.find((l) => l.code === active);

  useEffect(() => {
    const outside = (e: MouseEvent) => { if (dd.current && !dd.current.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && dd.current && dd.current.classList.contains('open')) { setOpen(false); toggle.current?.focus(); } };
    const changed = () => replay(dd.current, 'changed');
    document.addEventListener('click', outside);
    document.addEventListener('keydown', esc);
    document.addEventListener('kc:langchange', changed);
    return () => {
      document.removeEventListener('click', outside);
      document.removeEventListener('keydown', esc);
      document.removeEventListener('kc:langchange', changed);
    };
  }, []);

  useEffect(() => {
    if (!open || !menu.current) return;
    const first = menu.current.querySelector<HTMLElement>('.lang-btn.active') || menu.current.querySelector<HTMLElement>('.lang-btn');
    if (first) first.focus();
  }, [open]);

  return (
    <div className={'lang-dd' + (open ? ' open' : '')} ref={dd}>
      <button type="button" className="lang-dd-toggle" aria-haspopup="true" aria-expanded={open ? 'true' : 'false'} aria-label="Language / ภาษา" ref={toggle}
        onClick={(e) => { e.stopPropagation(); setOpen(!open); }}>
        <i className="bi bi-globe2" aria-hidden="true"></i><span className="lang-dd-current">{cur ? cur.label : 'TH'}</span>
        <i className="bi bi-chevron-down lang-dd-chev" aria-hidden="true"></i>
      </button>
      <div className="lang-dd-menu" role="menu" aria-label="Language" hidden={!open} ref={menu}>
        {LANGS.map((l) => (
          <button key={l.code} type="button" className={'lang-btn' + (active === l.code ? ' active' : '')} role="menuitemradio" data-lang={l.code} data-label={l.label}
            lang={l.code} aria-pressed={active === l.code ? 'true' : 'false'}
            onClick={(e) => { e.preventDefault(); setLanguage(l.code); setOpen(false); toggle.current?.focus(); }}>
            <span className="lang-code">{l.label}</span><span className="lang-name">{l.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function MobileTools({ onTheme }: { onTheme: ThemeClick }) {
  const { active, setLanguage, LANGS, tx } = useI18n();
  const i = Math.max(LANGS.findIndex((l) => l.code === active), 0);
  return (
    <li className="mnav-tools">
      <p className="mnav-label"><i className="bi bi-globe2" aria-hidden="true"></i> <span data-i18n="nav.language">{tx('nav.language', "Language")}</span></p>
      <div className="mnav-langs" role="group" aria-label="Language" style={{ '--li': i, '--ln': LANGS.length }}>
        {LANGS.map((l) => (
          <button key={l.code} type="button" className={'lang-btn mnav-lang' + (active === l.code ? ' active' : '')} data-lang={l.code} data-label={l.label} lang={l.code}
            aria-pressed={active === l.code ? 'true' : 'false'} aria-label={l.name} onClick={(e) => { e.preventDefault(); setLanguage(l.code); }}>{l.name}</button>
        ))}
      </div>
      <button type="button" id="theme-toggle-mobile" className="mnav-theme" onClick={onTheme}>
        <span className="mnav-theme-icon"><i className="bi bi-moon-fill theme-icon-dark" aria-hidden="true"></i>
          <i className="bi bi-sun-fill theme-icon-light" aria-hidden="true"></i></span>
        <span className="mnav-theme-text"><span className="when-light" data-i18n="nav.theme_dark">{tx('nav.theme_dark', "Dark mode")}</span>
          <span className="when-dark" data-i18n="nav.theme_light">{tx('nav.theme_light', "Light mode")}</span></span>
        <span className="mnav-switch" aria-hidden="true"><span></span></span>
      </button>
    </li>
  );
}

// Scrollspy: the nav link whose home-page section is on screen is marked active (same rules as main.js).
function useScrollspy(initial: string): Set<string> {
  const [act, setAct] = useState<Set<string>>(() => new Set(initial ? [initial] : []));
  useEffect(() => {
    function spy() {
      setAct((prev) => {
        const next = new Set(prev);
        const position = window.scrollY + 200;
        for (const [key, id] of NAV) {
          const section = document.getElementById(id);
          if (!section) continue;
          if (position >= section.offsetTop && position <= section.offsetTop + section.offsetHeight) { next.clear(); next.add(key); }
          else next.delete(key);
        }
        return next.size === prev.size && [...next].every((k) => prev.has(k)) ? prev : next;
      });
    }
    const off = () => { };
    if (document.readyState === 'complete') spy(); else window.addEventListener('load', spy);
    document.addEventListener('scroll', spy);
    return () => { window.removeEventListener('load', spy); document.removeEventListener('scroll', spy); off(); };
  }, []);
  return act;
}

export default function Header({ active = '', isHome = false }: { active?: string; isHome?: boolean }) {
  const { tx } = useI18n();
  const h = useHref();
  const [theme, setTheme] = useState<Theme | null>(null);
  const toggleBtn = useRef<HTMLButtonElement>(null);
  const act = useScrollspy(active);

  // theme.js: apply the saved theme and show the matching icon
  useEffect(() => {
    let t: Theme = 'light';
    try { t = localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'; } catch (e) { }
    applyTheme(t);
    setTheme(t);
  }, []);

  // main.js: close the burger menu on Escape
  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && document.body.classList.contains('mobile-nav-active')) { mobileNavToggle(toggleBtn.current); toggleBtn.current?.focus(); }
    };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, []);

  const onTheme: ThemeClick = (e) => toggleTheme(e, setTheme);
  const iconStyle = (want: Theme) => (theme ? { display: theme === want ? 'inline-block' : 'none' } : undefined);

  return (
    <header id="header" className="header d-flex align-items-center fixed-top">
      <div className="container-fluid container-xl position-relative header-inner">
        <a href={h("/")} className="logo d-flex align-items-center"><span className="sitename">KITTEN CODE</span></a>
        <nav id="navmenu" className="navmenu" aria-label="Main"
          onClick={(e) => {
            // tapping the dimmed area outside the panel, or any link, closes the menu
            if (!document.body.classList.contains('mobile-nav-active')) return;
            if (e.target === e.currentTarget || (e.target as Element).closest('a')) mobileNavToggle(toggleBtn.current);
          }}>
          <ul>
            {NAV.map(([key, id]) => (
              <li key={key}><a href={h(sectionHref(isHome, id))} className={act.has(key) ? 'active' : undefined} data-i18n={'nav.' + key}>{tx('nav.' + key, NAV_FALLBACK[key])}</a></li>
            ))}
            <MobileTools onTheme={onTheme} />
          </ul>
        </nav>
        <div className="header-tools">
          <LangDropdown />
          <button id="theme-toggle" className="theme-toggle-btn" type="button" aria-label="Toggle dark mode" onClick={onTheme}>
            <i className="bi bi-moon-fill theme-icon-dark" style={iconStyle('light')}></i><i className="bi bi-sun-fill theme-icon-light" style={iconStyle('dark')}></i>
          </button>
          <button type="button" className="mobile-nav-toggle d-xl-none" aria-label="Menu" aria-expanded="false" aria-controls="navmenu" ref={toggleBtn}
            onClick={() => mobileNavToggle(toggleBtn.current)}>
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>
    </header>
  );
}
