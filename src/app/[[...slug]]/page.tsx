import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import LegacyPage, { type LegacyScript } from '../legacy-page';
import pages from '../../content/legacy-pages.json';

type PageData = { sourcePath: string; html: string };
const pageMap = pages as Record<string, PageData>;
export function generateStaticParams() {
  return Object.keys(pageMap).filter((route) => !route.startsWith('/back-office/')).map((route) => ({ slug: route === '/' ? [] : route.slice(1).split('/') }));
}

function normalizeRoute(slug?: string[]) {
  return slug?.length ? `/${slug.join('/')}` : '/';
}

function readAttrs(source: string) {
  const attrs: Record<string, string | true> = {};
  for (const match of source.matchAll(/([^\s=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
    const key = match[1].toLowerCase();
    const value = match[2] ?? match[3] ?? match[4];
    attrs[key] = value === undefined ? true : value;
  }
  return attrs;
}

function sourceParts(html: string) {
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? '';
  const htmlLang = html.match(/<html\b[^>]*\blang=["']([^"']+)["']/i)?.[1] ?? 'th';
  const bodyMatch = html.match(/<body\b([^>]*)>([\s\S]*?)<\/body>/i);
  const bodyAttrs = bodyMatch ? readAttrs(bodyMatch[1]) : {};
  const scripts: LegacyScript[] = [];
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    const attrs = readAttrs(match[1]);
    const type = typeof attrs.type === 'string' ? attrs.type.toLowerCase() : '';
    if (type === 'application/ld+json' || type === 'application/json' || type === 'application/manifest+json') continue;
    scripts.push({ attrs, code: match[2] });
  }
  const bodyHtml = (bodyMatch?.[2] ?? html)
    .replace(/<script\b([^>]*)>[\s\S]*?<\/script\s*>/gi, (tag, attrText: string) => {
      return /type\s*=\s*["'](?:application\/(?:ld\+json|json)|application\/manifest\+json)["']/i.test(attrText) ? tag : '';
    });
  const links = [...head.matchAll(/<link\b[^>]*>/gi)].map((match) => readAttrs(match[0].replace(/^<link\s*/i, '').replace(/\s*\/?\s*>$/, '')));
  const metas = [...head.matchAll(/<meta\b[^>]*>/gi)].map((match) => readAttrs(match[0].replace(/^<meta\s*/i, '').replace(/\s*\/?\s*>$/, '')))
    .filter((attrs) => {
      const name = typeof attrs.name === 'string' ? attrs.name.toLowerCase() : '';
      const property = typeof attrs.property === 'string' ? attrs.property.toLowerCase() : '';
      const equiv = typeof attrs['http-equiv'] === 'string' ? attrs['http-equiv'].toLowerCase() : '';
      return !attrs.charset && name !== 'viewport' && name !== 'description' && name !== 'robots' && name !== 'referrer'
        && !['og:title', 'og:description', 'og:url'].includes(property) && equiv !== 'content-security-policy';
    });
  const inlineStyles = [...head.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi)].map((match) => match[1]);
  const jsonLd = [...head.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)]
    .filter((match) => /type\s*=\s*["']application\/ld\+json["']/i.test(match[1]))
    .map((match) => match[2]);
  const firstImage = bodyHtml.match(/<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i)?.[1];
  return { bodyHtml, bodyAttrs, scripts, links, metas, inlineStyles, jsonLd, firstImage, htmlLang };
}

function titleOf(html: string) {
  const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? 'KITTEN CODE Co.,Ltd.';
  return title.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').trim();
}

function metaContent(html: string, name: string) {
  const metas = html.match(/<meta\b[^>]*>/gi) ?? [];
  const tag = metas.find((item) => new RegExp(`(?:name|property)=["']${name}["']`, 'i').test(item));
  return tag?.match(/\bcontent=["']([^"']*)["']/i)?.[1];
}

export async function generateMetadata({ params }: { params: Promise<{ slug?: string[] }> }): Promise<Metadata> {
  const { slug } = await params;
  const route = normalizeRoute(slug);
  const page = pageMap[route];
  if (!page) return { title: 'ไม่พบหน้า | KITTEN CODE' };
  const canonical = route === '/' ? '/' : `${route}/`;
  const description = metaContent(page.html, 'description');
  const robots = metaContent(page.html, 'robots');
  return {
    title: titleOf(page.html),
    description,
    alternates: { canonical },
    robots: robots?.includes('noindex') ? { index: false, follow: false } : undefined,
    openGraph: { title: titleOf(page.html), description, url: canonical, type: 'website' },
  };
}

export default async function Page({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug } = await params;
  const route = normalizeRoute(slug);
  const page = pageMap[route];
  if (!page) notFound();
  const parts = sourceParts(page.html);
  const attr = (attrs: Record<string, string | true>, key: string) => attrs[key.toLowerCase()];
  const baseHref = route === '/back-office' || route.startsWith('/back-office/') ? '/back-office/' : '/';
  return (
    <>
      <meta httpEquiv="Content-Security-Policy" content="object-src 'none'; base-uri 'self'; form-action 'self' https:" />
      <meta name="referrer" content="strict-origin-when-cross-origin" />
      <base href={baseHref} />
      {parts.links.map((attrs, index) => {
        const rel = attr(attrs, 'rel');
        const href = attr(attrs, 'href');
        if (typeof rel !== 'string' || typeof href !== 'string') return null;
        const props: Record<string, unknown> = { key: `${rel}-${href}-${index}`, rel, href };
        const as = attr(attrs, 'as');
        if (typeof as === 'string') props.as = as;
        const cross = attr(attrs, 'crossorigin');
        if (cross !== undefined) props.crossOrigin = cross === true ? '' : cross;
        return <link {...props} />;
      })}
      {parts.metas.map((attrs, index) => {
        const props: Record<string, unknown> = {};
        for (const [key, value] of Object.entries(attrs)) props[key === 'http-equiv' ? 'httpEquiv' : key] = value;
        return <meta key={`meta-${index}`} {...(props as React.MetaHTMLAttributes<HTMLMetaElement>)} />;
      })}
      {parts.inlineStyles.map((css, index) => <style key={`style-${index}`} dangerouslySetInnerHTML={{ __html: css }} />)}
      {parts.jsonLd.map((json, index) => <script key={`jsonld-${index}`} type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />)}
      {route === '/' && <link rel="preload" as="image" href="/assets/img/hero-bg.jpg" fetchPriority="high" />}
      {route !== '/' && parts.firstImage && !/^(?:data:|https?:\/\/)/i.test(parts.firstImage) && <link rel="preload" as="image" href={parts.firstImage} fetchPriority="high" />}
      <LegacyPage bodyHtml={parts.bodyHtml} bodyAttrs={parts.bodyAttrs} scripts={parts.scripts} htmlLang={parts.htmlLang} />
    </>
  );
}
