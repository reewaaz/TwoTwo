/**
 * Generates Squabble launcher icons + splash screens for the Capacitor Android
 * shell from public/icon.svg. Run after `npx cap add android`.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const res = path.join(root, 'android', 'app', 'src', 'main', 'res');
const iconSvg = fs.readFileSync(path.join(root, 'public', 'icon.svg'), 'utf8');

// Foreground-only art: strip the rounded background rect, keep gradients + blobs.
const fgSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <g transform="translate(256 256) scale(0.78) translate(-256 -256)">
    ${iconSvg
      .replace(/^[\s\S]*?<svg[^>]*>/, '')
      .replace(/<\/svg>\s*$/, '')
      .replace(/<rect width="512" height="512" rx="118" fill="url\(#bg\)"\/>/, '')}
  </g>
</svg>`;

const splashSvg = (w, h) => {
  const min = Math.min(w, h);
  const size = Math.round(min * 0.34);
  const half = size / 2;
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <radialGradient id="g1" cx="0.85" cy="0.05" r="0.75">
      <stop offset="0" stop-color="#8f55ff"/>
      <stop offset="0.55" stop-color="#3a177a"/>
      <stop offset="1" stop-color="#14062d"/>
    </radialGradient>
    <radialGradient id="g2" cx="0.1" cy="0.95" r="0.7">
      <stop offset="0" stop-color="#ff4fa8" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#ff4fa8" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#g1)"/>
  <rect width="${w}" height="${h}" fill="url(#g2)"/>
  <image href="data:image/svg+xml;base64,${Buffer.from(iconSvg).toString('base64')}" x="${(w - size) / 2}" y="${(h - size) / 2}" width="${size}" height="${size}"/>
</svg>`;
};

const densities = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };

for (const [density, scale] of Object.entries(densities)) {
  const dir = path.join(res, `mipmap-${density}`);
  if (!fs.existsSync(dir)) continue;
  const legacy = Math.round(48 * scale);
  const round = Math.round(48 * scale);
  const fg = Math.round(108 * scale);

  const iconBuf = await sharp(Buffer.from(iconSvg), { density: 400 }).resize(legacy, legacy).png().toBuffer();
  fs.writeFileSync(path.join(dir, 'ic_launcher.png'), iconBuf);

  const roundMask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${round}" height="${round}"><circle cx="${round / 2}" cy="${round / 2}" r="${round / 2}" fill="#fff"/></svg>`,
  );
  const roundIcon = await sharp(iconBuf)
    .resize(round, round)
    .composite([{ input: roundMask, blend: 'dest-in' }])
    .png()
    .toBuffer();
  fs.writeFileSync(path.join(dir, 'ic_launcher_round.png'), roundIcon);

  const fgBuf = await sharp(Buffer.from(fgSvg), { density: 400 }).resize(fg, fg).png().toBuffer();
  fs.writeFileSync(path.join(dir, 'ic_launcher_foreground.png'), fgBuf);
}

// Splash screens: keep Capacitor's exact dimensions, swap the artwork.
const splashFiles = [];
function collect(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collect(full);
    else if (entry.name === 'splash.png') splashFiles.push(full);
  }
}
collect(res);

for (const file of splashFiles) {
  const meta = await sharp(file).metadata();
  const w = meta.width || 480;
  const h = meta.height || 320;
  await sharp(Buffer.from(splashSvg(w, h)), { density: 200 }).resize(w, h).png().toFile(file);
  console.log('splash', path.relative(res, file), `${w}x${h}`);
}

// Adaptive icon background colour
const bgXml = path.join(res, 'values', 'ic_launcher_background.xml');
if (fs.existsSync(bgXml)) {
  fs.writeFileSync(
    bgXml,
    `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#2E0E6B</color>\n</resources>\n`,
    'utf8',
  );
}

console.log('Android icons + splash screens generated.');
