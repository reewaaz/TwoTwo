# SQUABBLE — Design Dossier

> **One line:** Eight ridiculous word games for two players sharing one phone, wrapped in a midnight jelly-arcade world ruled by two squishy rivals.

Squabble is the redesign of the earlier “Rally” prototype. The first pass leaned on cream paper, ink outlines, hard offset shadows and a coral/cobalt/acid palette — a familiar neo-brutalist party-game look. This version throws that out completely: new name, new world, new mascots, new typography, new palette, new motion, new home and briefing screens, and a new layer of playfulness throughout (the Duel-o-matic, the Phone-o-meter, reactive mascot faces, showtime results). The eight game engines were kept because they were solid; everything around them was rebuilt.

---

## 1. The idea

**Two players. One phone. Zero chill.**

- **Audience:** friends, couples, siblings, flatmates — two people in the same room who want 5–10 minutes of laughing, arguing and trash talk.
- **Device truth:** the phone is a referee, a deck of cards, a timer, a vault for secrets and a scoreboard. It is almost never a controller.
- **Session shape:** pick a game → skim the briefing → pass the phone only when instructed → talk, bluff, argue, gloat → tap the winner → see the showtime result → pick the next duel. Tonight’s total builds across games.
- **No backend, no accounts, no network:** everything is local, pass-and-play, offline-first.

### The four design laws

1. **The phone is the referee, not the toy.** If a feature can happen by talking, it happens by talking. No typing answers, no swiping cards, no profiles.
2. **Every rule must fit on a phone without scrolling five screens.** Briefings are three steps, one gist, one example, one win condition and a short rules list.
3. **Make the room louder, not the screen brighter.** Pass-the-phone moments are explicit and short. The screen tells you who should be looking at it and who should look away.
4. **Winning should feel like a game show.** The result screen is a spotlight moment for the winner and a mild insult for the loser.

---

## 2. The redesign — what changed and why

| Before (Rally) | After (Squabble) | Why |
| --- | --- | --- |
| Cream paper + black ink outlines + hard offset shadows | Deep blueberry night sky + frosted jelly-glass panels + glossy 3D candy buttons | Moves out of the generic neo-brutalist template into a distinct “midnight arcade” world |
| Syne + Fraunces italic + DM Sans + DM Mono | **Bagel Fat One** display + **Fredoka** UI/body | Chubby, rounded, toy-like type that matches the squishy mascots |
| Coral, cobalt, acid lime on paper | Bubblegum **pink**, sour **lime**, **sunshine** yellow, **aqua**, on purple/midnight | Higher-contrast, more playful and clearly not paper-themed |
| Editorial duel cards with pastel tints | **Game pods**: each game owns a full-bleed bright gradient, oversized sticker glyph and jelly pod shape | Games become flavours of chaos instead of documents |
| Abstract coloured dots for players | **Pip** (pink, star antenna) and **Lulu** (lime, leaf sprout), two blob mascots with six moods | Players get characters to root for and laugh at |
| “Quick play” button picks a random game | **Duel-o-matic 3000** slot-machine overlay with cycling flavours and a sealed fate | Random play becomes a bit |
| Briefing “phone’s job” bullet card | **Phone-o-meter** (1–5 lit phone bars + verdict) plus duties | Answers the “role of the smartphone” question at a glance, with personality |
| Generic scorecard | **Tonight’s Scoreboard**: Pip & Lulu face off, leader gloats, trailer plots revenge | The scoreboard becomes part of the banter |
| Flat results page | **Winner showtime**: spotlight rays, confetti, happy/sore mascot poses, crown badge | Winning feels like a moment |
| No extra interaction on Home | Duel-o-matic, mascot speech bubbles, wiggling pods, in-app dialogs | More fun before a single game starts |

**What makes it playful rather than just “styled”:**

