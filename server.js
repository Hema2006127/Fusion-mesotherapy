/* Tiny static server for local development — no dependencies.
   npm start            → http://localhost:3000        (site)
                          http://localhost:3000/admin.html (admin)
   PORT=8080 npm start  → custom port */
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 3000;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.sql': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8'
};
const BLOCKED = new Set(['server.js', 'package.json', 'package-lock.json']);

http.createServer((req, res) => {
  let urlPath;
  try { urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch (e) { res.writeHead(400); return res.end('Bad request'); }
  if (urlPath === '/' || urlPath === '') urlPath = '/index.html';
  if (urlPath === '/admin') urlPath = '/admin.html';

  const file = path.normalize(path.join(ROOT, urlPath));
  const rel = path.relative(ROOT, file);
  // stay inside the project folder; never serve dotfiles, node_modules or the server itself
  if (rel.startsWith('..') || path.isAbsolute(rel) || rel.split(path.sep).some((p) => p.startsWith('.') || p === 'node_modules') || BLOCKED.has(rel)) {
    res.writeHead(403); return res.end('Forbidden');
  }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    fs.createReadStream(file).pipe(res);
  });
}).listen(PORT, () => {
  console.log('\n  Fusion Mesotherapy is running:\n');
  console.log('  Site   →  http://localhost:' + PORT);
  console.log('  Admin  →  http://localhost:' + PORT + '/admin.html\n');
  console.log('  Press Ctrl+C to stop.\n');
});
