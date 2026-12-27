# SQUABBLE — Design Dossier

> **One line:** Eight ridiculous word games for two players sharing one phone, wrapped in a midnight jelly-arcade world ruled by two squishy rivals.

Squabble is the redesign of the earlier “Rally” prototype. The first pass leaned on cream paper, ink outlines, hard offset shadows and a coral/cobalt/acid palette — a familiar neo-brutalist party-game look. This version throws that out completely: new name, new world, new mascots, new typography, new palette, new motion, new home and briefing screens, and a new layer of playfulness throughout (the Duel-o-matic, the Phone-o-meter, reactive mascot faces, showtime results). The eight game engines were kept because they were solid; everything around them was rebuilt.

---

## 1. The idea

**Two players. One phone. Zero chill.**

- **Audience:** friends, couples, siblings, flatmates — two people in the same room who want 5–10 minutes of laughing, arguing and trash talk.
- **Device truth (v1.2):** the phone is the arena, referee, deck, vault, dial and scoreboard. Most duels are now genuinely played on the glass — typed answers checked against a real word deck, tapped letter paths, deduction boards and forged definitions — while the room still does the talking, bluffing and gloating.
- **Session shape:** pick a duel → skim the briefing → play it out (typing, tapping, sliding, shouting) → lock accusations, steal points, trigger sudden death → see the showtime result → pick the next duel. Tonight’s total builds across games.
- **No backend, no accounts, no network:** everything is local, pass-and-play, offline-first, with all words, boards, puzzles and defeat lines bundled.

### The five design laws

1. **Playable on the glass, settled by the rules.** A duel needs real mechanics and real input, not just a prompt and an honour-system tap. Missing Link, Morph, Straight Face, Read My Mind and Letter Grab validate what players type or tap; Plot Twist scores exact hidden groups; even the spoken games (Forbidden, Frequency) have tight clocks, forced passes and structured scoring.
2. **Hard by default.** Mistakes cost points: tight clocks (12s solve / 8s steal, 15s letter turns, 20s morphs and dial locks), capped skips, capped questions (five), extreme spectrum targets, wrong-group penalties and three-strike fumbles. No participation points.
3. **Every rule must fit on a phone without scrolling five screens.** Briefings are three steps, one gist, one example, one win condition and a short rules list.
4. **Make the room louder, not the screen brighter.** Pass-the-phone moments are explicit and short. The screen tells you who should be looking at it and who should look away; spoken clues still matter in Forbidden and Frequency.
5. **Winning should feel like a game show.** The result screen is a spotlight moment for the winner and a mild insult for the loser.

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
- **The sequel pass (v1.2): harder, more playable duels.** The first v1.0 rule set leaned on talking and honour-system taps. v1.2 rebuilt six of the eight games around validated typed/tapped input and rebuilt all eight around tighter clocks, real penalties and explicit tie-breakers — while keeping the mascots, palette, sound and fullscreen Android shell.
- **The polish pass (v1.2.1–v1.2.2): scrolling + short instructions.** Removed every horizontal overflow clip from page wrappers (the hidden-scroller bug behind stuck Android WebView scrolling), contained decorative glows and the rotating result rays inside their own clip layers, compressed the mobile Welcome page to exactly one screen, and reduced each briefing to a compact one-screen sheet with an expandable full-rules drawer.
- **Phone involvement made visible.** The Phone-o-meter now honestly reads 4–5/5 for most duels because the phone is the board, vault or dial for the whole game; the briefing still explains exactly what it does (and when to pass it).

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
1. **Archetype name** — The Puzzle / The Board / The Ref / The Vault / Card dealer / The Question Board / The Dial.
2. **Phone-o-meter** — a 1–5 bar readout with a verbal verdict (“Typed answers, live clock”, “Held for the whole puzzle”, “Pass, slide, reveal”, …). Low scores glow lime, medium glow sun, high scores glow pink.
3. **Duties** — the exact three jobs the phone performs, plus “Everything else? **You two.**”

---

## 6. The eight games

Each duel is a complete stand-alone match. Scores are added to Tonight’s total; rematches add again. All timers are timestamp-based (`performance.now`), stop when a phase ends, and quitting mid-game does not count toward the score. Ties either cannot happen, go to sudden death, or settle as a draw — as noted below.

### 01 · Missing Link — *phrase-link duel*