- **Mascot acting.** Pip and Lulu have faces that react — smug when leading, sweating when behind, happy when winning, sleepy when bored. They bounce when active and pop in at results.
- **Physical-feeling controls.** Buttons are thick, glossy capsules that press down; tiles lift; knobs turn; stamp badges rotate.
- **Verbal sound effects.** Copy is punchy and a little unhinged: “Fresh meat”, “Consulting the chaos…”, “A public execution”, “No dignity left behind”.
- **A ceremony for random.** The Duel-o-matic turns a simple random choice into a 1.2-second slot machine with confetti and a ratcheting dial.
- **Sound, motion and touch together.** Screens rise in, pods stagger-pop, stars twinkle, auroras drift, buttons squish, and every confirmation is paired with a synth sting and a haptic thump (all mutable).
- **Phone discipline made visible.** The Phone-o-meter makes “this game mostly keeps the phone down” a bragging point instead of fine print.

---

## 3. Visual system

### 3.1 Palette

| Token | Hex | Use |
| --- | --- | --- |
| Midnight 950 | `#0D0321` | Deepest background / shadows |
| Night 900 | `#14062D` | Page base |
| Night 700 | `#2C1260` | Glass panel base, dialogs |
| Pink | `#FF4FA8` | Pip, primary actions, active states |
| Lime | `#B8FF3D` | Lulu, CTAs, success, victory pops |
| Sun | `#FFD43B` | Tags, timers, highscores, sparkle |
| Aqua | `#2EE6D6` | Spectrum start, accents, water droplets |
| Violet | `#9B6CFF` | Ambient glow |
| White | `#FFF8F2` | Text on dark |
| Ink | `#260A4C` | Text on bright gradients (never pure black) |

Each game owns a **bright gradient pair** (text always dark ink on the pod / gradient for contrast):

| # | Game | Gradient | Flavour |
| --- | --- | --- | --- |
| 01 | Missing Link | `#FFAE4A → #FFE066` | Tangerine / sunshine |
| 02 | Plot Twist | `#B58CFF → #FF8CD1` | Orchid / candyfloss |
| 03 | Morph | `#2EE6D6 → #7DFFB2` | Aqua / mint |
| 04 | Straight Face | `#FF6BB5 → #FF9E6B` | Bubblegum / peach |
| 05 | Forbidden | `#FF637D → #FFB05C` | Hot coral / apricot |
| 06 | Read My Mind | `#6FA8FF → #B58CFF` | Periwinkle / violet |
| 07 | Letter Grab | `#B8FF3D → #FFE14D` | Sour lime / lemon |
| 08 | Frequency | `#FFDD4A → #FF8F5E` | Sunshine / sunset |

### 3.2 Typography

- **Display: Bagel Fat One** — a chubby, friendly, slightly retro display face. Used for wordmark, hero headlines, game titles, big scores, timers and round results. Always sentence case or short uppercase bursts, with generous size and tight leading.
- **UI/body: Fredoka Variable** — rounded geometric sans in 500–700. Used for body copy, buttons, labels, rules, captions.
- No mono, no serif italics: the previous “editorial + mono label” tension is gone on purpose.

### 3.3 Shape & material

- **Jelly glass panels:** `rgba(255,255,255,.05–.14)` gradients, 1.5px translucent light border, inset highlight, soft deep drop shadow, `backdrop-filter: blur(16px)`. No hard ink strokes, no offset hard shadows.
- **Candy buttons:** pill shape, vertical two-stop gradient, inset white highlight, darker colour-matched bottom edge, coloured glow. Pressing translates down onto the edge.
- **Game pods:** large-radius (34px desktop / 26px mobile) gradient cards with a glossy shine blob and dark rounded-arrow badge.
- **Glyphs:** chunky, filled sticker illustrations with dark-plum contours and glossy highlights — no thin line icons for games. Every glyph maps to the mechanic (chain links, storybook + twist, letter tiles C→T, poker face + monocle, megaphone + no-sign, crystal ball, letter grid + check, spectrum dial).
- **Backgrounds:** midnight gradient with large soft lavender/indigo/pink auroras, faint floating bubbles, and a very light grain overlay. No dot-grid paper, no stickers-on-cream.
- **Motion:** springy `cubic-bezier(.22,1.35,.36,1)` for presses and pops; idle blob bounces; burst pulse in the face-off; rotating winner rays; slot-machine wiggle in the Duel-o-matic; screen-enter rise, staggered pod/tile/step entrances, title wiggle, drifting auroras, twinkling app-wide starfield and a float on arena player chips. All animation respects `prefers-reduced-motion`.

