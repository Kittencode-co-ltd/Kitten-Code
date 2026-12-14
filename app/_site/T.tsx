'use client';
// Translated pieces for server-rendered templates: the server passes the English text, the browser swaps in
// the visitor's language. <T k="key" as="h1" fb="English">, <TImg altKey="key" alt="English" …>, <TList>.
import Image, { type ImageProps } from 'next/image';
import type { AnchorHTMLAttributes, ElementType } from 'react';
import { useHref, useI18n } from './i18n';
export { I18nList as TList } from './i18n';

export function T({ k, fb = '', as: Tag = 'span', ...rest }: { k: string; fb?: string; as?: ElementType } & Record<string, unknown>) {
  const { tx } = useI18n();
  const h = useHref();
  if (typeof rest.href === 'string') rest.href = h(rest.href);
  return <Tag data-i18n={k} {...rest}>{tx(k, fb)}</Tag>;
}

/** a link to a site page in the page's language (for server templates; client code uses useHref) */
export function A({ href, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const h = useHref();
  return <a href={h(href)} {...rest} />;
}

/** a next/image whose alt text follows the visitor's language */
export function TImg({ altKey, alt = '', ...rest }: { altKey: string; alt?: string } & Omit<ImageProps, 'alt'>) {
  const { s } = useI18n();
  return <Image {...rest} alt={s(altKey, alt)} data-i18n-alt={altKey} />;
}
