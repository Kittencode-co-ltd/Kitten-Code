import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const routeRows = JSON.parse(fs.readFileSync(path.join(root, 'src/content/legacy-routes.json'), 'utf8'));
const redirects = routeRows
  .map(({ route, sourcePath }) => ({
    source: `/${sourcePath}`,
    destination: route === '/' ? '/' : `${route}/`,
    permanent: true,
  }));
const configPath = path.join(root, 'vercel.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
config.redirects = redirects;
fs.writeFileSync(configPath, `${JSON.stringify(config, null, 2)}\n`);
