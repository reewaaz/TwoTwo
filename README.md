# SQUABBLE

**A war of words for two.** Eight hard, fully interactive word duels for two players sharing one phone, wrapped in a midnight jelly-arcade world ruled by two squishy rivals, **Pip** and **Lulu**.

> *Two players. One phone. Zero chill.*

Squabble v1.2 is a ground-up gameplay overhaul. The eight duels are no longer prompts with a timer — they are real, validated, timed games you play on the glass: type missing link words, trace letter chains on a rolled 4×4 board, climb word ladders against a dictionary, run a deduction board the phone grades for you, and forge fake definitions while your rival decides whether to swallow them. Only **Forbidden** and **Frequency** keep spoken clues, and both now hit harder.

**v1.2.2 fixes the feel:** page wrappers no longer apply any horizontal overflow clipping — the root cause of trapped touch scrolling on Android WebView — and decorative glows/rays are contained in their own layers instead. Scrolling now works on every screen and WebView version. The Welcome page fits a phone screen cleanly (no more tiny scroll; the ticker drops on short screens), and briefings are a compact one-screen sheet (hero, three short steps, how to win) with full house rules, sample round and Phone-o-meter tucked behind one expandable row.

![Squabble — Welcome](docs/screenshots/welcome-desktop.png)

## What’s inside

- **8 hard, phone-native word duels** for exactly two players on one phone, each playable start to finish on the device.
- **No honour-system winners.** Missing Link, Morph and Letter Grab validate every typed/tapped answer against curated content and a 22,432-word dictionary; Read My Mind answers the deduction questions from its own secret truth table; Straight Face holds your typed lie and shuffles it with the real definition.
- **One-screen briefings and Welcome.** The Welcome page fits a 360×640-through-430×932 phone screen cleanly; briefings show hook, three short steps and the win condition at a glance, with full rules, example and Phone-o-meter details waiting behind one “Full rules, example & phone’s job” row. Scrolling works everywhere.
- **Harsher clocks and sharper stakes.** 12-second solve or 8-second steal windows, three-strike fumbles in Morph, 15-second letter-grab turns, 45-second taboo sprints with only three skips, a five-question cap in Read My Mind, extreme targets and a 20-second dial lock in Frequency, wrong guesses that hand points to your rival.
- **Ties get ugly.** Straight Face and Read My Mind go to sudden death at 4–4; Missing Link’s five single-point puzzles can never tie; other deadlocks end in a draw.
- **Pip & Lulu** — hand-drawn SVG blob mascots who gloat, sweat and celebrate; **Duel-o-matic 3000** slot machine; **Phone-o-meter**; Tonight’s Scoreboard and showtime results.
- **Sound, music & haptics** — all-original WebAudio soundtrack (menu / game / results modes), 23 synth SFX voices, timer ticks, and vibration. Header mute button plus Music / SFX / Haptics toggles that persist on-device.
- **Installable, offline-first PWA** plus a **Capacitor Android shell** (`android/`) with true immersive fullscreen, display-cutout padding, custom icons and splash screens, and Android back / edge-swipe gesture support.

![Squabble — Home](docs/screenshots/home-desktop.png)

## Quick start

Requires Node 20+ (built with Node 24) and npm.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck + production build to dist/
npm run preview  # serve the production build
```

Then open the app, type two names (or keep **Pip** and **Lulu**), and hit **Let’s squabble**.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run build` | `tsc --noEmit` + production build + PWA service worker |
| `npm run preview` | Preview the production build |
| `npm run typecheck` | TypeScript check only |
| `npm run icons` | Re-render PWA / favicon PNGs from `public/icon.svg` |
| `npm run android:assets` | Re-render Android launcher icons & splash screens |
| `npm run smoke` | Headless Chrome smoke test: plays all 8 games end to end and checks score recording (needs `npm run dev` or `npm run preview` running; set `SQUABBLE_URL` to that server) |
| `npm run cap:sync` | Build web app and sync into `android/` |
| `npm run cap:open` | Open the Android project in Android Studio |

The optional screenshot helper `node scripts/shoot.mjs [welcome|home|briefing]` writes PNGs to `.shots/`.