### 3.4 Sound & haptics

Sound and touch are synthesised at runtime — there are no audio assets in the bundle:

- **Background score:** an original WebAudio loop (8 bars, 108 BPM, blip bass + plucked arpeggio + soft hats) arranged in three modes: `menu` (Welcome/Home/Briefing), `game` (duels) and `result` (showtime). Mode changes are scheduled cleanly on the audio clock.
- **SFX kit (23 synth voices):** `tap`, `confirm`, `back`, `open`, `pop`, `swoosh`, `sparkle`, `correct`, `coin`, `wrong`, `win`, `bigwin`, `lose`, `draw`, `tick` (urgent variant for the last two seconds), `timeup`, `stamp`, `twist`, `riser`, `dial` (pitch follows the dial value), `bell`, `pass`, `boing`. UI clicks/backs/confirmations are wired globally at the document level; games add beats: timer ticks in the final five seconds, board stamps, dials, twist stings, reveals, verdicts and result fanfares.
- **Haptics:** Capacitor `Haptics` on native Android (with `navigator.vibrate` fallback on the web). Existing game vibration calls route through the same `triggerHaptic()` gate. Vibration patterns distinguish stamps, correct calls, timeouts and wins.
- **Control:** a header audio button toggles master sound (music + SFX) with animated music notes; the players dialog on Home and the quit dialog in a duel expose three independent **Music / SFX / Haptics** toggles. Settings persist in `localStorage` (`squabble.audio.v1`), default on. Audio unlocks on the first user gesture and pauses when the app is backgrounded; `prefers-reduced-motion` keeps the controls but trims decorative motion.
- **Silent-room etiquette:** sound is never required to play. The copy already carries the punchlines; muting music and SFX still leaves full visual countdowns, confetti and phone-dial feedback.

### 3.5 Content voice

Short, punchy, slightly rude but affectionate. Examples from the build:

- “Big mouths. Bigger egos.”
- “Eight ridiculous word games, one long-suffering phone, and two players who really should know better.”
- “No sign-ups. No Wi-Fi. No dignity left behind.”
- “Pip is being unbearable about it. Lulu, do something.”
- “Fresh meat” (zero duels played) → “Dead even. One of you is going to make it weird.”
- “A public execution” (margin ≥ 5).

---

## 4. The mascots: Pip & Lulu

Two hand-built SVG blob characters stand in for Player 1 (pink) and Player 2 (lime) everywhere in the app.

- **Pip (pink)** has a star antenna and a rounder gumdrop body.
- **Lulu (lime)** has a two-leaf sprout and a slightly pear-shaped body.
- **Moods:** `chill`, `happy`, `hyped`, `think`, `smug`, `sore`. Each changes eyes, eyebrows, mouth and extras (sweat drop, tongue, raised brow).
- **Where they work:**
  - Welcome: face-off artwork with speech bubbles, player tiles in the setup card.
  - Home: nav score pill, scoreboard cards (leader smug + crown, trailer sore, draw smug), how-it-works cards, dialogs.
  - Briefing: rival chips, CTA dock face-off, phone-card footer.
  - Game chrome: compact score pill with both mini-blobs; handoff screens bounce the blob; turn panels carry the active blob; round results burst a happy blob; every fresh game screen and mini game state uses a blob rather than initials.
  - Result: giant happy winner blob with crown, sore loser blob, smug pair on draws.

The mascots live in `src/components/Blob.tsx` (`Blob`, `BlobFaceOff`) and are reused through `PlayerAvatar` and `PlayerChip` so every screen gets them automatically.

---

## 5. The Duel-o-matic 3000 & other fun systems

### Duel-o-matic 3000

