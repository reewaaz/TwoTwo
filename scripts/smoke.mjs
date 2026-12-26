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
const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, '.shots');
const DATA = path.join(ROOT, 'src', 'data');
fs.mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------------------------- DATA FOR THE TEST ---------------------------- */

const wordSrc = fs.readFileSync(path.join(DATA, 'wordList.ts'), 'utf8');
const WORDS_3_8 = wordSrc.match(/WORDS_3_8: string\[\] = '([^']+)'/)[1].split(' ');
const WORDS4 = wordSrc.match(/WORDS4: string\[\] = '([^']+)'/)[1].split(' ');
const WORD_SET = new Set(WORDS_3_8);
const WORD_PREFIXES = new Set();
for (const w of WORDS_3_8) for (let i = 1; i <= w.length; i++) WORD_PREFIXES.add(w.slice(0, i));

const morphNeighbors = (() => {
  const pat = new Map();
  for (const w of WORDS4) {
    for (let i = 0; i < 4; i++) {
      const k = w.slice(0, i) + '_' + w.slice(i + 1);
      if (!pat.has(k)) pat.set(k, []);
      pat.get(k).push(w);
    }
  }
  const adj = new Map();
  for (const w of WORDS4) {
    const ns = new Set();
    for (let i = 0; i < 4; i++) {
      for (const o of pat.get(w.slice(0, i) + '_' + w.slice(i + 1))) if (o !== w) ns.add(o);
    }
    adj.set(w, [...ns]);
  }
  return adj;
})();

function morphPath(from, to, blocked, avoid) {
  if (from === to) return [];
  const parent = new Map([[from, null]]);
  const queue = [from];
  for (let h = 0; h < queue.length; h++) {
    const cur = queue[h];
    for (const next of morphNeighbors.get(cur) ?? []) {
      if (parent.has(next)) continue;
      if (next !== to && (blocked.has(next) || (avoid && next === avoid))) continue;
      parent.set(next, cur);
      if (next === to) {
        const path = [];
        let node = to;
        while (node && node !== from) {
          path.push(node);
          node = parent.get(node);
        }
        return path.reverse();
      }
      queue.push(next);
    }
  }
  return null;
}

const linkSrc = fs.readFileSync(path.join(DATA, 'missingLink.ts'), 'utf8');
const LINK_PUZZLES = [...linkSrc.matchAll(
  /\{ id: '([^']+)', clues: \['([^']+)', '([^']+)', '([^']+)'\], answer: '([^']+)'/g,
)].map((m) => ({ clues: [m[2], m[3], m[4]], answer: m[5] }));

const twistSrc = fs.readFileSync(path.join(DATA, 'plotTwist.ts'), 'utf8');
const TWIST_GROUPS = [...twistSrc.matchAll(/\{ label: '([^']+)', words: \[([^\]]+)\] \}/g)].map((m) => ({
  label: m[1],
  words: [...m[2].matchAll(/'([^']+)'/g)].map((x) => x[1]),
}));
const TWIST_PUZZLES = [];
for (let i = 0; i < TWIST_GROUPS.length; i += 4) TWIST_PUZZLES.push(TWIST_GROUPS.slice(i, i + 4));

const GRAB_NEIGHBORS = Array.from({ length: 16 }, (_, i) => {
  const r = Math.floor(i / 4);
  const c = i % 4;
  const out = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < 4 && nc >= 0 && nc < 4) out.push(nr * 4 + nc);
    }
  }
  return out;
});

function findGrabWord(tiles, used) {
  const found = [];
  function dfs(pos, tilePath, word) {
    if (word.length >= 3 && WORD_SET.has(word) && !used.has(word)) {
      found.push({ word, path: [...tilePath] });
    }
    if (word.length >= 8) return;
    for (const next of GRAB_NEIGHBORS[pos]) {
      if (tilePath.includes(next)) continue;
      const nw = word + tiles[next];
      if (nw.length > 8 || !WORD_PREFIXES.has(nw)) continue;
      tilePath.push(next);
      dfs(next, tilePath, nw);
      tilePath.pop();
    }
  }
  for (let i = 0; i < 16; i++) dfs(i, [i], tiles[i]);
  found.sort((a, b) => b.word.length - a.word.length || a.word.localeCompare(b.word));
  return found[0] ?? null;
}

