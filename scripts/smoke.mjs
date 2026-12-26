/**
 * Squabble smoke test — plays every duel from deal to final score on a mobile
 * viewport with headless Chrome, checks for runtime errors, and saves shots.
 *
 *   node scripts/smoke.mjs            # all games
 *   node scripts/smoke.mjs morph      # one game (id or title)
 *
 * Requires the dev server (npm run dev) or preview server running.
 */
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';

const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const URL = process.env.SQUABBLE_URL || 'http://localhost:5173/';
const OUT = path.resolve(import.meta.dirname, '..', '.shots');
fs.mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu', '--font-render-hinting=none'],
});

const errors = [];

async function newPage(width = 390, height = 844, scale = 2) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: scale, isMobile: width < 600, hasTouch: width < 600 });
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
  });
  await page.goto(URL, { waitUntil: 'networkidle0' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  return page;
}

async function shot(page, name, opts = {}) {
  await sleep(opts.wait ?? 260);
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: opts.fullPage ?? false });
}

async function clickText(page, selector, text, opts = {}) {
  const found = await page.evaluate(
    (sel, txt, exact) => {
      const els = [...document.querySelectorAll(sel)];
      const el = els.find((e) => {
        const t = (e.textContent || '').replace(/\s+/g, ' ').trim();
        return exact ? t === txt : t.includes(txt);
      });
      if (!el) return false;
      el.click();
      return true;
    },
    selector,
    text,
    opts.exact ?? false,
  );
  if (!found) {
    const available = await page.evaluate((sel) => [...document.querySelectorAll(sel)].map((e) => (e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60)), selector);
    throw new Error(`clickText: "${text}" not found in ${selector}. Saw: ${JSON.stringify(available.slice(0, 10))}`);
  }
  await sleep(opts.wait ?? 180);
}

async function clickSel(page, selector, opts = {}) {
  const index = opts.index ?? 0;
  const ok = await page.evaluate(
    (sel, idx) => {
      const els = [...document.querySelectorAll(sel)].filter((e) => !e.disabled);
      const el = els[idx];
      if (!el) return false;
      el.click();
      return true;
    },
    selector,
    index,
  );
  if (!ok) throw new Error(`clickSel: nothing clickable for ${selector} [${index}]`);
  await sleep(opts.wait ?? 180);
}

async function waitFor(page, selector, timeout = 6000) {
  await page.waitForSelector(selector, { timeout });
  await sleep(120);
}

async function enterGame(page, title) {
  await clickText(page, 'button[type=submit]', 'squabble');
  await waitFor(page, '.home');
  const ok = await page.evaluate((t) => {
    const el = [...document.querySelectorAll('.game-card')].find((e) => (e.textContent || '').includes(t));
    if (!el) return false;
    el.click();
    return true;
  }, title);
  if (!ok) throw new Error(`Game card not found: ${title}`);
  await waitFor(page, '.briefing');
  await clickText(page, '.briefing-cta button', 'Start duel');
  await waitFor(page, '.game-shell');
}

async function expectResult(page, label) {
  await waitFor(page, '.result-screen');
  await shot(page, `result-${label.toLowerCase().replace(/\s+/g, '-')}-mobile`);
  const score = await page.evaluate(() => ({
    title: document.querySelector('.result-title')?.textContent?.replace(/\s+/g, ' ').trim(),
    scores: [...document.querySelectorAll('.result-player__score')].map((e) => e.textContent.trim()),
    isDraw: !!document.querySelector('.result-title')?.textContent?.includes('draw'),
  }));
  console.log(`  ✓ ${label}: ${score.title} (${score.scores.join('–')})`);
  return score;
}

/* ------------------------------ GAMES ------------------------------ */

