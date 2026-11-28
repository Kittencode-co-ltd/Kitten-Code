import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const routeRows = JSON.parse(fs.readFileSync(path.join(root, 'src/content/legacy-routes.json'), 'utf8'));
const publicRoutes = routeRows
  .map(({ route }) => route)
  .filter((route) => route === '/' || route === '/trust' || route.startsWith('/services/') || (route.startsWith('/team-profile/') && !route.includes('/drop_member/')));
const rows = publicRoutes.map((route) => `  <url><loc>https://kitten-code.com${route === '/' ? '/' : `${route}/`}</loc></url>`).join('\n');
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows}\n</urlset>\n`);
fs.mkdirSync(path.join(root, 'public'), { recursive: true });
fs.copyFileSync(path.join(root, 'sitemap.xml'), path.join(root, 'public', 'sitemap.xml'));