- **Hook:** “Three clues. One missing word. Lock it before they steal it.”
- **Play:** Five puzzles. Each shows three clue words that all pair with one hidden word, before or after it (CUP · PAN · CHEESE → CAKE). The active player has **12 seconds** to type the answer. A wrong answer or timeout hands the rival an **8-second steal**. If both miss, nobody scores.
- **Scoring:** +1 to whoever solves each puzzle. Five single-point puzzles means a tie is mathematically impossible.
- **Phone’s job — The Puzzle:** shows the three clues and letter-count slots, validates the exact typed answer (normalised, no partial credit), runs the 12s solve clock and 8s steal clock, reveals the three compound links and tracks points. Phone-o-meter **4/5 — Typed answers, live clock**.
- **Content:** 64 hand-curated phrase-link puzzles, each with three clues, a single-word answer and matching compound links shown on reveal.

### 02 · Plot Twist — *hidden groups*

- **Hook:** “Sixteen words. Four secret connections. Twist the plot before they do.”
- **Play:** Three boards. Each board shuffles sixteen words hiding four groups of four (labels like `___ LIGHT` or `FIRE ___`). On your turn, tap four words and lock the group. A correct group scores and is removed; a wrong guess leaves the board intact. **The turn always passes**, right or wrong, and the board runs on a **90-second** clock.
- **Scoring:** Correct group **+2** to the locker; wrong guess **+1** to the rival. When the clock dies, remaining groups are revealed with no points. Three boards; most points wins, ties are draws.
- **Phone’s job — The Board:** shuffles the sixteen words, validates every four-word lock against the hidden solution, removes solved groups, runs the 90s clock and scores right/wrong locks. Phone-o-meter **5/5 — Held for the whole puzzle**.
- **Content:** 12 boards / 48 hand-built groups with deliberate red herrings (e.g. SUN · MOON · DAY · SPOT under `___ LIGHT` alongside TEDDY and POLAR under “Bears” on the same board).

### 03 · Morph — *word ladder duel*

- **Hook:** “One letter. One word. Reach your target before they reach theirs.”
- **Play:** Three rounds. Each round starts with a four-letter word and a public target for each player, both 3–5 single-letter steps away and never adjacent to the start or each other. The active player types a real four-letter word that changes **exactly one letter in place**. A valid morph replaces the word in play and passes the **20-second** turn. No word may repeat in a round.
- **Scoring:** Reaching your own target is **+2**. Typing the rival’s target gifts them the round (+2). A timeout, tapping “Stuck”, or **three rejected words in a turn** loses the round (+2 to the rival). Three rounds of 2 points cannot tie: 6–0, 4–2, 2–4 or 0–6.
- **Phone’s job — The Ref:** shows the start word and both public targets, validates length, dictionary membership, single-position difference, repeats and three-strike fumbles in real time, runs the turn clock and round score. Phone-o-meter **4/5 — Typed, validated, timed**.
- **Content:** 52 BFS-generated puzzles over a 2,380-word four-letter deck (ENABLE1 ∩ 50k frequency + modern supplement). Rejected words are counted, not silently ignored.

### 04 · Straight Face — *bluff & detect*

- **Hook:** “A ridiculous word. One forged definition. Can they spot the fake?”
- **Play:** Four base rounds, two as Spinner and two as Sleuth. The Spinner sees the real obscure word, its part of speech and its true meaning, then has **45 seconds** to type an original fake definition (at least 3 words and 12 characters, cannot include the secret word or copy the real definition). The phone shuffles the real and fake definitions as A/B and passes to the Sleuth, who has **20 seconds** to lock which is real.
- **Scoring:** Sleuth picks the true definition: **Sleuth +2**. Sleuth picks the bluff: **Spinner +2**. Spinner freezes at 45s: Sleuth +2. Sleuth freezes at 20s: Spinner +2. Tied 4–4 after four rounds triggers **sudden death** with a fresh word and a coin-toss Spinner; +2 decides the duel.
- **Phone’s job — The Vault:** shows the word and truth to the Spinner only, validates and stores the typed lie, shuffles both definitions, runs both clocks and reveals the truth, the bluff, both picks and the maths. Phone-o-meter **4/5 — Typed lies, timed verdict**.
- **Content:** 60 verified obscure English words with definitions (gongoozler, velleity, ultracrepidarian, bumbledom, …); the lies are live-written each round.

### 05 · Forbidden — *taboo clue sprint*