async function playMissingLink(page) {
  await enterGame(page, 'Missing Link');
  await shot(page, 'ml-intro-mobile');
  await clickText(page, 'button', 'Start round 1');
  await waitFor(page, '.ml-play');
  await shot(page, 'ml-play-mobile');
  await clickText(page, 'button', 'Next word', { wait: 120 });
  await clickText(page, 'button', 'Reached it!');
  await waitFor(page, '.round-result');
  await shot(page, 'ml-roundend-mobile');
  await clickText(page, 'button', 'Next: round 2');
  await clickText(page, 'button', 'Start round 2');
  await clickText(page, 'button', 'Stuck — I concede');
  await waitFor(page, '.round-result');
  await clickText(page, 'button', 'Next: round 3');
  await clickText(page, 'button', 'Start round 3');
  await clickText(page, 'button', 'Reached it!');
  await waitFor(page, '.round-result');
  await clickText(page, 'button', 'See final score');
  return expectResult(page, 'Missing Link');
}

async function ptDealAndPeek(page) {
  await waitFor(page, '.pt-intro');
  await clickText(page, 'button', 'Deal secret missions');
  await clickSel(page, '.handoff .btn');
  await waitFor(page, '.mission-card');
  await clickSel(page, '.mission-card .btn');
  await clickSel(page, '.handoff .btn');
  await waitFor(page, '.mission-card');
  await clickSel(page, '.mission-card .btn');
  await waitFor(page, '.pt-story');
}

async function ptStoryToReveal(page) {
  // 4 sentences -> twist -> 2 sentences -> guesses
  for (let i = 0; i < 4; i++) await clickSel(page, '.pt-story > .btn', { wait: 120 });
  await waitFor(page, '.pt-twist');
  await clickSel(page, '.pt-twist .btn');
  await waitFor(page, '.pt-story');
  await clickSel(page, '.pt-story > .btn', { wait: 120 });
  await clickSel(page, '.pt-story > .btn', { wait: 160 });
  await waitFor(page, '.guess-card, .handoff');
  for (let g = 0; g < 2; g++) {
    if (await page.$('.handoff')) await clickSel(page, '.handoff .btn');
    await waitFor(page, '.guess-card');
    await clickSel(page, '.guess-option', { index: g, wait: 120 });
    await clickSel(page, '.guess-card .btn--full', { wait: 180 });
  }
  await waitFor(page, '.reveal-grid');
}

async function playPlotTwist(page) {
  await enterGame(page, 'Plot Twist');
  await shot(page, 'pt-intro-mobile');
  await clickText(page, 'button', 'Deal secret missions');
  await shot(page, 'pt-handoff-mobile');
  await clickSel(page, '.handoff .btn');
  await waitFor(page, '.mission-card');
  await shot(page, 'pt-mission-mobile');
  await clickSel(page, '.mission-card .btn');
  await clickSel(page, '.handoff .btn');
  await clickSel(page, '.mission-card .btn');
  await waitFor(page, '.pt-story');
  await shot(page, 'pt-story-mobile');
  for (let i = 0; i < 4; i++) await clickSel(page, '.pt-story > .btn', { wait: 100 });
  await waitFor(page, '.pt-twist');
  await shot(page, 'pt-twist-mobile');
  await clickSel(page, '.pt-twist .btn');
  await waitFor(page, '.pt-story');
  await clickSel(page, '.pt-story > .btn', { wait: 100 });
  await clickSel(page, '.pt-story > .btn', { wait: 160 });
  if (await page.$('.handoff')) await clickSel(page, '.handoff .btn');
  await waitFor(page, '.guess-card');
  await shot(page, 'pt-guess-mobile');
  await clickSel(page, '.guess-option', { wait: 120 });
  await clickSel(page, '.guess-card .btn--full', { wait: 180 });
  await clickSel(page, '.handoff .btn');
  await waitFor(page, '.guess-card');
  await clickSel(page, '.guess-option', { index: 1, wait: 120 });
  await clickSel(page, '.guess-card .btn--full', { wait: 200 });
  await waitFor(page, '.reveal-grid');
  await shot(page, 'pt-reveal-mobile');
  for (let s = 2; s <= 3; s++) {
    await clickText(page, 'button', `Next: story ${s}`);
    await ptDealAndPeek(page);
    await ptStoryToReveal(page);
    if (s === 2) await shot(page, 'pt-reveal2-mobile');
  }
  await clickText(page, 'button', 'See final score');
  return expectResult(page, 'Plot Twist');
}

