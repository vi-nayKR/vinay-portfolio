import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

// Copy public/ assets directly into dist root (Cloudflare Workers static assets convention)
const publicDir = path.join(root, 'public');
if (fs.existsSync(publicDir)) {
  fs.cpSync(publicDir, distDir, { recursive: true });
}

// Copy index.html and src/
fs.copyFileSync(path.join(root, 'index.html'), path.join(distDir, 'index.html'));
fs.cpSync(path.join(root, 'src'), path.join(distDir, 'src'), { recursive: true });

console.log('Built static vanilla JS portfolio into dist/');