- **Hook:** “Describe the word. Just don’t say the word — or the three words everyone reaches for first.”
- **Play:** Four turns of **45 seconds**, two per player. The Clue-Giver holds the phone and describes each target without saying it, any of its three banned words, spelling, rhymes or hand signals. “Got it! +1” deals the next card; “Skip” deals a fresh card and is capped at **three skips per turn**; the timer ends the turn automatically. “End turn early” is available for pacing.
- **Scoring:** +1 per correct card. Highest total after four turns wins; a tie is a draw.
- **Phone’s job — Card dealer:** deals the harder deck, runs the 45-second clock, counts points and enforces the three-skip limit. Phone-o-meter **5/5 — Held for clues**.
- **Content:** 153 cards — the original 120 plus 33 harder late-night prompts (NOSTALGIA, DOOMSCROLLING, MIDLIFE CRISIS, BAD HAIR DAY, GROUP PROJECT, …).

### 06 · Read My Mind — *deduction duel*

- **Hook:** “Ten suspects. Five questions. Sixty seconds to read their mind.”
- **Play:** Four base rounds, alternating Keeper. The Keeper peeks at a secret word and its category, announces the category, and passes the phone. The Reader sees ten suspects plus 12–14 yes/no question chips. They may tap up to **five** question chips; the app answers each one from the secret’s truth table, logs it, and automatically strikes out every suspect that contradicts an answer. The Reader may accuse at any time by selecting a surviving suspect and locking it.
- **Scoring:** Reader locks the secret: **Reader +2**. Wrong accusation, or the **60-second** clock expires with no selected suspect: **Keeper +2**. Tied 4–4 after four rounds triggers **sudden death** with a fresh secret and a coin-toss Keeper.
- **Phone’s job — The Question Board:** hides the secret from the Reader, knows every answer, answers the chips, eliminates impossible suspects, runs the five-question cap and 60s clock, and judges the accusation. Phone-o-meter **5/5 — Held while deducing**.
- **Content:** 4 categories × 10 suspects (Animal; Place; Food & drink; Force of nature) with hand-authored truth tables across 12–14 question chips each. Every game’s optimal decision tree is at most 5 questions deep, so a perfect Reader can always crack it — five questions just leaves no room for sloppy ones.

### 07 · Letter Grab — *word hunt*

- **Hook:** “Sixteen letters. Trace a chain. Grab longer words than your rival before time runs out.”
- **Play:** Three boards. Each board rolls sixteen standard Boggle-style dice into a fresh 4×4 grid (Q appears as QU and counts as two letters). Players alternate **four turns each**, **15 seconds per turn**. On your turn, tap a chain of touching tiles (sideways, up/down or diagonally; no tile twice in one word) to spell a real 3–8 letter word from the deck, then Grab it. Tap the last tile again or Clear to edit the chain. Pass or timeout burns the turn; two passes in a row end the board immediately.
- **Scoring:** Words pay by length: 3→1, 4→2, 5→3, 6→4, 7→6, 8→8. Highest total after three boards wins; a tie is a draw.
- **Phone’s job — The Board:** rolls the dice, renders the grid, traces and validates every word against the 22,432-word deck, rejects repeats, awards length points and runs the 15-second turn clock. Phone-o-meter **5/5 — Held for the whole board**.
- **Content:** 16-die standard letter set; 22,432-word dictionary of 3–8 letter words (ENABLE1 intersected with the 50k most frequent English words, plus a small hand-picked modern supplement: selfie, emoji, ramen, axolotl, guacamole, …).

### 08 · Frequency — *spectrum mind read*

- **Hook:** “A hidden spot on a 1–10 spectrum. One clue. Land the dial.”
- **Play:** Six clues, three as Tuner each. The Tuner sees a spectrum (e.g. Underrated ↔ Overrated) and a secret target, weighted toward the awkward extremes (1–3 or 8–10) 65% of the time, then says **one spoken clue** out loud (no numbers or “middle”). The Guesser has **20 seconds** to slide the dial and lock it; the dial auto-locks wherever it sits when the clock expires.
- **Scoring:** Both roles score on the gap. Tuner: 3/2/1 for zero/one/two away, else 0. Guesser: 4/3/2 for the same distances, else 0. Because the Guesser always earns one point more than the Tuner at every scoring distance, intentionally tanking the dial always costs the Guesser more than it denies the Tuner — both players want an accurate read. Highest total after six clues wins; ties are draws.
- **Phone’s job — The Dial:** hides the target from the Guesser, shows the secret target to the Tuner only, becomes a tactile dial with pointer/keyboard support (`role="slider"`), runs the 20-second lock clock, reveals target/dial/distance and scores both roles. Phone-o-meter **4/5 — Pass, slide, reveal**.
- **Content:** 52 hand-written spectra.

