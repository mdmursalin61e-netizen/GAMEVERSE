import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const output = path.join(root, 'dist');

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });
for (const item of ['index.html', 'src', 'public']) {
  fs.cpSync(path.join(root, item), path.join(output, item), { recursive: true });
}
console.log('ডেমো আর্কেডের Production ফাইল ./dist ফোল্ডারে তৈরি হয়েছে');