Tapping **Surprise me** opens a dedicated dialog that:
1. picks a random game (avoiding the last one played);
2. spins through random game gradients, glyphs and titles every 80 ms for ~1.2 s;
3. settles with a bounce, confetti, and “Your fate is sealed.”;
4. offers **Spin again** or **Let’s go**.
It respects `prefers-reduced-motion` by skipping straight to the result.

### Tonight’s Scoreboard

A persistent session state (`localStorage`, key `squabble.session.v1`) holds:
- two player names (Pip/Lulu defaults),
- cumulative points across all games,
- a history of results.

The Home scoreboard shows the two players as bright pink/lime tiles with live mascot moods, a floating **VS** bolt, the current leader’s crown, a status line that changes with the state, the last duel, and a reset score action with confirmation. Editing names happens in a themed bottom dialog.

### Phone-o-meter

Every briefing explains the phone’s job three ways:
1. **Archetype name** — The Ref / The Vault / Card dealer / Game board / The dial.
2. **Phone-o-meter** — a 1–5 bar readout with a verbal verdict (“Mostly face-down”, “Pass, peek, phone down”, “Held for clues”, …). Low scores glow lime, medium glow sun, high scores glow pink.
3. **Duties** — the exact three jobs the phone performs, plus “Everything else? **You two.**”

---

## 6. The eight games

Each game is a complete stand-alone match. Scores are added to Tonight’s total; rematches add again. All timers pause/stop when leaving a phase, and quitting mid-game does not count toward the score.

### 01 · Missing Link — *word chain*

- **Hook:** “Two words. One missing trail. Talk your way from A to B.”
- **Play:** The phone shows a start word and two players’ different targets. Players alternate saying one word associated with the previous word. First to land on their own target wins the round.
- **Scoring:** 3 rounds, 1 point each. Alternate starters after a coin-toss opener.
- **Phone’s job — The Ref:** shows start + targets, 15-second turn clock, whose turn it is, round score.
- **Phone-o-meter:** 2/5 — *Mostly face-down*.
- **Content:** 56 pairs (e.g., Volcano → Pancake, Coffee → Pyramid, Stage Fright → Karaoke).

### 02 · Plot Twist — *story building*

- **Hook:** “A scene. A secret mission. One story you build together — and can’t trust.”
- **Play:** A scene is read aloud. Each player privately peeks at a secret mission, then players alternate adding one sentence to the story (3 each). After sentence 4 the phone drops a mandatory twist. After sentence 6, each player guesses the other’s mission from 4 options (the real one + 3 decoys; their own mission is excluded).
- **Scoring:** Hide your mission (opponent guesses wrong): +2. Crack theirs: +1. 3 stories.
- **Phone’s job — The Vault:** scene dealer, private mission cards (pass-and-peek), twist drop, private guess ballot, reveal and points.
- **Phone-o-meter:** 2/5 — *Pass, peek, phone down*.
- **Content:** 20 scenes, 44 missions, 18 twists.

### 03 · Morph — *word morphing*

- **Hook:** “Change one letter. Reach your word first. Don’t hand them the win.”
- **Play:** Shared chain of four-letter words. Each turn, change exactly one letter to make a real word. Each player has a different target; land on yours to win the round. Land on theirs and they win. No repeats.
- **Scoring:** 3 rounds, 1 point each.
- **Phone’s job — The Ref:** start word, both targets, 25-second turn clock, round wins.
- **Phone-o-meter:** 2/5 — *Mostly face-down*.
- **Content:** 28 curated puzzles where both targets are reachable in 3–5 everyday-word steps and never one letter apart (e.g., COLD → WARM / FIRE, BOOK → DOOR / FORK, SHIP → GROW / FROG).

### 04 · Straight Face — *bluff & detect*

- **Hook:** “A word nobody knows. A definition nobody can question. Sell it like you mean it.”
- **Play:** One player (Spinner) sees a real obscure word and its true meaning, then secretly locks in **Tell the truth** or **Spin a lie**. They deliver a definition and answer up to two questions. The other player (Sleuth) calls “It’s true” or “Pure fiction” inside 60 seconds.
- **Scoring:** Correct Sleuth = +2; fooled Sleuth = +2 for Spinner. 4 rounds (2 in each role). Tied after 4 triggers a coin-toss sudden-death round.
- **Phone’s job — The Vault:** hides the word, locks in truth/lie before the pitch (no retroactive cheating), runs the 60-second clock, reveals the truth and awards points.
- **Phone-o-meter:** 3/5 — *Pass once per round*.
- **Content:** 60 real obscure English words with verified, readable definitions (gongoozler, velleity, ultracrepidarian, sesquipedalian, …).