## The eight duels

| # | Game | In one breath | How you play it | Phone-o-meter |
| --- | --- | --- | --- | --- |
| 01 | **Missing Link** | Three clues. One missing word. Lock it before they steal it. | Type the one word that pairs with all three clues. 12s to solve; a miss or timeout hands your rival an 8s steal. Five puzzles, one point each. | 4/5 — Typed answers, live clock |
| 02 | **Plot Twist** | Sixteen words. Four secret groups. Twist the plot first. | Tap four words that share a hidden connection and lock them. Correct group: +2. Wrong guess: rival +1. Turn always passes; 90s per board; three boards. | 5/5 — Held for the whole puzzle |
| 03 | **Morph** | One letter. One word. Reach your target first. | Type a real four-letter word changing exactly one letter of the word in play. Hit your target: +2. Hit theirs, time out or fumble three words: they get it. 20s per turn; three rounds. | 4/5 — Typed, validated, timed |
| 04 | **Straight Face** | A ridiculous word. One forged definition. Spot the fake. | The Spinner reads the real word + meaning, then types a convincing fake definition in 45s. The Sleuth has 20s to pick which of two shuffled definitions is real. Right: Sleuth +2; fooled: Spinner +2. Ties go to sudden death. | 4/5 — Typed lies, timed verdict |
| 05 | **Forbidden** | Describe the word without the word or its three banned words. | 45-second clue sprints with only three skips. The Clue-Giver holds the phone; the Guesser shouts. Four turns — most correct cards wins. | 5/5 — Held for clues |
| 06 | **Read My Mind** | Ten suspects. Five questions. Sixty seconds. | The Keeper peeks at a secret and announces its category. The Reader taps up to five yes/no question chips; the app answers each one and strikes out impossible suspects, then the Reader accuses. Reader +2 if right; Keeper +2 if wrong or time dies. Ties go to sudden death. | 5/5 — Held while deducing |
| 07 | **Letter Grab** | Sixteen letters. Trace a chain. Grab longer words. | On a fresh 4×4 dice board, tap touching letters to spell a real 3–8 letter word and submit it. 3→1 point up to 8→8 points. Four 15-second turns each per board; three boards. | 5/5 — Held for the whole board |
| 08 | **Frequency** | A hidden spot on a 1–10 spectrum. One clue. Land the dial. | The Tuner sees a hidden target (often at an awkward extreme) and gives one spoken clue. The Guesser slides the dial in 20s. Both score on accuracy: Tuner 3/2/1, Guesser 4/3/2 for zero/one/two away. Six clues. | 4/5 — Pass, slide, reveal |

Full rules, scoring, house rules and design rationale live in [`DESIGN.md`](DESIGN.md).

### What makes it harder

- **Real answers, checked.** Missing Link, Morph, Straight Face, Read My Mind and Letter Grab run on typed or tapped input that the phone validates, scores and remembers. No “trust me, I got it”.
- **Tighter clocks.** 12s solve + 8s steal (Missing Link), 20s turns with a three-strike fumble rule (Morph), 15s letter hunts (Letter Grab), 45s taboo with 3 skips (Forbidden), 45s to write a bluff + 20s to call it (Straight Face), five questions in 60s (Read My Mind), 20s dial lock with extreme targets (Frequency), 90s group board (Plot Twist).
- **Every mistake has a price.** Wrong Plot Twist guess hands the rival +1; Morph fumbles, timeouts and typing the rival’s target hand over the round; Read My Mind wrong guesses and timeouts award the Keeper +2; Straight Face freezes forfeit the round.
- **Sudden death stays sudden.** Straight Face and Read My Mind go to a single tie-break round at 4–4; the other games either cannot tie (Missing Link, Morph) or take draws (Plot Twist, Forbidden, Letter Grab, Frequency).

### Content counts

