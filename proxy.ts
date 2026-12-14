// Runs before every request. Public pages are served at clean addresses: kitten-code.com/, /trust,
// /services/service-erp, /demo/qr-ordering. Old addresses (index.html, *.html, folder/ with a trailing slash)
// are sent to the clean one with a permanent redirect, keeping ?query (and the browser keeps #hash),
// so links and QR codes printed before the change still work.
// The back office is static HTML in public/back-office/. Its pages show only "/" in the address bar
// (assets/js/bo/core/hide-url.js); when such a page is reloaded the browser asks for "/", and the
// short-lived kc_bo_back cookie it left says which back-office page to reopen.
import { NextResponse, type NextRequest } from 'next/server';

function clean(pathname: string): string | null {
  if (pathname.startsWith('/back-office/') || pathname.startsWith('/assets/')) return null;
  let p = pathname;
  if (p.endsWith('/index.html')) p = p.slice(0, -'index.html'.length);
  else if (p.endsWith('.html')) p = p.slice(0, -'.html'.length);
  if (p.length > 1 && p.endsWith('/')) p = p.replace(/\/+$/, '') || '/';
  return p === pathname ? null : p;
}

// Public pages live in app/[lang]. English is served at the plain address: /services is rendered from
// /en/services without the address changing, and /en/services itself goes back to /services. Thai, Chinese,
// Japanese and Korean have their own addresses (/th/services) and pass straight through.
const OTHER = /^\/(th|zh|ja|ko)(\/|$)/;
const OWN = /^\/(card|cv|folio)$/; // share pages: one address, not part of the language versions
function byLanguage(request: NextRequest) {
  const p = request.nextUrl.pathname;
  // files (sitemap.xml, robots.txt, llms.txt, images) are served as they are
  if (OTHER.test(p) || OWN.test(p) || /\.[a-z0-9]+$/i.test(p)) return NextResponse.next();
  if (p === '/en' || p.startsWith('/en/')) {
    return NextResponse.redirect(new URL((p.slice(3) || '/') + request.nextUrl.search, request.url), 308);
  }
  const url = request.nextUrl.clone();
  url.pathname = p === '/' ? '/en' : '/en' + p;
  return NextResponse.rewrite(url);
}

// Only a page inside the back office, written as a plain path (no other site, no "..").
const BACK = /^\/back-office\/[a-z0-9-]+\.html(\?[^#\s]*)?(#[\w:-]*)?$/i;

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === '/' && request.method === 'GET') {
    const back = request.cookies.get('kc_bo_back');
    let to = '';
    try { to = back ? decodeURIComponent(back.value) : ''; } catch (e) { to = ''; }
    // Only for a reload (browsers send Cache-Control: max-age=0 or no-cache then), so typing the
    // domain right after leaving the back office still opens the home page.
    const reload = /max-age=0|no-cache/.test(request.headers.get('cache-control') || '');
    if (to && reload && BACK.test(to) && request.headers.get('sec-fetch-dest') !== 'iframe') {
      const res = NextResponse.redirect(new URL(to, request.url), 307);
      res.headers.set('Cache-Control', 'no-store');
      res.cookies.set('kc_bo_back', '', { path: '/', maxAge: 0 });
      return res;
    }
  }
  const to = clean(request.nextUrl.pathname);
  if (to === null) return byLanguage(request);
  // Build the address by hand: NextURL would add or drop slashes when it is turned back into text.
  return NextResponse.redirect(new URL(to + request.nextUrl.search, request.url), 308);
}

// Every address except Next.js's own files, the static assets and the back office.
export const config = { matcher: ['/((?!_next/|assets/|back-office/|favicon\\.ico).*)'] };
