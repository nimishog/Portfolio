// Serves dist/ the way Vercel does here: clean URLs and a real 404 page.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.pdf': 'application/pdf' };
createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  for (const f of path === '/' ? ['index.html'] : [path, `${path}.html`]) {
    try {
      const body = await readFile(join('dist', f));
      return res.writeHead(200, { 'Content-Type': types[extname(f)] || 'application/octet-stream' }).end(body);
    } catch {}
  }
  res.writeHead(404, { 'Content-Type': 'text/html' }).end(await readFile('dist/404.html'));
}).listen(4327, '127.0.0.1');
