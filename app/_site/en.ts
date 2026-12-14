// English strings for server-rendered fallbacks (the text a page shows before the visitor's language loads).
import EN from '/assets/i18n/en.json';

/** what assets/i18n/<lang>.json holds: text, lists of text, and groups of both */
export type I18nValue = string | number | boolean | null | I18nValue[] | I18nGroup;
export type I18nGroup = { [key: string]: I18nValue };

/** a value in a language file by dotted path ("nav.home"), or undefined */
export function lookup(dict: I18nGroup, path: string): I18nValue | undefined {
  let v: I18nValue | undefined = dict;
  for (const k of String(path).split('.')) {
    v = v != null && typeof v === 'object' && !Array.isArray(v) ? v[k] : undefined;
  }
  return v;
}
export const EN_DICT = EN as I18nGroup;
/** English text by dotted path ("nav.home"); '' when there is none */
export function en(path: string): string {
  const v = lookup(EN_DICT, path);
  return v == null || typeof v === 'object' ? '' : String(v);
}
/** an English list ("services.list.erp.features") */
export function enList(path: string): string[] {
  const v = lookup(EN_DICT, path);
  return Array.isArray(v) ? v.map(String) : [];
}
/** an English group ("demo.common"), to read several keys from */
export function enGroup(path: string): I18nGroup {
  const v = lookup(EN_DICT, path);
  return v != null && typeof v === 'object' && !Array.isArray(v) ? v : {};
}
/** a dictionary value as page text (React escapes it when it renders) */
export const text = (s: unknown): string => String(s ?? '');
/** English text for a key: the page's fallback before the visitor's language loads */
export const fb = (path: string): string => en(path);

// URL-encode like Python's urllib.parse.quote (keeps "/"), so mailto subjects match the old pages
export function quote(s: string): string {
  return encodeURIComponent(s).replace(/[!'()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase()).replace(/%2F/g, '/');
}