async function playMorph(page) {
  await enterGame(page, 'Morph');
  await shot(page, 'morph-intro-mobile');
  await clickText(page, 'button', 'Start round 1');
  await waitFor(page, '.morph-play');
  await shot(page, 'morph-play-mobile');
  await clickText(page, 'button', 'Next word', { wait: 120 });
  await clickText(page, 'button', 'Hit my target!');
  await waitFor(page, '.round-result');
  await shot(page, 'morph-roundend-mobile');
  await clickText(page, 'button', 'Next: round 2');
  await clickText(page, 'button', 'Start round 2');
  await clickText(page, 'button', 'Stuck / oops');
  await waitFor(page, '.round-result');
  await clickText(page, 'button', 'Next: round 3');
  await clickText(page, 'button', 'Start round 3');
  await clickText(page, 'button', 'Next word', { wait: 100 });
  await clickText(page, 'button', 'Next word', { wait: 100 });
  await clickText(page, 'button', 'Hit my target!');
  await waitFor(page, '.round-result');
  await clickText(page, 'button', 'See final score');
  return expectResult(page, 'Morph');
}

async function sfRound(page, mode, verdict, shotName) {
  await clickText(page, 'button', 'show my word');
  await waitFor(page, '.sf-word-card');
  if (shotName) await shot(page, `${shotName}-word`);
  await clickSel(page, `.sf-mode--${mode}`);
  await clickText(page, 'button', 'let’s hear it');
  await waitFor(page, '.sf-pitch');
  if (shotName) await shot(page, `${shotName}-pitch`);
  await clickSel(page, `.verdict-btn--${verdict}`, { wait: 250 });
  await waitFor(page, '.sf-reveal');
}

async function playStraightFace(page) {
  await enterGame(page, 'Straight Face');
  await shot(page, 'sf-cover-mobile');
  // R1: truth / true -> Sleuth (P2) +2  (0-2)
  await sfRound(page, 'truth', 'true', 'sf-r1');
  await shot(page, 'sf-reveal-mobile');
  await clickText(page, 'button', 'Next: round 2');
  // R2: lie / lie -> Sleuth (P1) +2  (2-2)
  await sfRound(page, 'lie', 'lie');
  await clickText(page, 'button', 'Next: round 3');
  // R3: truth / lie -> Spinner (P1) +2  (4-2)
  await sfRound(page, 'truth', 'lie');
  await clickText(page, 'button', 'Next: round 4');
  // R4: lie / true -> Spinner (P2) +2  (4-4) -> sudden death
  await sfRound(page, 'lie', 'true');
  const tieBtn = await page.evaluate(() => document.querySelector('.sf-reveal .btn--accent')?.textContent?.replace(/\s+/g, ' ').trim());
  if (!tieBtn?.includes('Tied')) throw new Error(`Expected sudden death button, saw: ${tieBtn}`);
  console.log('  ✓ Straight Face: 4–4 tie triggers sudden death');
  await clickSel(page, '.sf-reveal .btn--accent');
  await waitFor(page, '.handoff');
  await shot(page, 'sf-suddendeath-mobile');
  await sfRound(page, 'truth', 'lie');
  await clickText(page, 'button', 'See final score');
  return expectResult(page, 'Straight Face');
}

async function playForbidden(page) {
  await enterGame(page, 'Forbidden');
  await shot(page, 'fb-ready-mobile');
  const pointsPerTurn = [2, 1, 2, 1];
  for (let t = 0; t < 4; t++) {
    await clickText(page, 'button', 'start the clock');
    await waitFor(page, '.fb-card');
    if (t === 0) await shot(page, 'fb-play-mobile');
    for (let g = 0; g < pointsPerTurn[t]; g++) await clickSel(page, '.fb-actions .btn--accent', { wait: 110 });
    if (t === 0) await clickSel(page, '.fb-actions .btn--secondary', { wait: 110 });
    await clickText(page, 'button', 'End turn early', { wait: 220 });
    await waitFor(page, '.fb-tally');
    if (t === 0) await shot(page, 'fb-tally-mobile');
    if (t < 3) {
      await clickText(page, 'button', 'Pass to', { wait: 220 });
    } else {
      await clickText(page, 'button', 'See final score');
    }
  }
  return expectResult(page, 'Forbidden');
}

