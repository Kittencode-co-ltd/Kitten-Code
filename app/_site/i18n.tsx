'use client';
// Language switching for the public site (th, en, zh, ja, ko), the React version of the old assets/js/core/i18n.js.
// Strings stay in assets/i18n/<lang>.json. Pages render the English text written in the page until the
// dictionary has loaded, then every translated element re-renders. Missing keys fall back to English,
// then to the text in the page.
import { createContext, Fragment, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ElementType, ReactNode } from 'react';
import { EN_DICT, lookup, type I18nGroup, type I18nValue } from './en';
import { isLang, langHref, LANGS, stripLang, type Lang } from './langs';
export { LANGS } from './langs';
import { aosRefresh } from './vendor';

export type { Lang } from './langs';
type Dict = I18nGroup;
// a value in the dictionary by dotted path: mostly a string, a string array (lists), or undefined
export type Translate = (key: string) => I18nValue | undefined;

export type I18n = {
  lang: Lang;                // language of this page
  active: Lang;              // language picked (switches before the other page opens)
  t: Translate;
  tx: (key: string, fallback: string) => ReactNode; // element text (a <br> in it becomes a line break)
  s: (key: string, fallback: string) => string;    // plain text: alt, placeholder, aria-label
  list: (key: string) => string[] | null;
  setLanguage: (lang: string) => void;
  LANGS: typeof LANGS;
};

const STORAGE_KEY = 'appLang';

function store(kind: 'local' | 'session', key: string, value: string): void {
  try { (kind === 'local' ? localStorage : sessionStorage).setItem(key, value); } catch (e) { }
}
function read(kind: 'local' | 'session', key: string): string | null {
  try { return (kind === 'local' ? localStorage : sessionStorage).getItem(key); } catch (e) { return null; }
}

function detectLanguage(): Lang {
  const saved = read('local', STORAGE_KEY);
  if (isLang(saved)) return saved;
  const prefs = navigator.languages || [navigator.language || ''];
  for (const p of prefs) {
    const c = String(p || '').toLowerCase().slice(0, 2);
    if (isLang(c)) return c;
  }
  return 'en';
}


const get = lookup;

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
/** text with <br> turned into line breaks (the address translations use them) */
export function withBreaks(text: string): ReactNode {
  if (!/<br\s*\/?>/i.test(text)) return text;
  return text.split(/<br\s*\/?>/i).map((part, i) => <Fragment key={i}>{i ? <br /> : null}{part}</Fragment>);
}