---

## 7. Role of the smartphone — summary

| Game | Phone archetype | Phone-o-meter | Screen during main play | Main human skill |
| --- | --- | --- | --- | --- |
| Missing Link | The Puzzle | 4/5 | Three clue tiles, answer slots, typed input, 12s ring → 8s steal | Word-link recall + fast spelling |
| Plot Twist | The Board | 5/5 | 16-word grid, four-tile selection, solved rows, 90s ring | Spot hidden categories and avoid red herrings |
| Morph | The Ref | 4/5 | Targets, current word tiles, typed morph input, 20s ring, fumble dots | Spelling + word-ladder planning |
| Straight Face | The Vault | 4/5 | Real word + truth, typed bluff field (45s), shuffled A/B definitions (20s) | Improvised definitions + lie detection |
| Forbidden | Card dealer | 5/5 | Held by Clue-Giver: card + 45s ring + 3-skip counter | Fast describing + guessing |
| Read My Mind | The Question Board | 5/5 | Category, question chips, answer log, auto-struck suspect grid, 60s ring | Choosing questions + deduction |
| Letter Grab | The Board | 5/5 | Rolled 4×4 letter grid, traced chain bar, claims strip, 15s ring | Word spotting + spatial chain planning |
| Frequency | The Dial | 4/5 | Secret target peek, tactile 1–10 dial, 20s ring, dual-role awards | Abstract clue-giving + reading a person |

**Phone principles**
- One device, pass-and-play, in the same room.
- Every secret is behind an explicit pass screen with “eyes off the screen” instructions: Spinner word, Sleuth definitions, Keeper secret, Tuner target, Forbidden cards.
- Text entry is limited to in-game answers (Missing Link, Morph, Straight Face bluff) and setup names; everything else is tap, slider drag or timer-driven. Missing Link and Morph answers and Straight Face lies are validated/stored by the app; no free-form chat or keyboards mid-turn beyond one answer.
- All timers are timestamp-based (`performance.now`) and stop when their phase changes; dials auto-lock and guesses auto-resolve on timeout.
- No internet, no analytics, no accounts; content and dictionary are bundled; the service worker precaches the app shell.

---

## 8. Flow & screens

1. **Welcome** (`WelcomeScreen`) — brand, hero, mascot speech bubbles on desktop, two coloured player tiles with name inputs, swap corners, lime CTA, sun-strip ticker. Mobile spacing is compressed so the whole page (including the CTA, fine print and, when viewport height > 700px, the ticker) fits one screen at 360×640 through 430×932 with zero scroll; on short 320×568 screens it scrolls normally. The ticker is hidden at ≤700px viewport height so it never leaves a tiny cut-off scroll.
2. **Home** (`HomeScreen`) — nav score pill, audio toggle + settings; hero with headline “Choose your chaos.”, **Surprise me** (Duel-o-matic), How it works link, mascot face-off; Tonight’s Scoreboard; 8 game pods with the new duel hooks; house-rules panel (“The phone is the arena. The grudges are yours.”); footer.
3. **Dialogs** (`Dialog`) — Duel-o-matic, edit players (with Music / SFX / Haptics switches), reset tonight, quit in-game (with the same switches).
4. **Briefing** (`BriefingScreen`) — compact one-screen sheet: gradient hero (title, hook, pills, rivals), three short steps, a bright “How to win” card and a single collapsed row for full details. Opening “Full rules, example & phone’s job” reveals the sample round, house rules, Phone-o-meter, duties and “Everything else? You two.” The sticky Start duel dock stays fixed at the bottom. Default length fits a 390×844 screen (844px tall) and scrolls normally on smaller phones.
5. **Game chrome** (`GameFrame`) — glass close button, game title + round meta, blob score bug, ambient glow specific to the game, floating bubbles.
6. **Game stages** — shared handoff, turn panel, timer ring, round result and score chips, plus game-specific typed inputs (Missing Link, Morph, Straight Face), the Plot Twist group grid, Read My Mind’s question/suspect board, Letter Grab’s traced 4×4 letter grid, Frequency’s dial, and Forbidden’s card deck.
7. **Result** (`ResultScreen`) — spotlight showtime, winner blob + crown, draw state with twin smug blobs, player tiles with mascot moods, final scores, note about tonight’s pot, Run it back / Back to the lineup, confetti.