### 05 · Forbidden — *taboo clue sprint*

- **Hook:** “Describe the word. Just don’t say the word — or the three words everyone reaches for first.”
- **Play:** 4 turns of 60 seconds, two per player. Clue-Giver holds the phone and describes the target word without saying it or its three banned words (no spelling, “sounds like”, gestures). Guesser shouts answers. Got it = +1, Skip = fresh card.
- **Scoring:** Total correct guesses across 4 turns; highest wins. “End turn early” is available for pacing/tests.
- **Phone’s job — Card dealer:** 120-card deck, 60-second clock, live count, skip count.
- **Phone-o-meter:** 5/5 — *Held for clues*.
- **Content:** 120 cards with curated banned-word triples.

### 06 · Read My Mind — *deduction*

- **Hook:** “They’re thinking of something. Ten yes-or-no questions and 90 seconds to crack it.”
- **Play:** The Keeper privately peeks at a secret word + its category, announces the category, and may swap once. The Reader asks up to 10 yes/no questions (tap +1 after each; guesses count). On the 10th question or when 90 seconds expire, the Reader gets one final guess.
- **Scoring:** +2 per round; 4 rounds alternating roles.
- **Phone’s job — The Vault:** secret card, question tally, 90-second clock, final-guess prompt, scoring.
- **Phone-o-meter:** 2/5 — *One peek, then tally*.
- **Content:** 80 secrets across Animal, Object, Place, Food or drink, Job (16 each).

### 07 · Letter Grab — *category land-grab*

- **Hook:** “One letter. Six categories. Grab the easy ones before they’re gone.”
- **Play:** Each board shows one letter and six category tiles. Players take turns choosing any unclaimed tile, saying an answer starting with the letter, and tapping it to claim (+1). 15 seconds per turn. Passing/timing out passes the turn; two consecutive passes close the board and leave remaining tiles dead.
- **Scoring:** 3 boards × 6 tiles; most claimed tiles wins.
- **Phone’s job — Game board:** this is the most screen-forward game: it literally is the board, clock and stamp. A deliberate exception the Phone-o-meter calls out (4/5).
- **Phone-o-meter:** 4/5 — *The board is the game*.
- **Content:** 14 pre-validated boards (A, B, C, D, F, G, H, L, M, P, R, S, T, W), each with six categories and at least three natural answers per category.

### 08 · Frequency — *spectrum guessing*

- **Hook:** “Somewhere on the line between two extremes. One clue. How close can you land?”
- **Play:** 8 clues, 4 as Tuner each. Tuner sees a spectrum (e.g., Underrated ↔ Overrated) and a secret target 1–10, then says one honest clue (no numbers from the scale). Guesser drags/taps the dial. Reveal shows target vs guess.
- **Scoring:** Tuner earns 3 for exact, 2 for one away, 1 for two away, else 0.
- **Phone’s job — The dial:** secret target card, large tactile dial (pointer + keyboard accessible, `role="slider"`), reveal and scoring.
- **Phone-o-meter:** 3/5 — *Quick peek, big dial*.
- **Content:** 52 spectra.

---

## 7. Role of the smartphone — summary

| Game | Phone archetype | Phone-o-meter | Screen during main play | Main verbal behaviour |
| --- | --- | --- | --- | --- |
| Missing Link | The Ref | 2/5 | Start/targets + turn clock | Rapid word association |
| Plot Twist | The Vault | 2/5 | Pass-and-peek missions; turn/sentence cue; final guesses | Collaborative storytelling + sneaky listening |
| Morph | The Ref | 2/5 | Targets + turn clock | Spelling recall + tactical blocking |
| Straight Face | The Vault | 3/5 | Private word + 60s verdict clock | Improvised definition + interrogation |
| Forbidden | Card dealer | 5/5 | Held by Clue-Giver showing cards + timer | Fast describing + guessing |
| Read My Mind | The Vault | 2/5 | One private peek + question tally/clock | Yes/no deduction |
| Letter Grab | Game board | 4/5 | The board itself + 15s turn clock | Category recall under time pressure |
| Frequency | The dial | 3/5 | Secret target, then one drag/tap on the dial | Abstract clue-giving + reading a person |