export function escapeHtml(s: unknown): string {
  return String(s).replace(/[&<>"']/g, (c) => ESC[c]);
}


const I18nContext = createContext<I18n | null>(null);

// Panels built outside React (the email chooser, Ask, games) carry data-i18n too: translate those the way
// the old switcher did. Elements React drew are skipped; React keeps them up to date itself.
const isReact = (el: Element) => Object.keys(el).some((k) => k.startsWith('__reactFiber'));
function applyLegacy(t: Translate, root?: ParentNode): void {
  const base = root || document;
  base.querySelectorAll('[data-i18n]').forEach((el) => {
    if (isReact(el)) return;
    const v = t(el.getAttribute('data-i18n') || '');
    if (typeof v === 'string' && v) el.innerHTML = v;
  });
  base.querySelectorAll('[data-i18n-alt]').forEach((el) => {
    if (isReact(el)) return;
    const v = t(el.getAttribute('data-i18n-alt') || '');
    if (typeof v === 'string' && v) el.setAttribute('alt', v);
  });
}


type State = { lang: Lang; dict: Dict; fallback: Dict };

// The address of the page in another language (/services → /th/services), keeping ?query and #hash.
function addressIn(lang: Lang): string {
  return langHref(lang, stripLang(location.pathname)) + location.search + location.hash;
}

// Every page is published in each language at its own address (/th/…, see langs.ts), and the server renders
// it in that language: `lang` and its dictionary come from the page's layout. Choosing another language
// opens the same page at that language's address.
export function I18nProvider({ lang, dict, children }: { lang: Lang; dict: Dict; children?: ReactNode }) {
  const [state] = useState<State>(() => ({ lang, dict, fallback: EN_DICT }));
  const [pending, setPending] = useState<Lang | null>(null); // language picked, page still opening
  const stateRef = useRef(state);
  stateRef.current = state;

  const t = useCallback<Translate>((key) => {
    const s = stateRef.current;
    let v = get(s.dict, key);
    if (v == null || v === '') v = get(s.fallback, key);
    return v;
  }, []);

  // Once on load: panels built outside React, AOS, and the kc:langchange event older scripts wait for.
  // A visitor who chose another language before (or whose browser asks for one) and lands on an English
  // address is taken to their language's address. Only the browser does this, so crawlers always get the
  // page they asked for; an explicit choice of English is remembered and never moved.
  useEffect(() => {
    if (lang === 'en') {
      const want = detectLanguage();
      if (want !== 'en') { location.replace(addressIn(want)); return; }
    }
    // back from the other language (the browser may show this page from its cache, still softened)
    const shown = () => document.body.classList.remove('i18n-loading');
    window.addEventListener('pageshow', shown);
    applyLegacy(t);
    aosRefresh();
    document.dispatchEvent(new CustomEvent('kc:langchange', { detail: { lang } }));
    return () => window.removeEventListener('pageshow', shown);
  }, [lang, t]);

  const setLanguage = useCallback((next: string) => {
    if (!isLang(next) || next === stateRef.current.lang) return;
    store('local', STORAGE_KEY, next);
    setPending(next);
    document.body.classList.add('i18n-loading'); // the page softens while the other language opens
    location.assign(addressIn(next));
  }, []);

  const value = useMemo<I18n>(() => {
    const tt: Translate = (key) => {
      let v = get(state.dict, key);
      if (v == null || v === '') v = get(state.fallback, key);
      return v;
    };
    // text of an element: translation, else the page's own text. Rendered as text, never as HTML; the
    // only markup a translation may hold is <br> (addresses), which becomes a real line break.
    const tx = (key: string, fallback: string): ReactNode => {
      const v = tt(key);
      return withBreaks(typeof v === 'string' && v ? v : fallback);
    };
    // plain string with a fallback (alt, placeholders, aria labels)
    const s = (key: string, fallback: string): string => {
      const v = tt(key);
      return typeof v === 'string' && v ? v : fallback;
    };
    // a translated string array, or null (use the page's own list)
    const list = (key: string): string[] | null => {
      const v = tt(key);
      return Array.isArray(v) && v.length ? v.map(String) : null;
    };
    // the shown language: the one being switched to wins, so buttons react at once
    return { lang: state.lang, active: pending || state.lang, t: tt, tx, s, list, setLanguage, LANGS };
  }, [state, pending, setLanguage]);

  // Old scripts and the console can still reach the API.
  useEffect(() => {
    window.KCi18n = { lang: state.lang, t, setLanguage, LANGS, apply: (root?: ParentNode) => applyLegacy(t, root) };
  }, [state.lang, t, setLanguage]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/** a function that puts a site address in this page's language: h('/services') → '/th/services' on Thai pages */
export function useHref(): (href: string) => string {
  const { lang } = useI18n();
  return (href) => langHref(lang, href);
}

// Inside <I18nProvider> (every page has one, in SiteDocument).
export function useI18n(): I18n {
  return useContext(I18nContext) as I18n;
}

// <ul data-i18n-list>: rebuilt from a string array when the language has one, else the page's own items
export function I18nList({ k, icon, children, as: Tag = 'ul', ...rest }: { k: string; icon?: string; children?: ReactNode; as?: ElementType } & Record<string, unknown>) {
  const { list } = useI18n();
  const items = list(k);
  return (
    <Tag data-i18n-list={k} data-i18n-icon={icon} {...rest}>
      {items ? items.map((item, i) => <li key={i}>{icon ? <><i className={'bi ' + icon} aria-hidden="true"></i>{' '}</> : null}{item}</li>) : children}
    </Tag>
  );
}