Navigation uses History state with `popstate` support; replacing screens on exit prevents accidentally re-entering old games. Toasts are avoided in favour of clear inline state.

**Back handling (Android hardware key + edge-swipe gestures):** on native Android, `@capacitor/app`’s `backButton` listener dispatches a cancelable `squabble:back` DOM event. Open overlays consume it first (Duel-o-matic, players dialog, reset dialog on Home; quit dialog and results on GamePlay), then Briefing/GamePlay return to Home, and an unhandled back on Home/Welcome calls `minimizeApp()` to tuck the app away like a launcher press. On the web, the same event is dispatched defensively so dialogs share one close path with Escape/backdrop.

---

## 9. Accessibility & responsiveness

- Semantic buttons, `aria-label`s on icon buttons and score bugs, `aria-live` countdown announcements, focus-visible rings in sunshine yellow, keyboard-operable dial (`role="slider"`, arrow keys/Home/End), dialog semantics (Esc closes; backdrop click closes when allowed).
- Respects `prefers-reduced-motion`: disables confetti, ticker, idle bounces and transitions; Duel-o-matic skips spinning.
- Colour is never the only differentiator: glyphs, labels, shapes, and scores carry meaning.
- Tested for horizontal overflow from 320px to 1440px on Welcome, Home, Briefing and a representative game flow; layout tested across common phone and desktop widths.
- Scrolling: **page wrappers set no `overflow-x` at all** (`body`, `.app-root`, `.app-screen`, `.welcome`, `.home`, `.briefing`, `.game-shell`, `.result-screen`) so they can never become inner scroll containers and swallow wheel/touch scrolling on Android WebView. Horizontal fit is preserved instead by keeping decorations inside their own clipped layers: `.briefing__glow` stays within the viewport width; the rotating result rays live inside `.result-rays` (`overflow: hidden; pointer-events: none`, extended to the screen gutters); cards, confetti, tickers and bubbles already clip their own decorative children. `html` no longer forces smooth scrolling, so screen changes reset instantly.
- Read My Mind’s question bank flows as a responsive grid (two columns at ≥360px, one at 320px) instead of a nested scroll box, so the whole page scrolls naturally.
- Welcome page fit: compact mobile spacing + shorter lede/chips + hidden ticker on ≤700px-tall phones eliminates the 50px “tiny scroll” ticker peek. Measured `docH === innerHeight` (zero page scroll) at 360×640, 375×667, 360×720, 390×844, 393×852, 412×915 and 430×932; at 320×568 the page is 626px tall and scrolls its full 58px range to reach the fine print.
- Bottoms/overlays never trap the page: the briefing CTA and dialogs are the only fixed layers, and the briefing includes 124px bottom padding so the last content clears the sticky Start duel dock.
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
│  │  ├─ games.ts             game metadata, copy, colours, Phone-o-meter data (v1.2 rules)
│  │  ├─ wordList.ts          22,432-word dictionary (3-8 letters) + 2,380 four-letter set
│  │  ├─ missingLink.ts       64 phrase-link puzzles
│  │  ├─ plotTwist.ts         12 boards / 48 hidden groups
│  │  ├─ morph.ts             52 BFS-generated ladders
│  │  ├─ straightFace.ts      60 obscure words + definitions
│  │  ├─ forbidden.ts         153 taboo cards
│  │  ├─ readMyMind.ts        4 categories × 10 suspects with truth-table questions
│  │  ├─ letterGrab.ts        16 Boggle dice + scoring helpers
│  │  └─ frequency.ts         52 spectra
│  ├─ games/                  8 self-contained state machines (hooks + render, typed/tapped input, SFX/haptics beats)
│  ├─ lib/                    types, random utils (+haptic bridge), storage, timestamp countdown, audio.ts engine
│  └─ styles/                 base.css (tokens/atoms/mascots/audio/animations), app.css (screens/chrome), games.css (game art + v1.2 duels)
├─ public/                    icon.svg, favicon.svg, icons/* (PWA)
├─ scripts/                   icons.mjs, android-assets.mjs, smoke.mjs, shoot.mjs
├─ android/                   Capacitor 9 native Android shell (generated, custom icons/splash)
├─ capacitor.config.ts
└─ vite.config.ts             React + vite-plugin-pwa manifest/workbox
```

- **Stack:** React 19, TypeScript 5.9, Vite 7, vite-plugin-pwa (Workbox), Capacitor 9 (Android, App, Haptics), Fontsource fonts (Bagel Fat One Latin, Fredoka Variable).
- **PWA:** installable, standalone portrait, `#160A2E` theme/background, offline-ready precache (21 entries, 1012.26 KiB including the bundled word deck).
- **State:** pure local React state + `localStorage` (`squabble.session.v1` for names/scores/history, `squabble.audio.v1` for Music/SFX/Haptics). No network calls at runtime.
- **Content pipeline:** the word deck (`src/data/wordList.ts`) is generated offline from ENABLE1 intersected with the 50k most frequent English words plus a small hand-picked modern supplement (22,432 words, 3–8 letters; 2,380 four-letter words). Morph puzzles are BFS-generated over that deck so both targets are always 3–5 legal steps apart and never adjacent to start or each other. Missing Link, Plot Twist, Read My Mind and Frequency content are hand-authored; Forbidden and Straight Face were extended in place.
- **Audio/haptics:** `src/lib/audio.ts` is a dependency-free singleton engine — lazy `AudioContext`, master/SFX/music gains, scheduled 8-bar score loop, 23 SFX voices, visibility/app-state suspend/resume, `@capacitor/haptics` bridge with `navigator.vibrate` fallback, and a `useSyncExternalStore` settings hook. `src/components/AudioControls.tsx` renders the header mute button and the three-way settings panel.
- **Testing:** `node scripts/smoke.mjs` drives headless Chrome through every new duel end to end: typed Missing Link solves, wrong guesses and steals; Plot Twist group locks and penalties; Morph dictionary-BFS solves, invalid-word rejection and fumbles; Straight Face typed bluff, validation error, shuffle selection, 4–4 sudden death; Forbidden skip cap and scoring; Read My Mind question chips, auto-elimination, correct/incorrect accusations and sudden death; Letter Grab real adjacency-path words against the dictionary, claims and early double-pass board closes; Frequency dial drags with both role awards checked against distances. 8/8 games pass cleanly with zero console errors. Additional headless checks verify the AudioContext stays running in game, master mute and per-channel toggles persist, `squabble:back` closes dialogs/toggles the quit prompt, no screen (Welcome, Home, every briefing closed/open, all eight game plays, showtime result) overflows horizontally from 320px to 1366px, the Welcome page fits one screen with zero scroll at 360×640 / 375×667 / 360×720 / 390×844 / 393×852 / 412×915 / 430×932 and scrolls its full 58px range at 320×568, closed briefings fit 390×844 while scrolling normally at 360×640 and 320×568, expanded briefings scroll, and real wheel + touch gestures scroll Home, briefings, Read My Mind and the result screen with no overflow clipping on page wrappers (verified before/after by injecting `overflow: visible` and by removing all wrapper overflow rules in v1.2.2).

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

`releases/Squabble-v1.2.2-debug.apk` — 6.95 MB (7,288,662 bytes)

| Property | Value |
| --- | --- |
| Package | `games.squabble.app` |
| Label | Squabble |
| Version | 1.2.2 (versionCode 5) |
| minSdk / targetSdk / compileSdk | 26 / 37 / 37 |
| Permissions | `INTERNET`, `VIBRATE` |
| Orientation | Portrait |
| Signing | Android debug certificate; APK Signature Scheme v2 verified with `apksigner` |
| Launch activity | `games.squabble.app.MainActivity` |
| SHA-256 | `AECC1C4736B90D6E50C8B473384A6E459768528FEB894A37EFE13DEABFFCDA02` |

Toolchain used: Temurin JDK 21.0.13, Android SDK command-line tools 24.0 (build 17093898), `platforms/android-37.0`, `build-tools/37.0.0`, `platform-tools` 37.0.3, Gradle 9.8.2, AGP 9.4.1. `gradlew.bat assembleDebug` completed with `BUILD SUCCESSFUL`. `aapt` confirms the manifest/launcher activity/label and `apksigner` confirms a valid v2 signature; the APK contains the complete `assets/public` web bundle (`index--i1fEz_d.js`, 597,764 bytes; `index-DxVxlpo9.css`, 189,511 bytes, including the 22,432-word deck, compact briefings, compact Welcome and the no-wrapper-overflow scrolling fix).

The APK is debug-signed for direct sideloading/testing:

```bash
adb install -r releases/Squabble-v1.2.2-debug.apk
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