/* ------------------------------- HARNESS -------------------------------- */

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
      const els = [...document.querySelectorAll(sel)].filter((e) => !e.disabled);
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
    const available = await page.evaluate((sel) =>
      [...document.querySelectorAll(sel)]
        .map((e) => (e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 70)),
    selector);
    throw new Error(`clickText: "${text}" not found in ${selector}. Saw: ${JSON.stringify(available.slice(0, 12))}`);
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

async function typeInto(page, selector, text) {
  await page.focus(selector);
  await page.keyboard.type(text, { delay: 4 });
  await sleep(60);
}

async function submitEnter(page, ms = 170) {
  await page.keyboard.press('Enter');
  await sleep(ms);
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

const normText = (s) => (s || '').replace(/\s+/g, ' ').trim();

/* ------------------------------ 01 MISSING LINK ------------------------------ */

async function readLinkAnswer(page) {
  const clues = await page.$$eval('.link-card .link-clue', (els) => els.map((e) => e.textContent.replace(/\s+/g, ' ').trim()));
  const puzzle = LINK_PUZZLES.find((p) => p.clues.every((c, i) => c === clues[i]));
  if (!puzzle || clues.length !== 3) throw new Error(`Could not match Missing Link clues: ${JSON.stringify(clues)}`);
  return puzzle.answer;
}

async function playMissingLink(page) {
  await enterGame(page, 'Missing Link');
  await waitFor(page, '.link-intro');
  await shot(page, 'link-intro-mobile');

  // Puzzle 1: active player nails it.
  let answer = await readLinkAnswer(page);
  await clickText(page, 'button', 'Start puzzle 1');
  await waitFor(page, '.link-play');
  await shot(page, 'link-play-mobile');
  await typeInto(page, '#link-answer', answer);
  await submitEnter(page);
  await waitFor(page, '.link-reveal');
  await shot(page, 'link-reveal-mobile');
  const r1 = await page.$eval('.link-reveal-card__word', (e) => e.textContent.trim());
  if (r1 !== answer) throw new Error(`Reveal answer mismatch: ${r1} vs ${answer}`);
  await clickText(page, 'button', 'Next: puzzle 2');

  // Puzzle 2: starter misses, rival steals.
  answer = await readLinkAnswer(page);
  await clickText(page, 'button', 'Start puzzle 2');
  await waitFor(page, '.link-play');
  await typeInto(page, '#link-answer', 'ZZZZ');
  await submitEnter(page);
  await waitFor(page, '.link-card.is-steal');
  await shot(page, 'link-steal-mobile');
  await typeInto(page, '#link-answer', answer);
  await submitEnter(page);
  await waitFor(page, '.link-reveal');
  const stealTitle = await page.$eval('.link-reveal .round-result__title', (e) => e.textContent.replace(/\s+/g, ' ').trim());
  if (!stealTitle.includes('steals')) throw new Error(`Expected a steal, saw: ${stealTitle}`);
  await clickText(page, 'button', 'Next: puzzle 3');

  // Puzzle 3: both miss.
  await clickText(page, 'button', 'Start puzzle 3');
  await waitFor(page, '.link-play');
  await typeInto(page, '#link-answer', 'ZZZZ');
  await submitEnter(page);
  await waitFor(page, '.link-card.is-steal');
  await typeInto(page, '#link-answer', 'YYYY');
  await submitEnter(page);
  await waitFor(page, '.link-reveal');
  if (!(await page.$('.link-miss-badge'))) throw new Error('Expected dead-link reveal after two misses');
  await clickText(page, 'button', 'Next: puzzle 4');

  // Puzzle 4: active player solves.
  answer = await readLinkAnswer(page);
  await clickText(page, 'button', 'Start puzzle 4');
  await waitFor(page, '.link-play');
  await typeInto(page, '#link-answer', answer);
  await submitEnter(page);
  await waitFor(page, '.link-reveal');
  await clickText(page, 'button', 'Next: puzzle 5');

  // Puzzle 5: stolen.
  answer = await readLinkAnswer(page);
  await clickText(page, 'button', 'Start puzzle 5');
  await waitFor(page, '.link-play');
  await typeInto(page, '#link-answer', 'ZZZZ');
  await submitEnter(page);
  await waitFor(page, '.link-card.is-steal');
  await typeInto(page, '#link-answer', answer);
  await submitEnter(page);
  await waitFor(page, '.link-reveal');
  await clickText(page, 'button', 'See final score');
  const result = await expectResult(page, 'Missing Link');
  const total = result.scores.reduce((sum, n) => sum + Number(n), 0);
  if (total !== 4) throw new Error(`Expected 4 points total after one dead link and four solved puzzles, got ${total}`);
  return result;
}

/* ------------------------------ 02 PLOT TWIST ------------------------------ */

async function twistGroupsFromBoard(page) {
  const words = await page.$$eval('.twist-tile__word', (els) => els.map((e) => e.textContent.trim()));
  const set = new Set(words);
  const puzzle = TWIST_PUZZLES.find((p) => p.flatMap((g) => g.words).every((w) => set.has(w)) && set.size === 16);
  if (!puzzle) throw new Error(`Could not match Plot Twist board: ${JSON.stringify(words)}`);
  return puzzle;
}

async function clickTwistTile(page, word) {
  const ok = await page.evaluate((w) => {
    const tile = [...document.querySelectorAll('.twist-tile')].find(
      (e) => e.querySelector('.twist-tile__word')?.textContent.trim() === w,
    );
    if (!tile) return false;
    tile.click();
    return true;
  }, word);
  if (!ok) throw new Error(`Twist tile not found: ${word}`);
  await sleep(55);
}

async function lockTwistGroup(page, words) {
  for (const w of words) await clickTwistTile(page, w);
  await clickSel(page, '.twist-play .btn--full', { wait: 240 });
}

async function startTwistPuzzle(page, label) {
  await waitFor(page, '.twist-intro');
  await clickText(page, 'button', `Start puzzle ${label}`, { wait: 240 });
  await waitFor(page, '.twist-play');
}

async function playPlotTwist(page) {
  await enterGame(page, 'Plot Twist');
  await waitFor(page, '.twist-intro');
  await shot(page, 'twist-intro-mobile');

  // Puzzle 1: one correct, one wrong (hands rival +1), then clear the board.
  await startTwistPuzzle(page, 1);
  await shot(page, 'twist-play-mobile');
  let groups = await twistGroupsFromBoard(page);
  await lockTwistGroup(page, groups[0].words);
  if ((await page.$$('.twist-solved__row')).length !== 1) throw new Error('Expected one solved group');
  const goodFb = await page.$eval('.g-feedback', (e) => e.textContent.replace(/\s+/g, ' ').trim());
  if (!goodFb.includes('+2')) throw new Error(`Expected +2 feedback, saw: ${goodFb}`);
  await shot(page, 'twist-solved-mobile');
  await lockTwistGroup(page, [groups[1].words[0], groups[1].words[1], groups[2].words[0], groups[3].words[0]]);
  const badFb = await page.$eval('.g-feedback', (e) => e.textContent.replace(/\s+/g, ' ').trim());
  if (!badFb.includes('+1')) throw new Error(`Expected +1 penalty feedback, saw: ${badFb}`);
  if ((await page.$$('.twist-solved__row')).length !== 1) throw new Error('Wrong guess should not solve a group');
  for (const gi of [1, 2, 3]) await lockTwistGroup(page, groups[gi].words);
  await waitFor(page, '.twist-end');
  await shot(page, 'twist-end-mobile');
  await clickText(page, 'button', 'Next: puzzle 2');

  // Puzzle 2: clean sweep of groups.
  await startTwistPuzzle(page, 2);
  groups = await twistGroupsFromBoard(page);
  for (const g of groups) await lockTwistGroup(page, g.words);
  await waitFor(page, '.twist-end');
  await clickText(page, 'button', 'Next: puzzle 3');

  // Puzzle 3: clean sweep, then finish.
  await startTwistPuzzle(page, 3);
  groups = await twistGroupsFromBoard(page);
  for (const g of groups) await lockTwistGroup(page, g.words);
  await waitFor(page, '.twist-end');
  await clickText(page, 'button', 'See final score');
  return expectResult(page, 'Plot Twist');
}

/* ------------------------------ 03 MORPH ------------------------------ */

async function morphState(page) {
  return page.evaluate(() => {
    const word = [...document.querySelectorAll('.morph-word__tile')].map((e) => e.textContent.trim()).join('').toLowerCase();
    const turnEl = document.querySelector('.morph-turn');
    const cls = turnEl ? [...turnEl.classList].find((c) => c.startsWith('turn-panel--')) : '';
    const turn = cls && cls.endsWith('--1') ? 1 : 0;
    const targets = [0, 1].map((i) =>
      [...document.querySelectorAll(`.morph-target--${i} .letter-tile`)].map((e) => e.textContent.trim()).join('').toLowerCase(),
    );
    return { word, turn, targets };
  });
}

async function playMorph(page) {
  await enterGame(page, 'Morph');
  await waitFor(page, '.morph-intro');
  await shot(page, 'morph-intro-mobile');

  for (let r = 1; r <= 3; r++) {
    await clickSel(page, '.morph-intro > .btn--accent', { wait: 240 });
    await waitFor(page, '.morph-play');
    if (r === 1) await shot(page, 'morph-play-mobile');

    const first = await morphState(page);
    if (!first.word || first.targets.some((t) => !t)) throw new Error(`Morph state incomplete: ${JSON.stringify(first)}`);
    const used = new Set([first.word]);

    // Round 1 also exercises rejection of a bad word.
    if (r === 1) {
      await typeInto(page, '#morph-word', 'zzzz');
      await submitEnter(page);
      const msg = await page.$eval('.g-feedback', (e) => e.textContent.trim());
      if (!msg) throw new Error('Expected rejection message for a non-word morph');
      await shot(page, 'morph-error-mobile');
    }

    // Converge on one fixed target for the round: whoever lands on it wins the
    // round — own target = "+2 target", rival's target = "+2 trap". This keeps
    // the smoke run deterministic and quick (and exercises both result paths).
    const roundTarget = first.targets[r % 2];
    let ended = false;
    for (let step = 0; step < 24; step++) {
      if (await page.$('.morph-result')) {
        ended = true;
        break;
      }
      const st = await morphState(page);
      const route = morphPath(st.word, roundTarget, used, null);
      if (!route || !route.length) {
        await page.evaluate(() => document.querySelector('.morph-foot .g-text-btn')?.click());
        await sleep(220);
        ended = true;
        break;
      }
      const next = route[0];
      await typeInto(page, '#morph-word', next);
      await submitEnter(page, 190);
      used.add(next);
      if (await page.$('.morph-result')) {
        ended = true;
        break;
      }
    }
    if (!ended) {
      await page.evaluate(() => document.querySelector('.morph-foot .g-text-btn')?.click());
      await sleep(220);
    }
    await waitFor(page, '.morph-result');
    if (r === 1) await shot(page, 'morph-result-mobile');
    if (r < 3) {
      await clickSel(page, '.morph-result .btn--accent', { wait: 220 });
      await waitFor(page, '.morph-intro');
    }
  }
  await clickText(page, 'button', 'See final score');
  return expectResult(page, 'Morph');
}

/* ------------------------------ 04 STRAIGHT FACE ------------------------------ */

const FAKE_DEF =
  'A tiny brass gadget once used to measure how much tea remained in a pot.';

async function straightFaceRound(page, { realPick, shotPrefix }) {
  await clickText(page, 'button', 'show my word');
  await waitFor(page, '.face-word-card');
  const realDef = normText(await page.$eval('.face-truth p', (e) => e.textContent));
  const word = normText(await page.$eval('.face-word', (e) => e.textContent));
  if (shotPrefix) await shot(page, `${shotPrefix}-secret-mobile`);

  // Empty submission should be rejected.
  if (shotPrefix) {
    await clickSel(page, '.face-write .btn--accent');
    const err = await page.$('.face-write .g-feedback.is-error');
    if (!err) throw new Error('Expected validation error for an empty bluff');
  }

  await typeInto(page, '.g-textarea', FAKE_DEF);
  await shot(page, `${shotPrefix ?? 'face'}-typed-mobile`);
  await clickSel(page, '.face-write .btn--accent', { wait: 220 });
  await waitFor(page, '.handoff');
  await clickText(page, 'button', 'let me judge');
  await waitFor(page, '.face-guess');
  if (shotPrefix) await shot(page, `${shotPrefix}-guess-mobile`);

  const options = await page.$$eval('.face-option__text', (els) => els.map((e) => e.textContent.replace(/\s+/g, ' ').trim()));
  if (options.length !== 2) throw new Error(`Expected 2 definitions, saw ${options.length}`);
  const realIdx = options.findIndex((o) => normText(o) === realDef);
  if (realIdx === -1) throw new Error(`Real definition not found among options for ${word}`);
  const fakeIdx = realIdx === 0 ? 1 : 0;
  await clickSel(page, '.face-option', { index: realPick ? realIdx : fakeIdx, wait: 140 });
  await clickSel(page, '.face-guess .btn--full', { wait: 240 });
  await waitFor(page, '.face-reveal');
  if (shotPrefix) await shot(page, `${shotPrefix}-reveal-mobile`);
}

async function playStraightFace(page) {
  await enterGame(page, 'Straight Face');
  await shot(page, 'face-cover-mobile');
  // Winners: R1 Sleuth, R2 Sleuth, R3 Spinner, R4 Spinner -> 4-4 tie -> sudden death -> Sleuth wins.
  await straightFaceRound(page, { realPick: true, shotPrefix: 'face-r1' });
  await clickText(page, 'button', 'Next: round 2');
  await straightFaceRound(page, { realPick: true });
  await clickText(page, 'button', 'Next: round 3');
  await straightFaceRound(page, { realPick: false });
  await clickText(page, 'button', 'Next: round 4');
  await straightFaceRound(page, { realPick: false });
  const tieBtn = normText(await page.$eval('.face-reveal .btn--accent', (e) => e.textContent));
  if (!tieBtn.includes('Tied')) throw new Error(`Expected sudden death button, saw: ${tieBtn}`);
  console.log('  ✓ Straight Face: 4–4 tie triggers sudden death');
  await clickSel(page, '.face-reveal .btn--accent', { wait: 240 });
  await waitFor(page, '.handoff');
  await shot(page, 'face-suddendeath-mobile');
  await straightFaceRound(page, { realPick: true });
  await clickText(page, 'button', 'See final score');
  const result = await expectResult(page, 'Straight Face');
  const hi = Math.max(...result.scores.map(Number));
  const lo = Math.min(...result.scores.map(Number));
  if (hi !== 6 || lo !== 4) throw new Error(`Expected a 6–4 sudden-death final, saw ${result.scores.join('–')}`);
  return result;
}

/* ------------------------------ 05 FORBIDDEN ------------------------------ */

async function playForbidden(page) {
  await enterGame(page, 'Forbidden');
  await waitFor(page, '.fb-card, .handoff');
  await shot(page, 'fb-ready-mobile');
  const pointsPerTurn = [2, 1, 2, 1];
  for (let t = 0; t < 4; t++) {
    await clickText(page, 'button', 'start the clock');
    await waitFor(page, '.fb-card');
    if (t === 0) await shot(page, 'fb-play-mobile');
    if (t === 0) {
      // Three skips are allowed, then the skip button locks.
      for (let s = 0; s < 3; s++) await clickSel(page, '.fb-actions .btn--secondary', { wait: 90 });
      const skipLabel = normText(await page.$eval('.fb-actions .btn--secondary', (e) => e.textContent));
      if (!skipLabel.includes('No skips left')) throw new Error(`Expected skip cap, saw: ${skipLabel}`);
      const disabled = await page.$eval('.fb-actions .btn--secondary', (e) => e.disabled);
      if (!disabled) throw new Error('Skip button should be disabled after three skips');
    }
    for (let g = 0; g < pointsPerTurn[t]; g++) await clickSel(page, '.fb-actions .btn--accent', { wait: 110 });
    await page.evaluate(() => document.querySelector('.fb-endturn')?.click());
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

/* ------------------------------ 06 READ MY MIND ------------------------------ */

async function mindRound(page, { ask, correct, shotPrefix }) {
  await clickText(page, 'button', 'peek at my secret');
  await waitFor(page, '.rmm-card');
  const secret = normText(await page.$eval('.rmm-card__word', (e) => e.textContent));
  if (shotPrefix) await shot(page, `${shotPrefix}-peek-mobile`);
  await clickText(page, 'button', 'Got it — pass to');
  await waitFor(page, '.handoff');
  await clickText(page, 'button', 'Start asking');
  await waitFor(page, '.rmm-play');
  if (shotPrefix) await shot(page, `${shotPrefix}-play-mobile`);

  for (let q = 0; q < ask; q++) await clickSel(page, '.rmm-qchip', { wait: 110 });
  const logCount = (await page.$$('.rmm-log__row')).length;
  if (logCount !== ask) throw new Error(`Expected ${ask} answered questions, saw ${logCount}`);

  if (shotPrefix) await shot(page, `${shotPrefix}-questions-mobile`);

  const pickedLabel = await page.evaluate(
    (wantCorrect, secretLabel) => {
      const suspects = [...document.querySelectorAll('.rmm-suspect')].filter((e) => !e.disabled);
      const el = suspects.find((e) => e.textContent.includes(secretLabel) === wantCorrect);
      if (!el) return null;
      const label = el.textContent.replace(/\s+/g, ' ').trim();
      el.click();
      return label;
    },
    correct,
    secret,
  );
  if (!pickedLabel) throw new Error(`Could not pick ${correct ? 'correct' : 'wrong'} suspect for ${secret}`);
  await sleep(110);
  const lockText = normText(await page.$eval('.rmm-play .btn--full', (e) => e.textContent));
  if (!lockText.includes(pickedLabel)) throw new Error(`Lock button does not show pick: ${lockText} vs ${pickedLabel}`);
  await clickSel(page, '.rmm-play .btn--full', { wait: 240 });
  await waitFor(page, '.rmm-reveal');
  if (shotPrefix) await shot(page, `${shotPrefix}-reveal-mobile`);
}

async function playReadMyMind(page) {
  await enterGame(page, 'Read My Mind');
  await shot(page, 'rmm-cover-mobile');
  await mindRound(page, { ask: 2, correct: true, shotPrefix: 'rmm-r1' });
  await clickText(page, 'button', 'Next: round 2');
  await mindRound(page, { ask: 1, correct: true });
  await clickText(page, 'button', 'Next: round 3');
  await mindRound(page, { ask: 2, correct: true });
  await clickText(page, 'button', 'Next: round 4');
  await mindRound(page, { ask: 1, correct: true });
  const tieBtn = normText(await page.$eval('.rmm-reveal .btn--accent', (e) => e.textContent));
  if (!tieBtn.includes('Tied')) throw new Error(`Expected sudden death button, saw: ${tieBtn}`);
  console.log('  ✓ Read My Mind: 4–4 tie triggers sudden death');
  await clickSel(page, '.rmm-reveal .btn--accent', { wait: 240 });
  await sleep(180);
  // Sudden death: ask nothing, accuse the wrong suspect so the Keeper wins.
  await mindRound(page, { ask: 0, correct: false });
  await clickText(page, 'button', 'See final score');
  const result = await expectResult(page, 'Read My Mind');
  const hi = Math.max(...result.scores.map(Number));
  const lo = Math.min(...result.scores.map(Number));
  if (hi !== 6 || lo !== 4) throw new Error(`Expected a 6–4 sudden-death final, saw ${result.scores.join('–')}`);
  return result;
}

/* ------------------------------ 07 LETTER GRAB ------------------------------ */

async function grabTiles(page) {
  return page.$$eval('.lg-play .lg-tile', (els) =>
    els.map((e) => {
      const clone = e.cloneNode(true);
      clone.querySelector('.lg-tile__order')?.remove();
      return clone.textContent.trim().toLowerCase();
    }),
  );
}

async function grabClaim(page, used) {
  const tiles = await grabTiles(page);
  if (tiles.length !== 16) throw new Error(`Expected 16 tiles, saw ${tiles.length}`);
  const pick = findGrabWord(tiles, used);
  if (!pick) throw new Error(`No valid word on board: ${tiles.join('')}`);
  for (const idx of pick.path) await clickSel(page, '.lg-play .lg-tile', { index: idx, wait: 65 });
  const shown = normText(await page.$eval('.lg-wordbar__word', (e) => e.textContent));
  if (shown.toLowerCase() !== pick.word) throw new Error(`Wordbar mismatch: ${shown} vs ${pick.word}`);
  const before = (await page.$$('.lg-claim')).length;
  await clickSel(page, '.lg-actions .btn[type=submit]', { wait: 240 });
  const after = (await page.$$('.lg-claim')).length;
  if (after !== before + 1) throw new Error(`Expected a new claim for ${pick.word} (before ${before}, after ${after})`);
  used.add(pick.word);
  return pick.word;
}

async function playLetterGrab(page) {
  await enterGame(page, 'Letter Grab');
  await waitFor(page, '.lg-intro');
  await shot(page, 'lg-intro-mobile');

  // Board 1: grab one word, then two passes close the board early.
  await clickText(page, 'button', 'Start board 1');
  await waitFor(page, '.lg-play');
  await shot(page, 'lg-play-mobile');
  await grabClaim(page, new Set());
  await shot(page, 'lg-claimed-mobile');
  await clickText(page, 'button', 'Pass turn', { wait: 160 });
  const passWarn = normText(await page.$eval('.g-feedback', (e) => e.textContent));
  if (!passWarn.includes('One more pass')) throw new Error(`Missing pass warning: ${passWarn}`);
  await shot(page, 'lg-pass-warning-mobile');
  await clickText(page, 'button', 'Pass turn', { wait: 240 });
  await waitFor(page, '.lg-end');
  await shot(page, 'lg-end-mobile');
  await clickText(page, 'button', 'Next: board 2');

  // Board 2: grab two different words, then double pass.
  await clickText(page, 'button', 'Start board 2');
  await waitFor(page, '.lg-play');
  const used2 = new Set();
  await grabClaim(page, used2);
  await grabClaim(page, used2);
  await clickText(page, 'button', 'Pass turn', { wait: 150 });
  await clickText(page, 'button', 'Pass turn', { wait: 240 });
  await waitFor(page, '.lg-end');
  await clickText(page, 'button', 'Next: board 3');

  // Board 3: one word, double pass, finish.
  await clickText(page, 'button', 'Start board 3');
  await waitFor(page, '.lg-play');
  await grabClaim(page, new Set());
  await clickText(page, 'button', 'Pass turn', { wait: 150 });
  await clickText(page, 'button', 'Pass turn', { wait: 240 });
  await waitFor(page, '.lg-end');
  await clickText(page, 'button', 'See final score');
  return expectResult(page, 'Letter Grab');
}

/* ------------------------------ 08 FREQUENCY ------------------------------ */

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
  if (shotName) await shot(page, `${shotName}-guess`);
  const desired = Math.min(10, Math.max(1, target + offset));
  await freqSetGuess(page, desired);
  const label = await page.$eval('.freq-screen .btn--full', (e) => e.textContent.trim());
  if (!label.includes(String(desired))) throw new Error(`Expected dial to read ${desired}, button says: ${label}`);
  await clickSel(page, '.freq-screen .btn--full', { wait: 240 });
  await waitFor(page, '.freq-reveal');
  const awards = await page.$$eval('.freq-award', (els) => els.map((e) => e.textContent.replace(/\s+/g, ' ').trim()));
  if (awards.length !== 2) throw new Error(`Expected two score awards, saw ${awards.length}`);
  const actualDistance = Math.abs(desired - target);
  const expectedGuesser = actualDistance === 0 ? '+4' : actualDistance === 1 ? '+3' : actualDistance === 2 ? '+2' : '+0';
  if (!awards[1].endsWith(expectedGuesser)) throw new Error(`Guesser bonus wrong for distance ${actualDistance}: ${awards[1]}`);
  if (shotName) await shot(page, `${shotName}-reveal`);
  return actualDistance;
}

async function playFrequency(page) {
  await enterGame(page, 'Frequency');
  await shot(page, 'freq-handoff-mobile');
  const offsets = [0, 1, -1, 2, 0, -2];
  for (let c = 0; c < offsets.length; c++) {
    const distance = await frequencyClue(page, offsets[c], c === 0 ? 'freq-r1' : undefined);
    const expectedTuner = distance === 0 ? 3 : distance === 1 ? 2 : distance === 2 ? 1 : 0;
    const tunerAward = await page.$eval('.freq-award:first-child b', (e) => e.textContent.trim());
    if (tunerAward !== `+${expectedTuner}`) throw new Error(`Expected Tuner +${expectedTuner} for distance ${distance}, saw ${tunerAward}`);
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