- Missing Link: **64** phrase-link puzzles (three clues → one missing word).
- Plot Twist: **12** sixteen-word boards (**48** hidden groups).
- Morph: **52** generated ladders over **2,380** accepted four-letter words; every target is 3–5 legal morphs from the start.
- Straight Face: **60** obscure real words with definitions; the lies are written by you.
- Forbidden: **153** taboo cards (120 original + 33 harder late-night cards).
- Read My Mind: **4** categories × **10** suspects, with **12–14** app-graded yes/no question chips per category.
- Letter Grab: **16** standard Boggle-style dice rolled fresh each board, backed by a **22,432**-word dictionary (3–8 letters).
- Frequency: **52** spectra, six clues a duel.

## A few screens

| Plot Twist — group board | Read My Mind — deduction | Result showtime |
| --- | --- | --- |
| ![Plot Twist](docs/screenshots/plot-twist-board.png) | ![Read My Mind](docs/screenshots/read-my-mind-board.png) | ![Result](docs/screenshots/result-mobile.png) |

| Morph — word ladder | Straight Face — pick the truth | Letter Grab — board |
| --- | --- | --- |
| ![Morph](docs/screenshots/morph-play.png) | ![Straight Face](docs/screenshots/straight-face-guess.png) | ![Letter Grab](docs/screenshots/letter-grab-board.png) |

![Briefing](docs/screenshots/briefing-mobile.png)

## Android

### Installable APK (built)

**➡ [`releases/Squabble-v1.2.2-debug.apk`](releases/Squabble-v1.2.2-debug.apk)** — 6.95 MB (7,288,662 bytes)

