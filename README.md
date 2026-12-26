# SQUABBLE

**A war of words for two.** Eight ridiculous word games for two players sharing one phone, wrapped in a midnight jelly-arcade world ruled by two squishy rivals, **Pip** and **Lulu**.

> *Two players. One phone. Zero chill.*

This is a ground-up redesign of the earlier “Rally” prototype: new name, new world, new mascots, new typography, new palette, new home/briefing/result experiences, and new ways to have fun outside the rounds (the **Duel-o-matic 3000**, the **Phone-o-meter**, reactive mascot moods and showtime results). The eight game engines were kept and re-skinned.

![Squabble — Welcome](docs/screenshots/welcome-desktop.png)

## What’s inside

- **8 complete word games** for exactly two players, in the same room, on one phone.
- **Minimal phone intervention by design** — the phone is the referee, card deck, secret vault, timer and scoreboard, not the playing field.
- **Real reasons to talk** — word chains, sneaky storytelling, one-letter word wars, straight-faced lying, taboo clue sprints, yes/no deduction, category land-grabs and spectrum mind-reading.
- **Pip & Lulu** — hand-drawn SVG blob mascots with six moods who gloat when ahead, sweat when behind and celebrate your wins.
- **Duel-o-matic 3000** — a slot-machine overlay that picks a random game for you.
- **Phone-o-meter** — every briefing shows how much the phone is involved (1–5) and exactly what it does.
- **Sound, music & haptics** — an all-original WebAudio arcade soundtrack (menu, game and results modes), a full set of synth SFX and vibration feedback. Master mute lives in the header; individual **Music / SFX / Haptics** switches live in the players and quit dialogs and persist on-device.
- **Installable, offline-first PWA** plus a **Capacitor Android shell** (`android/`) with custom launcher icons, splash screens, true edge-to-edge **immersive fullscreen** (system bars and cutout handled natively) and **Android back-gesture** support for edge swipes through dialogs and screens.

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
| `npm run smoke` | Headless Chrome smoke test: plays all 8 games and checks score recording (needs `npm run dev` running, Chrome installed; set `CHROME_PATH` if needed) |
| `npm run cap:sync` | Build web app and sync into `android/` |
| `npm run cap:open` | Open the Android project in Android Studio |

The optional screenshot helper `node scripts/shoot.mjs [welcome|home|briefing]` writes PNGs to `.shots/`.

## The eight duels

| # | Game | In one breath | Phone’s job | Phone-o-meter |
| --- | --- | --- | --- | --- |
| 01 | **Missing Link** | Two words. One missing trail. Build a chain of associations from A to B first. | The Ref | 2/5 — Mostly face-down |
| 02 | **Plot Twist** | Build a story one sentence at a time while sneaking in a secret mission; guess theirs at the end. | The Vault | 2/5 — Pass, peek, phone down |
| 03 | **Morph** | Change one letter per turn to make a real word; reach your target before they reach theirs. | The Ref | 2/5 — Mostly face-down |
| 04 | **Straight Face** | Sell a real meaning or a magnificent lie; the other player questions and calls it. Sudden death on a tie. | The Vault | 3/5 — Pass once per round |
| 05 | **Forbidden** | 60-second clue sprints without saying the target or its three banned words. | Card dealer | 5/5 — Held for clues |
| 06 | **Read My Mind** | Announce a category; the other has ten yes/no questions and 90 seconds to guess the secret. | The Vault | 2/5 — One peek, then tally |
| 07 | **Letter Grab** | One letter, six categories. Claim tiles by calling out answers before the board dies. | Game board | 4/5 — The board is the game |
| 08 | **Frequency** | Give one clue pointing at a secret spot on a 1–10 spectrum; the other slides the dial. | The dial | 3/5 — Quick peek, big dial |

Full rules, scoring, examples, house rules and design rationale live in [`DESIGN.md`](DESIGN.md).

### Content counts

- Missing Link: **56** pairs
- Plot Twist: **20** scenes, **44** missions, **18** twists
- Morph: **28** validated four-letter puzzles
- Straight Face: **60** real obscure words with definitions
- Forbidden: **120** cards with three banned words each
- Read My Mind: **80** secrets across five categories
- Letter Grab: **14** pre-validated boards × 6 categories
- Frequency: **52** spectra

## A few screens

| Plot Twist — mission | Read My Mind — questions | Result showtime |
| --- | --- | --- |
| ![Secret mission](docs/screenshots/plot-twist-mission.png) | ![Questions](docs/screenshots/read-my-mind-questions.png) | ![Result](docs/screenshots/result-mobile.png) |

![Briefing](docs/screenshots/briefing-mobile.png)

## Android

### Installable APK (built)

**➡ [`releases/Squabble-v1.1-debug.apk`](releases/Squabble-v1.1-debug.apk)** — 6.87 MB (7,203,230 bytes)

