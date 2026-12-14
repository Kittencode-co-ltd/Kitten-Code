// Shared helpers for the page extras (Ask, games): translation of our own markup, small DOM helpers and the
// cookie choice. Strings come from assets/i18n/<lang>.json through window.KCi18n.
import { langHref } from '../langs';

export const ROOT = '/';
let onHome = false;
export function setHome(isHome: boolean) { onHome = isHome; }
/** a site page in the visitor's language: site('demo') → /demo, or /th/demo on Thai pages */
export function site(path: string) { return langHref(window.KCi18n ? window.KCi18n.lang : 'en', ROOT + path); }
export function home(id: string) { return onHome ? '#' + id : site('#' + id); }

export function raw(key: string | null) { return window.KCi18n && key ? window.KCi18n.t(key) : undefined; }
export function t(key: string | null, fallback: string): string;
export function t(key: string | null, fallback: string | null): string | null;
export function t(key: string | null, fallback: string | null) { var v = raw(key); return typeof v === 'string' && v ? v : fallback; }
export function lang() { return (window.KCi18n && window.KCi18n.lang) || document.documentElement.lang || 'en'; }
var HTML_ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export function escapeHtml(s: unknown) {
  return String(s).replace(/[&<>"']/g, function (c) { return HTML_ESC[c]; });
}
// one element from markup we write ourselves
export function make(html: string) {
  var box = document.createElement('div');
  box.innerHTML = html.trim();
  return box.firstElementChild as HTMLElement;
}
// a part of markup we built ourselves with make(), so it is always there
export function part<E extends Element = HTMLElement>(root: ParentNode, sel: string): E {
  return root.querySelector<E>(sel)!;
}
// Translate only our own nodes (data-i18n text, data-i18n-ph placeholder, data-i18n-aria label)
export function all(root: Element, sel: string) {
  var list = Array.from(root.querySelectorAll<HTMLElement>(sel));
  if (root.matches && root.matches(sel)) list.unshift(root as HTMLElement);
  return list;
}
export function translate(root: Element) {
  all(root, '[data-i18n]').forEach(function (n) {
    var v = raw(n.getAttribute('data-i18n'));
    if (typeof v === 'string' && v) n.textContent = v;
  });
  all(root, '[data-i18n-ph]').forEach(function (n) {
    n.setAttribute('placeholder', t(n.getAttribute('data-i18n-ph'), n.getAttribute('placeholder') || ''));
  });
  all(root, '[data-i18n-aria]').forEach(function (n) {
    var v = t(n.getAttribute('data-i18n-aria'), n.getAttribute('aria-label') || '');
    n.setAttribute('aria-label', v);
    n.setAttribute('title', v);
  });
}
export function lock(on: boolean) { document.documentElement.classList.toggle('kc-lock', on); }

/* Cookie consent: { v, pref, media, at } in localStorage "kc-consent".
   Necessary storage (language, theme, this choice) is always on. */
var CONSENT = 'kc-consent';
export function consent() {
  try { var c = JSON.parse(localStorage.getItem(CONSENT) || 'null'); return c && c.v === 1 ? c : null; } catch (e) { return null; }
}
export function allowed(kind: 'pref' | 'media') { var c = consent(); return !!(c && c[kind]); }
export function saveConsent(pref: boolean, media: boolean) {
  try { localStorage.setItem(CONSENT, JSON.stringify({ v: 1, pref: !!pref, media: !!media, at: new Date().toISOString() })); } catch (e) { }
  if (!pref) {
    try { ['kc-music', 'kc-bughunt-best', 'kc-snake-best'].forEach(function (k) { localStorage.removeItem(k); }); sessionStorage.removeItem('kc-music-time'); } catch (e) { }
  }
  document.dispatchEvent(new CustomEvent('kc:consent', { detail: consent() }));
}