**Phone principles**
- One device, pass-and-play, in the same room.
- Every secret is behind an explicit pass screen with “eyes off the screen” instructions.
- No free-text entry during games. The only inputs are names at setup and tap/drag controls.
- All timers are timestamp-based (`performance.now`) and freeze when phases change.
- No internet, no analytics, no accounts; content is bundled; service worker precaches the app shell.

---

## 8. Flow & screens

1. **Welcome** (`WelcomeScreen`) — brand, hero, mascot face-off with speech bubbles, two coloured player tiles with name inputs, swap corners, lime CTA, sun-strip ticker.
2. **Home** (`HomeScreen`) — nav score pill, audio toggle + settings; hero with headline “Choose your chaos.”, **Surprise me** (Duel-o-matic), How it works link, mascot face-off; Tonight’s Scoreboard; 8 game pods; bright Rules-of-the-Rumble panel; footer.
3. **Dialogs** (`Dialog`) — Duel-o-matic, edit players (with Music / SFX / Haptics switches), reset tonight, quit in-game (with the same switches).
4. **Briefing** (`BriefingScreen`) — gradient hero, rival chips, gist, 3-step how-it-plays, cheat-sheet example, how-to-win gradient banner, Ref’s job + Phone-o-meter + duties, house rules, sticky CTA dock.
5. **Game chrome** (`GameFrame`) — glass close button, game title + round meta, blob score bug, ambient glow specific to the game, floating bubbles.
6. **Game stages** — shared handoff, turn panel, timer ring, round result, score chips, plus game-specific compositions.
7. **Result** (`ResultScreen`) — spotlight showtime, winner blob + crown, draw state with twin smug blobs, player tiles with mascot moods, final scores, note about tonight’s pot, Run it back / Back to the lineup, confetti.

Navigation uses History state with `popstate` support; replacing screens on exit prevents accidentally re-entering old games. Toasts are avoided in favour of clear inline state.

**Back handling (Android hardware key + edge-swipe gestures):** on native Android, `@capacitor/app`’s `backButton` listener dispatches a cancelable `squabble:back` DOM event. Open overlays consume it first (Duel-o-matic, players dialog, reset dialog on Home; quit dialog and results on GamePlay), then Briefing/GamePlay return to Home, and an unhandled back on Home/Welcome calls `minimizeApp()` to tuck the app away like a launcher press. On the web, the same event is dispatched defensively so dialogs share one close path with Escape/backdrop.

---

## 9. Accessibility & responsiveness

- Semantic buttons, `aria-label`s on icon buttons and score bugs, `aria-live` countdown announcements, focus-visible rings in sunshine yellow, keyboard-operable dial (`role="slider"`, arrow keys/Home/End), dialog semantics (Esc closes; backdrop click closes when allowed).
- Respects `prefers-reduced-motion`: disables confetti, ticker, idle bounces and transitions; Duel-o-matic skips spinning.
- Colour is never the only differentiator: glyphs, labels, shapes, and scores carry meaning.
- Tested for horizontal overflow from 320px to 1440px on Welcome, Home, Briefing and a representative game flow; layout tested across common phone and desktop widths.
- Safe-area padding for Android gesture/notch areas — the native shell hides system bars and pads the WebView root by display-cutout insets so content never sits under the camera/status area; minimum touch target 44px.
- Sound never gates play: music, SFX and haptics each have independent on/off switches persisted on-device, plus a one-tap master mute in the nav. Captions/copy, colour, glyphs and motion all carry the same information without audio.
- Android back/gesture handling closes dialogs before navigating, so a stray edge swipe never abandons a live duel without a confirmation step.
- Text on gradients uses dark ink (`#260A4C` / `#1F330B`) for contrast; body text on dark uses `#EADFFB` / `#FFF8F2`.