Hosted on GitHub at **[github.com/reewaaz/TwoTwo](https://github.com/reewaaz/TwoTwo)** — grab it from the [latest release](https://github.com/reewaaz/TwoTwo/releases/latest).

- Package: `games.squabble.app` · app name **Squabble** · version `1.2.2` (versionCode 5)
- Min SDK: **26** (Android 8.0) · Target / Compile SDK: **37**
- Fullscreen: immersive edge-to-edge shell hides status/notification/battery and navigation bars; content is padded clear of display cutouts; portrait-locked
- Back: Android back button and left/right edge-swipe gestures close dialogs first, then step back through screens
- Audio: WebAudio soundtrack + SFX and Capacitor Haptics (`VIBRATE` permission); no audio assets, all synthesised
- Signed with the standard Android debug certificate (APK Signature Scheme v2 verified)
- SHA-256: `AECC1C4736B90D6E50C8B473384A6E459768528FEB894A37EFE13DEABFFCDA02`
- Built from the current `dist/` web bundle with Capacitor 9, Gradle 9.8.2, AGP 9.4.1, JDK 21, Android SDK platform 37.0 and build-tools 37.0.0.

Install on a connected device (USB debugging on):

```bash
adb install -r releases/Squabble-v1.2.2-debug.apk
```

Or copy the APK to the phone and open it (allow “Install unknown apps” for your file manager). This is a debug-signed build intended for direct sideloading and testing; for Play Store distribution, build a release variant signed with your own upload keystore.

### Build it yourself

The native shell lives in `android/` and is already branded with an immersive fullscreen `MainActivity`, adaptive launcher icons and splash screens.

```bash
npm run build
npx cap sync android
npm run android:assets   # only if you changed public/icon.svg

# From android/ (with JAVA_HOME and ANDROID_HOME set):
gradlew.bat assembleDebug
# → android/app/build/outputs/apk/debug/app-debug.apk
```

Or open `android/` in Android Studio and press Run. Ensure `android/local.properties` points `sdk.dir` at your Android SDK (it is ignored by git).

- App ID: `games.squabble.app`, app name **Squabble**
- Midnight (`#14062D`) immersive fullscreen shell: system bars hidden, content inset for display cutouts, portrait orientation, dark splash screens and custom adaptive launcher icons.
- Native back handling (`@capacitor/app` + manifest `enableOnBackInvokedCallback`) maps Android back and edge-swipe gestures onto in-app dialogs and screens; on Home/Welcome it tucks the app away.
- Audio/haptics use `@capacitor/haptics` and WebAudio; both are PWA-safe and degrade gracefully in the browser.
- The PWA build in `dist/` is also directly installable on Android via Chrome (“Add to Home screen”).

## Project layout

```
src/
  App.tsx               history router, session/dialogs wiring, native back listener, starfield
  GamePlay.tsx          per-run wrapper (result, rematch, quit confirmation, audio settings)
  components/           Blob mascots, GameGlyph stickers, GameFrame, ResultScreen, Dialog, Button, Confetti, AudioControls…
  data/                 games.ts metadata + wordList.ts dictionary + content decks for all eight duels
  games/                eight state-machine games (MissingLink, PlotTwist, Morph, StraightFace, Forbidden, ReadMyMind, LetterGrab, Frequency)
  lib/                  types, random helpers, storage, countdown hook, audio engine (audio.ts)
  screens/              WelcomeScreen, HomeScreen, BriefingScreen
  styles/               base.css (tokens/atoms/mascots/audio/animations), app.css (screens), games.css (game art + new duels)
scripts/                icons.mjs, android-assets.mjs, smoke.mjs, shoot.mjs
android/                Capacitor 9 Android project (immersive fullscreen shell)
releases/               Built APK: Squabble-v1.2.2-debug.apk
docs/screenshots/       Curated screenshots used in these docs
public/                 source SVG icon + generated PWA icons
DESIGN.md               design dossier: concept, system, games, phone roles, architecture
```

## Testing

The smoke run drives headless Chrome (mobile viewport) through every game end to end:

```bash
npm run dev
node scripts/smoke.mjs               # all 8 games
node scripts/smoke.mjs morph         # one game by id or title
```

It covers:

- Missing Link: typed solve, wrong-answer steal, double miss/dead link, and final 4-point total check.
- Plot Twist: locked correct group (+2), wrong group penalty (+1), solved-group tracking, clean sweeps across three boards.
- Morph: three full rounds typed word by word using dictionary BFS, invalid-word rejection/fumble counter, round win and final score.
- Straight Face: empty-bluff validation, typed bluff, shuffled definition selection, 4–4 tie → sudden death → 6–4 final.
- Forbidden: 45-second turns, three-skip cap and disabled skip button, scoring across four turns.
- Read My Mind: peek/pass, question chips, auto-eliminated suspects, correct accusation, 4–4 tie → sudden death → 6–4 final.
- Letter Grab: rolled 4×4 boards solved by real adjacency paths against the dictionary, claims, pass warning, two-pass early close, three boards.
- Frequency: six clues with real dial drags, Tuner 3/2/1 and Guesser 4/3/2 awards checked against actual distances.
- Tonight’s score persistence and return to Home after every game.

Additional headless checks verify real wheel and touch scrolling on Home, every closed briefing, expanded briefing details, Read My Mind and the result screen, with page wrappers carrying no horizontal overflow clipping at all. The Welcome page fits exactly one screen with zero scroll at 360×640, 375×667, 360×720, 390×844, 393×852, 412×915 and 430×932 (ticker hidden at ≤700px height); on 320×568 it scrolls the full 58px range by touch. Closed briefings fit one 390×844 screen and scroll normally at 360×640 / 320×568. Horizontal fit passes at 320, 360, 390, 768 and 1366px on Welcome, Home, all briefings (plus expanded details), all eight game plays and the showtime result screen. Earlier audio checks confirmed the AudioContext stays running in game, mute/toggles persist, and cancelable `squabble:back` closes dialogs/toggles the quit prompt.

## Tech stack

React 19 · TypeScript 5.9 · Vite 7 · vite-plugin-pwa (Workbox) · Capacitor 9 (Android, App, Haptics) · WebAudio synthesis (no audio assets) · ENABLE1 ∩ frequency word deck with a hand-picked modern supplement · Fontsource: **Bagel Fat One** (display) + **Fredoka Variable** (UI) · hand-written CSS with custom properties · zero runtime backend.

## Credits

Game design, copy, art direction, SVG mascots, puzzles, boards and implementation are original to this project; the word deck is derived from the public-domain ENABLE1 list and a frequency-filtered common-word set. Fonts are [Bagel Fat One](https://fonts.google.com/specimen/Bagel+Fat+One) (Kyungwon Kim) and [Fredoka](https://fonts.google.com/specimen/Fredoka) (Milena Brandão & Hafontia), served locally via Fontsource under the SIL Open Font License.