async function mindRound(page, { questions, guessed, shotName }) {
  await clickText(page, 'button', 'show my secret');
  await waitFor(page, '.secret-card');
  if (shotName === 'r1') await shot(page, 'mind-secret-mobile');
  if (shotName === 'r1') {
    const before = await page.$eval('.secret-card__word', (e) => e.textContent);
    await clickText(page, 'button', 'Swap secret', { wait: 160 });
    const after = await page.$eval('.secret-card__word', (e) => e.textContent);
    if (before === after) throw new Error('Read My Mind swap did not change the secret');
  }
  await clickText(page, 'button', 'memorised it');
  await clickText(page, 'button', 'Start asking');
  await waitFor(page, '.mind-play');
  if (shotName === 'r1') await shot(page, 'mind-play-mobile');
  for (let q = 0; q < questions; q++) await clickSel(page, '.mind-play .btn--accent', { wait: 70 });
  if (shotName === 'r1') await shot(page, 'mind-questions-mobile');
  await clickSel(page, guessed ? '.mind-verdict--yes' : '.mind-verdict--no', { wait: 220 });
  await waitFor(page, '.mind-reveal');
  if (shotName === 'r1') await shot(page, 'mind-reveal-mobile');
}

async function playReadMyMind(page) {
  await enterGame(page, 'Read My Mind');
  await mindRound(page, { questions: 4, guessed: true, shotName: 'r1' });
  await clickText(page, 'button', 'Next: round 2');
  await mindRound(page, { questions: 10, guessed: false });
  await clickText(page, 'button', 'Next: round 3');
  await mindRound(page, { questions: 1, guessed: true });
  await clickText(page, 'button', 'Next: round 4');
  await mindRound(page, { questions: 10, guessed: false });
  await clickText(page, 'button', 'See final score');
  return expectResult(page, 'Read My Mind');
}

async function playLetterGrab(page) {
  await enterGame(page, 'Letter Grab');
  await shot(page, 'grab-intro-mobile');
  // Board 1: claim 2, then pass twice -> 4 dead
  await clickText(page, 'button', 'Start board 1');
  await waitFor(page, '.grab-board');
  await shot(page, 'grab-play-mobile');
  await clickSel(page, '.grab-tile:not(.is-claimed)', { wait: 150 });
  await clickSel(page, '.grab-tile:not(.is-claimed)', { wait: 150 });
  await clickSel(page, '.grab-pass', { wait: 150 });
  await shot(page, 'grab-pass-warning-mobile');
  await clickSel(page, '.grab-pass', { wait: 200 });
  await waitFor(page, '.grab-end-board');
  await shot(page, 'grab-end-mobile');
  await clickText(page, 'button', 'Next: board 2');
  // Board 2: claim all six
  await clickText(page, 'button', 'Start board 2');
  await waitFor(page, '.grab-board');
  for (let i = 0; i < 6; i++) await clickSel(page, '.grab-tile:not(.is-claimed)', { wait: 110 });
  await waitFor(page, '.grab-end-board');
  await clickText(page, 'button', 'Next: board 3');
  // Board 3: claim 1, pass twice
  await clickText(page, 'button', 'Start board 3');
  await waitFor(page, '.grab-board');
  await clickSel(page, '.grab-tile:not(.is-claimed)', { wait: 150 });
  await clickSel(page, '.grab-pass', { wait: 150 });
  await clickSel(page, '.grab-pass', { wait: 200 });
  await waitFor(page, '.grab-end-board');
  await clickText(page, 'button', 'See final score');
  return expectResult(page, 'Letter Grab');
}

