// KITTEN CODE on Next.js. Public pages are React routes in app/; the back office and assets are
// copied into public/ (next/site.mjs). proxy.ts redirects old .html addresses to the clean ones.
// Security headers live here (they used to be in vercel.json) so `next start` serves the same ones as Vercel.
import type { NextConfig } from 'next';

// The back office and the shared card / portfolio / CV pages: only the scripts and services they use.
const APP_CSP = "default-src 'self'; script-src 'self' 'unsafe-inline' https://www.gstatic.com https://cdnjs.cloudflare.com https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com https://cdn.jsdelivr.net; font-src 'self' data: https://fonts.gstatic.com https://cdnjs.cloudflare.com https://cdn.jsdelivr.net; img-src 'self' data: blob: https:; media-src 'self' blob: data:; connect-src 'self' https://*.googleapis.com https://*.firebaseio.com wss://*.firebaseio.com https://www.gstatic.com https://cdnjs.cloudflare.com https://cdn.jsdelivr.net; worker-src 'self' blob:; frame-src 'self' https://*.firebaseapp.com; frame-ancestors 'self'; form-action 'self'; base-uri 'self'; object-src 'none'; upgrade-insecure-requests";
// Every page: may not be framed by another site, no plugins, no <base> or form posts to other sites.
const SITE_CSP = "frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'";
const prod = process.env.NODE_ENV === 'production'; // `next dev` needs eval for hot reload, so the full CSP is for builds only

type Header = { key: string; value: string };

const common: Header[] = [
  { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'geolocation=(), microphone=(), camera=(), payment=(), usb=(), interest-cohort=()' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Content-Security-Policy', value: SITE_CSP }
];
const app = (extra: Header[] = []): Header[] => [
  ...(prod ? [{ key: 'Content-Security-Policy', value: APP_CSP }] : []),
  { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
  ...extra
];

const config: NextConfig = {
  poweredByHeader: false,
  // next/image: serve AVIF where the browser takes it (smallest), else WebP
  images: { formats: ['image/avif', 'image/webp'] },
  // Hide the round Next.js badge that `next dev` puts in the corner, so local pages look like the live site.
  devIndicators: false,
  // proxy.ts handles trailing slashes itself (it leaves /back-office/ alone).
  skipTrailingSlashRedirect: true,
  async headers() {
    return [
      { source: '/:path*', headers: common },
      { source: '/back-office/:path*', headers: app([{ key: 'Cache-Control', value: 'no-store' }]) },
      { source: '/(card|cv|folio)', headers: app() }
    ];
  }
};

export default config;