Hosted on GitHub at **[github.com/reewaaz/TwoTwo](https://github.com/reewaaz/TwoTwo)** — grab it from the [latest release](https://github.com/reewaaz/TwoTwo/releases/latest).

- Package: `games.squabble.app` · app name **Squabble** · version `1.1` (versionCode 2)
- Min SDK: **26** (Android 8.0) · Target / Compile SDK: **37**
- Fullscreen: immersive edge-to-edge shell hides status/notification/battery and navigation bars; content is padded clear of display cutouts; portrait-locked
- Back: Android back button and left/right edge-swipe gestures close dialogs first, then step back through screens
- Audio: WebAudio soundtrack + SFX and Capacitor Haptics (`VIBRATE` permission); no audio assets, all synthesised
- Signed with the standard Android debug certificate (APK Signature Scheme v2 verified)
- SHA-256: `21BC17F8F93C7DBE9D352C954E33B456E4A45DE05F9F75767DA7D0BBE5C8C336`
- Built from the current `dist/` web bundle with Capacitor 9, Gradle 9.8.2, AGP 9.4.1, JDK 21, Android SDK platform 37.0 and build-tools 37.0.0.

Install on a connected device (USB debugging on):

```bash
adb install -r releases/Squabble-v1.1-debug.apk
```

Or copy the APK to the phone and open it (allow “Install unknown apps” for your file manager). This is a debug-signed build intended for direct sideloading and testing; for Play Store distribution, build a release variant signed with your own upload keystore.

### Build it yourself

The native shell lives in `android/` and is already branded with dark status/navigation bars, adaptive launcher icons and splash screens.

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
- Native back handling (`@capacitor/app` + manifest `enableOnBackInvokedCallback`) maps Android back/edge-swipe gestures onto in-app dialogs and screens; on Home/Welcome it tucks the app away.
- Audio/haptics use `@capacitor/haptics` and WebAudio; both are PWA-safe and degrade gracefully in the browser.
- The PWA build in `dist/` is also directly installable on Android via Chrome (“Add to Home screen”).

## Project layout

```
src/
  App.tsx               history router, session/dialogs wiring, native back listener, starfield
  GamePlay.tsx          per-run wrapper (result, rematch, quit confirmation, audio settings)
  components/           Blob mascots, GameGlyph stickers, GameFrame, ResultScreen, Dialog, Button, Confetti, AudioControls…
  data/                 eight content files + games.ts metadata/theme/Phone-o-meter
  games/                eight self-contained state machines
  lib/                  types, random helpers, storage, countdown hook, audio engine (audio.ts)
  screens/              WelcomeScreen, HomeScreen, BriefingScreen
  styles/               base.css (tokens/atoms/mascots/animations), app.css (screens), games.css (game art)
scripts/                icons.mjs, android-assets.mjs, smoke.mjs, shoot.mjs
android/                Capacitor 9 Android project (immersive fullscreen shell)
releases/               Built APK: Squabble-v1.1-debug.apk
public/                 source SVG icon + generated PWA icons
DESIGN.md               design dossier: concept, system, games, phone roles, architecture
```

## Testing

The full smoke run drives headless Chrome (mobile viewport) through every game:

```bash
npm run dev
npm run smoke
```

It covers:

- Missing Link & Morph: round flow, concession, target win, score recording.
- Plot Twist: private mission handoffs, twist, guess ballots, 3-story reveal.
- Straight Face: word lock-in, pitch, verdicts, 4–4 sudden death, reveal.
- Forbidden: card changes, skips, 4-turn scoring, pass-the-phone summary.
- Read My Mind: secret swap, question counting, verdicts, final guess.
- Letter Grab: all-claimed board, dead boards from consecutive passes.
- Frequency: pointer-drag dial, exact/offset guesses, 8-clue scoring.
- Draw results, Tonight’s score persistence, and home return.
- Audio engine boot/mute persistence and cancelable `squabble:back` handling for dialogs and games (covered by targeted headless checks alongside the smoke run).

## Tech stack

React 19 · TypeScript 5.9 · Vite 7 · vite-plugin-pwa (Workbox) · Capacitor 9 (Android, App, Haptics) · WebAudio synthesis (no audio assets) · Fontsource: **Bagel Fat One** (display) + **Fredoka Variable** (UI) · hand-written CSS with custom properties · zero runtime backend.

## Credits

Game design, copy, art direction, SVG mascots and implementation are original to this project. Fonts are [Bagel Fat One](https://fonts.google.com/specimen/Bagel+Fat+One) (Kyungwon Kim) and [Fredoka](https://fonts.google.com/specimen/Fredoka) (Milena Brandão & Hafontia), served locally via Fontsource under the SIL Open Font License.
