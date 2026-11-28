import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const pages = JSON.parse(fs.readFileSync(path.join(root, 'src/content/legacy-pages.json'), 'utf8'));
const routes = JSON.parse(fs.readFileSync(path.join(root, 'src/content/legacy-routes.json'), 'utf8'));
for (const required of ['/', '/trust', '/back-office/back-office', '/back-office/login', '/back-office/dashboard', '/services/service-web-app', '/team-profile/profile-ceo', '/card']) {
  assert.ok(pages[required], `Missing required route ${required}`);
}
for (const [route, page] of Object.entries(pages)) {
  assert.ok(!route.endsWith('.html'), `Legacy extension in route ${route}`);
  assert.doesNotMatch(page.html, /\b(?:href|src|action|data-src)=(["'])[^"']+\.html(?:[?#]|\1)/i, `Unconverted HTML URL in ${route}`);
}
assert.ok(routes.length === Object.keys(pages).length, 'Route manifest and page manifest do not match');
assert.ok(!routes.some(({ route }) => route.startsWith('/design-preview')), 'Design previews must not be published');

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.git', '.next', 'out'].includes(entry.name)) continue;
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(file);
    else if (entry.isFile() && entry.name.toLowerCase().endsWith('.html')) {
      throw new Error(`HTML source file remains: ${path.relative(root, file)}`);
    }
  }
}
walk(root);
console.log(`Verified ${routes.length} clean Next.js routes and no legacy HTML source files.`);