async function freqSetGuess(page, value) {
  const box = await page.$eval('.freq--guess .freq-rail-wrap', (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  });
  const inset = 4;
  const x = box.x + Math.min(box.w - inset, Math.max(inset, (box.w * (value - 1)) / 9));
  const y = box.y + box.h * 0.62;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 0.5, y, { steps: 2 });
  await page.mouse.up();
  await sleep(140);
}

async function frequencyClue(page, offset, shotName) {
  await clickText(page, 'button', 'show my target');
  await waitFor(page, '.freq--tune');
  if (shotName) await shot(page, `${shotName}-tune`);
  const target = Number(await page.$eval('.freq-target__tag strong', (e) => e.textContent));
  await clickText(page, 'button', 'Got it — pass to');
  await waitFor(page, '.freq--guess');
  const desired = Math.min(10, Math.max(1, target + offset));
  await freqSetGuess(page, desired);
  if (shotName) await shot(page, `${shotName}-guess`);
  const label = await page.$eval('.freq-screen .btn--full', (e) => e.textContent.trim());
  if (!label.includes(String(desired))) throw new Error(`Expected dial to read ${desired}, button says: ${label}`);
  await clickSel(page, '.freq-screen .btn--full', { wait: 240 });
  await waitFor(page, '.freq-reveal');
  if (shotName) await shot(page, `${shotName}-reveal`);
  return target;
}

async function playFrequency(page) {
  await enterGame(page, 'Frequency');
  await shot(page, 'freq-handoff-mobile');
  const offsets = [0, 0, 1, -1, 3, -3, 2, 1];
  for (let c = 0; c < offsets.length; c++) {
    await frequencyClue(page, offsets[c], c === 0 ? 'freq-r1' : undefined);
    if (c < offsets.length - 1) {
      await clickSel(page, '.freq-reveal > .btn--accent', { wait: 200 });
    }
  }
  await clickText(page, 'button', 'See final score');
  return expectResult(page, 'Frequency');
}

/* ------------------------------ RUNNER ------------------------------ */

const GAMES = [
  ['missing-link', 'Missing Link', playMissingLink],
  ['plot-twist', 'Plot Twist', playPlotTwist],
  ['morph', 'Morph', playMorph],
  ['straight-face', 'Straight Face', playStraightFace],
  ['forbidden', 'Forbidden', playForbidden],
  ['read-my-mind', 'Read My Mind', playReadMyMind],
  ['letter-grab', 'Letter Grab', playLetterGrab],
  ['frequency', 'Frequency', playFrequency],
];

const filter = (process.argv[2] || '').toLowerCase();
const chosen = GAMES.filter(([id, title]) => !filter || id === filter || title.toLowerCase() === filter);

let failures = 0;
const summary = [];

for (const [id, title, play] of chosen) {
  console.log(`▶ ${title}`);
  const page = await newPage();
  try {
    const result = await play(page);
    // Return home and make sure tonight's score was recorded.
    await clickText(page, 'button', 'Back to the lineup');
    await waitFor(page, '.home');
    const total = await page.evaluate(() => document.querySelector('.nav-score')?.getAttribute('aria-label'));
    const card = await page.evaluate(() => document.querySelector('.arena-card__last-text')?.textContent);
    summary.push({ id, title, result, total, card });
    await shot(page, `after-${id}-home`, { wait: 300 });
    console.log(`  ✓ recorded — ${total} · ${card}`);
  } catch (err) {
    failures++;
    console.error(`  ✗ ${title} FAILED: ${err.message}`);
    await shot(page, `FAIL-${id}`, { wait: 50 }).catch(() => {});
    console.error(err.stack?.split('\n').slice(1, 4).join('\n'));
  } finally {
    await page.close();
  }
}

await browser.close();

console.log('\n—— Summary ——');
for (const s of summary) {
  console.log(`${s.title}: ${s.result.scores.join('–')}  (${s.total || 'no score'})`);
}
if (errors.length) {
  console.log('\nRuntime errors seen:');
  for (const e of [...new Set(errors)]) console.log(' -', e);
}
if (failures || errors.length) {
  console.error(`\n${failures} game(s) failed, ${errors.length} runtime error(s).`);
  process.exit(1);
}
console.log('\nAll played games completed cleanly.');
