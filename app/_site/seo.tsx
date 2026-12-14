// SEO for every public page, from app/_site/data/seo.json (written by scripts/seo.py).
import type { Metadata } from 'next';
import data from './data/seo.json';
import { isLang, LANG_CODES, LANGS, type Lang } from './langs';

// One page's entry in seo.json.
export type SeoPage = {
  title: string;
  description: string;
  robots: string;
  url: string;
  ogType?: string;
  image?: string;
  ld?: unknown;
};
// links: the footer's no-JavaScript site map
export type SiteLink = { name: string; href: string };
// langs: each other language's [title, description] per page
type SeoData = { pages: Record<string, SeoPage>; langs: Record<string, Record<string, [string, string]>>; links: SiteLink[] } & Record<string, unknown>;

/** what a page under app/[lang] receives */
export type LangProps = { params: Promise<{ lang: string }> };

export const SEO = data as unknown as SeoData;

export function seoPage(rel: string): SeoPage {
  const p = SEO.pages[rel];
  if (!p) throw new Error('No SEO entry for ' + rel + ': add it to scripts/seo.py and re-run it');
  return p;
}

const BASE = 'https://kitten-code.com/';
const OG_LOCALE: Record<Lang, string> = { en: 'en_US', th: 'th_TH', zh: 'zh_CN', ja: 'ja_JP', ko: 'ko_KR' };
const hreflang = (l: Lang) => LANGS.find((x) => x.code === l)?.html || l;

/** a full page address in another language: https://kitten-code.com/services → …/th/services */
export function langUrl(url: string, lang: Lang): string {
  if (lang === 'en' || !url.startsWith(BASE)) return url;
  const rest = url.slice(BASE.length);
  return BASE + lang + (rest ? '/' + rest : '');
}

/** the page's entry in that language: its own title, description and address */
function inLang(rel: string, lang: Lang): SeoPage {
  const p = seoPage(rel);
  if (lang === 'en') return p;
  const t = SEO.langs[lang]?.[rel];
  return { ...p, url: langUrl(p.url, lang), ...(t ? { title: t[0], description: t[1] } : {}) };
}

// Next.js metadata: title, description, robots, canonical, language versions, Open Graph and Twitter card.
export function metadataFor(rel: string, language: string = 'en'): Metadata {
  const lang: Lang = isLang(language) ? language : 'en';
  const en = seoPage(rel), p = inLang(rel, lang);
  const meta: Metadata = { title: p.title, description: p.description, robots: p.robots };
  if (p.robots.startsWith('index')) {
    const languages: Record<string, string> = {};
    for (const l of LANG_CODES) languages[hreflang(l)] = langUrl(en.url, l);
    languages['x-default'] = en.url;
    meta.alternates = { canonical: p.url, languages };
    meta.openGraph = {
      type: p.ogType as 'website', siteName: 'KITTEN CODE', title: p.title, description: p.description, url: p.url,
      images: p.image ? [p.image] : [], locale: OG_LOCALE[lang], alternateLocale: LANG_CODES.filter((l) => l !== lang).map((l) => OG_LOCALE[l])
    };
    meta.twitter = { card: 'summary_large_image', title: p.title, description: p.description, images: p.image ? [p.image] : [] };
  }
  return meta;
}

// Structured data (schema.org JSON-LD). In another language the page's links (url, breadcrumb items) point
// at that language's pages and the page itself says which language it is in; ids (@id) stay the same.
const PAGE_URLS = new Set(Object.values(SEO.pages).map((p) => p.url));
function localize(node: unknown, lang: Lang, page: SeoPage, en: SeoPage): unknown {
  if (Array.isArray(node)) return node.map((x) => localize(x, lang, page, en));
  if (!node || typeof node !== 'object') return node;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
    if ((k === 'url' || k === 'item') && typeof v === 'string') {
      const [u, hash] = v.split('#');
      out[k] = PAGE_URLS.has(u) ? langUrl(u, lang) + (hash !== undefined ? '#' + hash : '') : v;
    } else out[k] = localize(v, lang, page, en);
  }
  if (out.url === page.url && typeof out['@type'] === 'string' && /Page$/.test(out['@type'])) {
    out.inLanguage = hreflang(lang);
    if (out.name === en.title) out.name = page.title;
    if (out.description === en.description) out.description = page.description;
  }
  return out;
}

export function JsonLd({ rel, lang = 'en' }: { rel: string; lang?: string }) {
  const en = seoPage(rel);
  if (!en.ld) return null;
  const l: Lang = isLang(lang) ? lang : 'en';
  const ld = l === 'en' ? en.ld : localize(en.ld, l, inLang(rel, l), en);
  const json = JSON.stringify(ld, null, 2).replace(/<\//g, '<\\/');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
