// The languages each public page is published in. English is served at the plain address (/services),
// the others under their code (/th/services); proxy.ts maps the plain address to app/[lang] with lang = en.
export const LANG_CODES = ['en', 'th', 'zh', 'ja', 'ko'] as const;
export type Lang = (typeof LANG_CODES)[number];
/** the language menu: code, short label, own name, <html lang> */
export const LANGS: readonly { code: Lang; label: string; name: string; html: string }[] = [
  { code: 'th', label: 'TH', name: 'ไทย', html: 'th' },
  { code: 'en', label: 'EN', name: 'English', html: 'en' },
  { code: 'zh', label: '中', name: '简体中文', html: 'zh-Hans' },
  { code: 'ja', label: '日', name: '日本語', html: 'ja' },
  { code: 'ko', label: '한', name: '한국어', html: 'ko' }
];
export const isLang = (x: unknown): x is Lang => typeof x === 'string' && (LANG_CODES as readonly string[]).includes(x);

/** a site address in a language: /services → /th/services, / → /th, /#contact → /th#contact */
export function langHref(lang: Lang | null | undefined, href: string): string {
  if (!lang || lang === 'en' || !href.startsWith('/') || href.startsWith('//')) return href;
  if (/^\/(assets|back-office|_next|card|cv|folio)(\/|\?|#|$)/.test(href)) return href;
  if (href === '/') return '/' + lang;
  if (href.startsWith('/#') || href.startsWith('/?')) return '/' + lang + href.slice(1);
  return '/' + lang + href;
}

/** the same address with the language taken off: /th/services → /services, /th → / */
export function stripLang(path: string): string {
  const m = path.match(/^\/(th|zh|ja|ko|en)(?=\/|$)/);
  if (!m) return path;
  return path.slice(m[0].length) || '/';
}

/** the params every [lang] route builds */
export const langParams = () => LANG_CODES.map((lang) => ({ lang }));
