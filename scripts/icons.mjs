import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const iconSvg = fs.readFileSync(path.join(root, 'public', 'icon.svg'), 'utf8');
const inner = iconSvg
  .replace(/^[\s\S]*?<svg[^>]*>/, '')
  .replace(/<\/svg>\s*$/, '')
  .replace(/<rect width="512" height="512" rx="118" fill="url\(#bg\)"\/>/, '');

const outDir = path.join(root, 'public', 'icons');
fs.mkdirSync(outDir, { recursive: true });

for (const size of [192, 512]) {
  await sharp(Buffer.from(iconSvg), { density: 300 })
    .resize(size, size)
    .png()
    .toFile(path.join(outDir, `icon-${size}.png`));
}

// Maskable / Apple: full-bleed gradient with the blobs pulled inside the safe zone.
const fullBleed = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="20" y1="10" x2="500" y2="510" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#955CFF"/>
      <stop offset="0.5" stop-color="#5A25DD"/>
      <stop offset="1" stop-color="#290B63"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" fill="url(#bg)"/>
  <g transform="translate(256 256) scale(0.76) translate(-256 -256)">
    ${inner}
  </g>
</svg>`;

await sharp(Buffer.from(fullBleed), { density: 300 })
  .resize(512, 512)
  .png()
  .toFile(path.join(outDir, 'maskable-512.png'));

await sharp(Buffer.from(fullBleed), { density: 300 })
  .resize(180, 180)
  .png()
  .toFile(path.join(outDir, 'apple-touch-icon.png'));

console.log('Squabble icons written to', outDir);