---

## 10. Technical architecture

```
Squabble/
├─ src/
│  ├─ App.tsx                 history-aware router + session state, starfield, audio mode + native back listener
│  ├─ GamePlay.tsx            per-run wrapper, finish/rematch/quit confirmation, audio settings
│  ├─ components/
│  │  ├─ Blob.tsx             Pip + Lulu SVG mascots, moods, face-off art
│  │  ├─ GameGlyph.tsx        8 glossy game stickers + Squabble mark
│  │  ├─ GameFrame.tsx        game chrome, PlayerChip, PlayerAvatar, ScorePill
│  │  ├─ ResultScreen.tsx     showtime results
│  │  ├─ AudioControls.tsx    header AudioButton + Music/SFX/Haptics AudioSettings
│  │  ├─ Button.tsx / Dialog.tsx / Confetti.tsx / TimerRing.tsx / Icons.tsx / Ticker.tsx
│  ├─ data/
│  │  ├─ games.ts             game metadata, copy, colours, Phone-o-meter data
│  │  ├─ missingLink.ts       56 pairs
│  │  ├─ plotTwist.ts         20 scenes / 44 missions / 18 twists
│  │  ├─ morph.ts             28 validated puzzles
│  │  ├─ straightFace.ts      60 real words + definitions
│  │  ├─ forbidden.ts         120 cards
│  │  ├─ readMyMind.ts        5 categories × 16 secrets
│  │  ├─ letterGrab.ts        14 validated boards
│  │  └─ frequency.ts         52 spectra
│  ├─ games/                  8 self-contained state machines (hooks + render, SFX/haptics beats)
│  ├─ lib/                    types, random utils (+haptic bridge), storage, timestamp countdown, audio.ts engine
│  └─ styles/                 base.css (tokens/atoms/mascots/audio/animations), app.css (screens/chrome), games.css (game art)
├─ public/                    icon.svg, favicon.svg, icons/* (PWA)
├─ scripts/                   icons.mjs, android-assets.mjs, smoke.mjs, shoot.mjs
├─ android/                   Capacitor 9 native Android shell (generated, custom icons/splash)
├─ capacitor.config.ts
└─ vite.config.ts             React + vite-plugin-pwa manifest/workbox
```

- **Stack:** React 19, TypeScript 5.9, Vite 7, vite-plugin-pwa (Workbox), Capacitor 9 (Android), Fontsource fonts (Bagel Fat One Latin, Fredoka Variable).
- **PWA:** installable, standalone portrait, `#160A2E` theme/background, offline-ready precache (~21 entries, ~795 KB).
- **State:** pure local React state + `localStorage` (`squabble.session.v1` for names/scores/history, `squabble.audio.v1` for Music/SFX/Haptics). No network calls at runtime.
- **Audio/haptics:** `src/lib/audio.ts` is a dependency-free singleton engine — lazy `AudioContext`, master/SFX/music gains, scheduled 8-bar score loop, 23 SFX voices, visibility/app-state suspend/resume, `@capacitor/haptics` bridge with `navigator.vibrate` fallback, and a `useSyncExternalStore` settings hook. `src/components/AudioControls.tsx` renders the header mute button and the three-way settings panel.
- **Testing:** `node scripts/smoke.mjs` drives headless Chrome through every game, including drag tests on Frequency, swap/verdict flow in Read My Mind, 4–4 sudden death in Straight Face, draw states, score recording, and back-to-home checks. 8/8 games pass cleanly with zero console errors. Additional headless checks verify the AudioContext stays running in game, master mute and per-channel toggles persist, and `squabble:back` closes dialogs/toggles the quit prompt.

---

## 11. Android build

The native Android shell is generated with Capacitor (`android/`), branded with custom launcher icons (legacy, round, adaptive foreground with `#2E0E6B` background), dark purple splash screens, and an immersive fullscreen `MainActivity`.

