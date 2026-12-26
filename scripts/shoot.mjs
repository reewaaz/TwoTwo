import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = path.resolve(import.meta.dirname, '..', '.shots');
fs.mkdirSync(OUT, { recursive: true });
const URL = process.env.SQUABBLE_URL || 'http://localhost:5173/';

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu', '--font-render-hinting=none', '--force-device-scale-factor=1'],
});

async function shot(page, name, opts = {}) {
  const fullPage = opts.fullPage ?? false;
  await new Promise((r) => setTimeout(r, opts.wait ?? 350));
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage });
  console.log('shot', name);
}

async function newPage(width, height, scale = 2) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: scale, isMobile: width < 600, hasTouch: width < 600 });
  await page.goto(URL, { waitUntil: 'networkidle0' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  return page;
}

const mode = process.argv[2] || 'welcome';

if (mode === 'welcome') {
  const d = await newPage(1440, 1000, 1);
  await shot(d, 'welcome-desktop');
  await d.close();
  const m = await newPage(390, 844, 2);
  await shot(m, 'welcome-mobile');
  await shot(m, 'welcome-mobile-full', { fullPage: true });
  await m.close();
}

if (mode === 'home') {
  const d = await newPage(1440, 1000, 1);
  await d.click('button[type=submit]');
  await new Promise((r) => setTimeout(r, 500));
  await shot(d, 'home-desktop');
  await shot(d, 'home-desktop-full', { fullPage: true, wait: 100 });
  await d.close();
  const m = await newPage(390, 844, 2);
  await m.click('button[type=submit]');
  await new Promise((r) => setTimeout(r, 500));
  await shot(m, 'home-mobile');
  await shot(m, 'home-mobile-full', { fullPage: true, wait: 100 });
  await m.close();
}

if (mode === 'briefing') {
  const d = await newPage(1440, 1000, 1);
  await d.click('button[type=submit]');
  await new Promise((r) => setTimeout(r, 400));
  await d.evaluate(() => document.querySelectorAll('.game-card')[1].click());
  await shot(d, 'briefing-desktop', { wait: 500 });
  await shot(d, 'briefing-desktop-full', { fullPage: true, wait: 100 });
  await d.close();
  const m = await newPage(390, 844, 2);
  await m.click('button[type=submit]');
  await new Promise((r) => setTimeout(r, 400));
  await m.evaluate(() => document.querySelectorAll('.game-card')[1].click());
  await shot(m, 'briefing-mobile', { wait: 500 });
  await shot(m, 'briefing-mobile-full', { fullPage: true, wait: 100 });
  await m.close();
}

await browser.close();
