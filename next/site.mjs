// @ts-check
// Next.js serves static files only from public/. The back office (plain HTML/JS) and the shared assets
// (CSS, images, i18n JSON) are kept at the repository root and copied there before `next dev` /
// `next build`. The back office's Bootstrap comes from node_modules (VENDOR below), the same npm copy the
// public pages bundle, so there is one version of it in the repository. public/ is generated: edit the files at the root, never inside public/.
// Every public page is a React route in app/; see docs/nextjs-migration.md.
import { cpSync, rmSync, mkdirSync, existsSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, extname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'public');

// Same list as the .vercelignore allowlist (besides the Next.js app itself).
export const SITE = ['assets', 'back-office', 'sitemap.xml', 'robots.txt', 'llms.txt', 'favicon.ico'];

// Files under assets/ that Next bundles itself (imported in app/), so public/ needs no copy of them.
const BUNDLED = ['assets/css/main.css', 'assets/css/demo.css'].map((f) => join(ROOT, f));

// npm files the back office loads with <link>/<script> from /assets/vendor/… : [from node_modules, to public/assets/vendor]
const VENDOR = [
  ['bootstrap/dist/css/bootstrap.min.css', 'bootstrap/css/bootstrap.min.css'],
  ['bootstrap/dist/css/bootstrap.min.css.map', 'bootstrap/css/bootstrap.min.css.map'],
  ['bootstrap/dist/js/bootstrap.bundle.min.js', 'bootstrap/js/bootstrap.bundle.min.js'],
  ['bootstrap/dist/js/bootstrap.bundle.min.js.map', 'bootstrap/js/bootstrap.bundle.min.js.map'],
  ['bootstrap-icons/font/bootstrap-icons.css', 'bootstrap-icons/bootstrap-icons.css'],
  ['bootstrap-icons/font/fonts', 'bootstrap-icons/fonts']
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });
  let n = 0;
  for (const item of SITE) {
    const from = join(ROOT, item);
    if (!existsSync(from)) { console.warn('[site] missing, skipped:', item); continue; }
    cpSync(from, join(OUT, item), { recursive: true, filter: (src) => !BUNDLED.includes(src) && !src.endsWith('.d.ts') });
    n++;
  }
  for (const [from, to] of VENDOR) cpSync(join(ROOT, 'node_modules', from), join(OUT, 'assets/vendor', to), { recursive: true });
  // the photo list of each team member's slider (assets/img/portfolio/Port-*/files.json, read by
  // PortfolioWrapper): written here, so adding or removing a photo needs no extra step
  const PHOTOS = join(OUT, 'assets/img/portfolio');
  const IMG = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg', '.bmp'];
  for (const d of readdirSync(PHOTOS, { withFileTypes: true })) {
    if (!d.isDirectory() || !d.name.startsWith('Port-')) continue;
    const files = readdirSync(join(PHOTOS, d.name))
      .filter((f) => IMG.includes(extname(f).toLowerCase()))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
    writeFileSync(join(PHOTOS, d.name, 'files.json'), JSON.stringify(files));
  }
  console.log(`[site] copied ${n} entries and ${VENDOR.length} npm files into public/`);
}
