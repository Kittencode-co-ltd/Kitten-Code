'use client';
// The language provider. English is part of the page script (it is every other language's fallback); each
// other language's dictionary is its own script file, loaded only on that language's pages and then cached
// by the browser. On the server the page waits for it, so the HTML arrives already translated.
import { use, type ReactNode } from 'react';
import { EN_DICT, type I18nGroup } from '../en';
import { I18nProvider } from '../i18n';
import type { Lang } from '../langs';

const LOAD: Record<Exclude<Lang, 'en'>, () => Promise<{ default: unknown }>> = {
  th: () => import('../../../assets/i18n/th.json'),
  zh: () => import('../../../assets/i18n/zh.json'),
  ja: () => import('../../../assets/i18n/ja.json'),
  ko: () => import('../../../assets/i18n/ko.json'),
};
const loading = new Map<Lang, Promise<I18nGroup>>();
function load(lang: Exclude<Lang, 'en'>): Promise<I18nGroup> {
  let p = loading.get(lang);
  if (!p) loading.set(lang, (p = LOAD[lang]().then((m) => m.default as I18nGroup)));
  return p;
}

export default function Dict({ lang, children }: { lang: Lang; children?: ReactNode }) {
  const dict = lang === 'en' ? EN_DICT : use(load(lang));
  return <I18nProvider lang={lang} dict={dict}>{children}</I18nProvider>;
}
