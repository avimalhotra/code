import { createServer } from 'node:http';
import { cp, mkdir, readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const pageFiles = ['index.html', 'styles.css', 'script.js'];
const assetDir = 'public/assets';
const assets = (await readdir(assetDir)).filter(file => /^[a-f0-9]+\.webp$/.test(file));
const files = [...pageFiles, ...assets.map(asset => `${assetDir}/${asset}`)];

if (process.argv[2] === 'serve') {
  const root = process.argv[3] === 'dist' ? 'dist' : '.';
  const allowed = new Set(files);
  const types = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', webp: 'image/webp' };
  const flag = process.argv.indexOf('--port');
  const port = Number(flag !== -1 ? process.argv[flag + 1] : process.env.PORT || 8443);
  createServer(async (request, response) => {
    const path = request.url.split('?')[0].slice(1) || 'index.html';
    if (!allowed.has(path)) {
      response.writeHead(404).end('Not found');
      return;
    }
    try {
      const body = await readFile(join(root, path));
      response.writeHead(200, { 'Content-Type': types[path.split('.').at(-1)], 'Cache-Control': 'no-cache' });
      response.end(request.method === 'HEAD' ? undefined : body);
    } catch {
      response.writeHead(404).end('Not found');
    }
  }).listen(port, '0.0.0.0', () => console.log(`Static page available on port ${port}`));
} else {
  await mkdir(join('dist', assetDir), { recursive: true });
  await Promise.all(files.map(path => cp(path, join('dist', path))));
  console.log(`Built ${files.length} static files into dist/`);
}