### Fullscreen, cutouts & gesture back

- `MainActivity` calls `WindowCompat.setDecorFitsSystemWindows(window, false)` and hides `systemBars` via `WindowInsetsControllerCompat` with `BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE` (bars stay hidden; an intentional swipe from the edge only peeks them transiently). Bars are re-hidden on focus gain, resume and configuration changes (keyboard open/close).
- Draws behind cutouts (`LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS` on API 30+, `SHORT_EDGES` on API 28+), paints the native root `#14062D`, and applies only the `displayCutout` insets as padding to the WebView’s parent so interactive content never sits under a camera punch-hole/notch while the background still fills the full screen. System-bar insets are ignored because the bars are hidden. CSS safe-area top padding in `.game-bar` is removed to avoid doubling the inset.
- Portrait-locked (`android:screenOrientation="portrait"`), matching the PWA.
- `AndroidManifest.xml` enables predictive/gesture back (`android:enableOnBackInvokedCallback="true"`) and declares `VIBRATE`. `@capacitor/app` delivers back presses (including left/right edge-swipe back gestures) to the JS `backButton` listener, which drives the cancelable `squabble:back` flow; unhandled backs call `minimizeApp()`.
- Verified statically (no device/emulator attached): `aapt` confirms the package, label, SDKs, permissions, `enableOnBackInvokedCallback`, portrait orientation and launch activity; `apksigner` confirms the v2 signature; the APK bundles the built web assets including the audio engine.

### Built artifact

`releases/Squabble-v1.1-debug.apk` — 6.87 MB (7,203,230 bytes)

| Property | Value |
| --- | --- |
| Package | `games.squabble.app` |
| Label | Squabble |
| Version | 1.1 (versionCode 2) |
| minSdk / targetSdk / compileSdk | 26 / 37 / 37 |
| Permissions | `INTERNET`, `VIBRATE` |
| Orientation | Portrait |
| Signing | Android debug certificate; APK Signature Scheme v2 verified with `apksigner` |
| Launch activity | `games.squabble.app.MainActivity` |
| SHA-256 | `21BC17F8F93C7DBE9D352C954E33B456E4A45DE05F9F75767DA7D0BBE5C8C336` |

Toolchain used: Temurin JDK 21.0.13, Android SDK command-line tools 24.0 (build 17093898), `platforms/android-37.0`, `build-tools/37.0.0`, `platform-tools` 37.0.3, Gradle 9.8.2, AGP 9.4.1. `gradlew.bat assembleDebug` completed with `BUILD SUCCESSFUL`. `aapt` confirms the manifest/launcher activity/label and `apksigner` confirms a valid v2 signature; the APK contains the complete `assets/public` web bundle.

The APK is debug-signed for direct sideloading/testing:

```bash
adb install -r releases/Squabble-v1.1-debug.apk
```

For Play Store distribution, configure a release signing key and run `gradlew.bat assembleRelease` / `bundleRelease`.

### Rebuild from source

```bash
npm install
npm run build          # typecheck + web build to dist/
npx cap sync android   # copy web assets + plugins (including @capacitor/app, @capacitor/haptics) into android/
npm run android:assets # regenerate Android icons/splash if public/icon.svg changed

# android/local.properties: sdk.dir=... ; JAVA_HOME / ANDROID_HOME set
cd android
gradlew.bat assembleDebug
# output: app/build/outputs/apk/debug/app-debug.apk
```

---

## 12. Next ideas

- **Expanded score arrangements:** alternate music modes for tie-breakers or a “chaos” remix, and a subtle volume slider alongside the on/off toggles.
- **More mascot acting:** blobs peeking on pod hover, winner blob doing a little dance, streak ribbons (“Pip is on a 2-duel tear”).
- **Daily Chaos:** a seeded three-duel playlist with a shareable result card (still no backend needed).
- **Content packs:** themed pods (Office Chaos, Movie Night, Spicy) and a “custom prompts” feature kept outside the phone layer.
- **TV cast / companion mode (opt-in):** optional big-screen scoreboard via Cast while keeping the phone as referee, never required.
