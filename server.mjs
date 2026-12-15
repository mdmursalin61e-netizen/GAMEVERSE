import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const port = Number(process.env.PORT || 5190);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json; charset=utf-8'
};

const server = http.createServer((req, res) => {
  const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const rel = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '');
  const list = [
    path.join(root, rel),
    path.join(root, 'dist', rel),
    path.join(root, 'public', rel)
  ];

  let target = null;
  for (const item of list) {
    if (fs.existsSync(item) && fs.statSync(item).isFile()) {
      target = item;
      break;
    }
  }
  if (!target) target = path.join(root, 'index.html');

  const ext = path.extname(target).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(target).pipe(res);
});

server.listen(port, '0.0.0.0', () => {
  console.log(`GAMEVERSE master server running at http://localhost:${port}`);
});