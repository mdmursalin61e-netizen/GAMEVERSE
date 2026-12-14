import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dist = path.join(root, 'dist');
fs.mkdirSync(dist, { recursive: true });

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

copyDir(path.join(root, 'src'), path.join(dist, 'src'));
copyDir(path.join(root, 'public'), path.join(dist, 'public'));
for (const file of ['manifest.webmanifest', 'sw.js']) {
  const source = path.join(root, 'public', file);
  if (fs.existsSync(source)) fs.copyFileSync(source, path.join(dist, file));
}
if (fs.existsSync(path.join(root, 'index.html'))) {
  fs.copyFileSync(path.join(root, 'index.html'), path.join(dist, 'index.html'));
}
console.log('GAMEVERSE production files created in ./dist');