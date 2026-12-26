import type { GameId } from '../lib/types';

export interface GameExample {
  label: string;
  lines: string[];
}

export interface GameDef {
  id: GameId;
  number: string;
  title: string;
  kicker: string;
  hook: string;
  description: string;
  minutes: string;
  vibe: string;
  /** Short badge for game pods: what job the phone does. */
  phoneRole: string;
  /** One-line summary of the phone's role for the briefing screen. */
  phoneSummary: string;
  /** How much of the game happens on the phone (1 = mostly down, 5 = held the whole time). */
  phoneUse: 1 | 2 | 3 | 4 | 5;
  phoneVerdict: string;
  phoneDuties: string[];
  /** Bright gradient pair, dark-ink friendly. */
  accent: string;
  accent2: string;
  /** Ambient glow behind the game screens. */
  glow: string;
  /** Ink colour for text placed on the gradient. */
  onAccent: string;
  steps: string[];
  win: string;
  rules: string[];
  example: GameExample;
}

const INK = '#260A4C';

export const GAMES: GameDef[] = [
  {
    id: 'missing-link',
    number: '01',
    title: 'Missing Link',
    kicker: 'Phrase-link duel',
    hook: 'Three clues. One missing word. Lock it before they steal it.',
    description:
      'A fast word-puzzle duel. Every puzzle shows three clue words that all pair with one hidden word — before or after it. Take turns typing the link under a 12-second clock; miss it and your rival gets 8 seconds to steal the point.',
    minutes: '4–6 min',
    vibe: 'Word puzzles',
    phoneRole: 'The Puzzle',
    phoneSummary:
      'Holds all three clues, checks every typed answer against the official link and runs the 12-second solve and 8-second steal clocks.',
    phoneUse: 4,
    phoneVerdict: 'Typed answers, live clock',
    phoneDuties: [
      'Shows three clues that share one missing link word',
      'Checks your typed answer and runs the 12s solve then 8s steal',
      'Tracks one point per puzzle across five puzzles',
    ],
    accent: '#FFAE4A',
    accent2: '#FFE066',
    glow: 'rgba(255, 174, 74, 0.34)',
    onAccent: INK,
    steps: [
      'Read three clues that all pair with one missing word.',
      'Type the link within 12 seconds — or your rival gets an 8-second steal.',
      'Solve it for +1. Five puzzles, one point each.',
    ],
    win: 'Five puzzles, one point each — no ties possible. Most points takes the duel.',
    rules: [
      'The link can sit before or after each clue: tooth + BRUSH, paint + BRUSH, hair + BRUSH.',
      'Only the exact one-word answer counts. Spelling mistakes and near misses end your attempt.',
      'One submission per attempt. If the starter misses, the rival gets one 8-second steal shot.',
      'If both miss, the puzzle is a dead link and nobody scores. The app tracks every point.',
    ],
    example: {
      label: 'CUP · PAN · CHEESE',
      lines: [
        'CUP + CAKE = cupcake · PAN + CAKE = pancake · CHEESE + CAKE = cheesecake',
        'Type CAKE within 12 seconds. Miss it and your rival gets 8 seconds to steal the point.',
      ],
    },
  },
  {
    id: 'plot-twist',
    number: '02',
    title: 'Plot Twist',
    kicker: 'Hidden groups',
    hook: 'Sixteen words. Four secret connections. Twist the plot before they do.',
    description:
      'Sixteen words hide four groups of four — every group shares a secret connection. Take turns tapping four words and locking the group. Right: +2. Wrong: your rival banks +1. Solve all four or beat the 90-second clock.',
    minutes: '5–7 min',
    vibe: 'Thinky & tactical',
    phoneRole: 'The Board',
    phoneSummary:
      'Deals sixteen shuffled words, validates every group of four against the hidden solution and runs the 90-second puzzle clock.',
    phoneUse: 5,
    phoneVerdict: 'Held for the whole puzzle',
    phoneDuties: [
      'Shuffles sixteen words that hide four secret groups of four',
      'Checks each locked group and reveals solved categories',
      'Runs the 90-second clock and keeps the points from right and wrong locks',
    ],
    accent: '#B58CFF',
    accent2: '#FF8CD1',
    glow: 'rgba(181, 140, 255, 0.36)',
    onAccent: INK,
    steps: [
      'Tap four words that share a hidden link and lock the group.',
      'Correct group: +2 and it leaves the board. Wrong guess: rival +1.',
      'Turns always pass. Clear three 90-second boards; highest score wins.',
    ],
    win: 'Three boards. Correct group +2; wrong guess hands your rival +1. Most points wins; ties are draws.',
    rules: [
      'A group is exactly four remaining words. No partial credit and no “sort of” connections.',
      'The turn passes after every locked group — right or wrong — so nobody can run the board.',
      'A wrong guess costs no group, but your rival banks +1. Precision matters.',
      'When 90 seconds run out, any groups still hidden are revealed and score nothing.',
    ],
    example: {
      label: 'One full 16-word board',
      lines: [
        '___ LIGHT: SUN · MOON · DAY · SPOT → sunlight, moonlight, daylight, spotlight',
        'Lock all four for +2. Guess a mixed bag instead and your rival takes +1.',
      ],
    },
  },
  {
    id: 'morph',
    number: '03',
    title: 'Morph',
    kicker: 'Word ladder duel',
    hook: 'One letter. One word. Reach your target before they reach theirs.',
    description:
      'A typed four-letter word ladder duel. Change exactly one letter in place to make a real word, pass the clock and race to your secret target. Hit your own target for +2 — or accidentally type theirs and gift them the round.',
    minutes: '5–7 min',
    vibe: 'Thinky & tense',
    phoneRole: 'The Ref',
    phoneSummary:
      'Shows both targets, validates every typed morph against the word deck and runs the 20-second turn clock with three-strike fumbles.',
    phoneUse: 4,
    phoneVerdict: 'Typed, validated, timed',
    phoneDuties: [
      'Shows the start word and both public targets — the race is the game',
      'Checks that each typed word changes exactly one letter and is a real word',
      'Runs the 20-second clock, counts fumbles and awards 2 points per round',
    ],
    accent: '#2EE6D6',
    accent2: '#7DFFB2',
    glow: 'rgba(46, 230, 214, 0.3)',
    onAccent: '#10263A',
    steps: [
      'Type a real four-letter word changing exactly one letter in place.',
      'Valid morphs pass the 20s turn. Hit your own target for +2.',
      'Timeout, give-up or three rejected words loses the round. Three rounds.',
    ],
    win: 'Three rounds × 2 points. Hit your target first (or survive their mistakes) to take the round. No ties.',
    rules: [
      'Type real four-letter words from the game’s dictionary only. Made-up words are rejected.',
      'Change exactly one letter, in place. No anagrams, no adding or dropping letters.',
      'No repeating a word from the round. Valid words from the dictionary deck only — obscure words may work if they’re real.',
      'Three rejected words in a turn, a timeout, or tapping “Stuck” loses the round. Typing your opponent’s target also loses it instantly.',
      '20 seconds a turn. The clock restarts every time a valid morph passes the word.',
    ],
    example: {
      label: 'COLD → WARM in four changes',
      lines: [
        'COLD → CORD → CARD → WARD → WARM',
        'Every step changes exactly one letter, in place, and every word is real.',
      ],
    },
  },
  {
    id: 'straight-face',
    number: '04',
    title: 'Straight Face',
    kicker: 'Bluff & detect',
    hook: 'A ridiculous word. One forged definition. Can they spot the fake?',
    description:
      'One player is handed a real, wonderfully obscure word and its true meaning. They type an original lie that sounds just as convincing. The other sees both definitions shuffled and has 20 seconds to call which is real. Spot truth: +2. Sell the bluff: +2.',
    minutes: '6–8 min',
    vibe: 'Bluffing',
    phoneRole: 'The Vault',
    phoneSummary:
      'Shows the real word and meaning to the Spinner, holds their typed bluff, then deals two anonymous definitions to the Sleuth under a clock.',
    phoneUse: 4,
    phoneVerdict: 'Typed lies, timed verdict',
    phoneDuties: [
      'Shows the secret word and true definition to the Spinner only',
      'Checks the Spinner’s typed lie and shuffles it with the truth',
      'Runs the 45-second lie clock and 20-second verdict clock, then reveals both',
    ],
    accent: '#FF6BB5',
    accent2: '#FF9E6B',
    glow: 'rgba(255, 107, 181, 0.34)',
    onAccent: INK,
    steps: [
      'Spinner: study the word and real meaning, then type a fake definition in 45s.',
      'Sleuth: pick which of the two shuffled definitions is real, in 20s.',
      'Spot truth: Sleuth +2. Swallow the bluff: Spinner +2. 4–4 goes to sudden death.',
    ],
    win: 'Four rounds, +2 per win. Tied after four? One sudden-death bluff decides it.',
    rules: [
      'The bluff must be original: at least three words, at least twelve characters, and it can’t include the secret word or copy the real definition.',
      'No winking, no “I can’t do this” — if you’re the Spinner, commit to the nonsense.',
      'The Spinner has 45 seconds to type the bluff; freeze and the Sleuth takes the points. The Sleuth has 20 seconds to pick A or B; freeze and the Spinner takes them.',
      'No dictionaries, no search engines, no phoning a clever friend. Just you, the word and the fib.',
    ],
    example: {
      label: 'The word: velleity (noun)',
      lines: [
        'Real meaning: “a wish or inclination too weak to lead to any action.”',
        'Bluff idea: “A formal complaint filed against a medieval baker.” Now make the truth sound fake.',
      ],
    },
  },
  {
    id: 'forbidden',
    number: '05',
    title: 'Forbidden',
    kicker: 'Taboo clue sprint',
    hook: 'Describe the word. Just don’t say the word — or the three words everyone reaches for first.',
    description:
      'The fastest mouth in the room vs the clock. In 45 seconds, get your partner to guess as many words as possible without saying the target or any of its three banned words. Only three skips a turn. Four turns — most correct guesses wins.',
    minutes: '5–6 min',
    vibe: 'Loud & frantic',
    phoneRole: 'Card dealer',
    phoneSummary:
      'Deals the taboo cards, runs a tighter 45-second clock per turn and counts points and the three-skip limit. The Guesser never needs to see the screen.',
    phoneUse: 5,
    phoneVerdict: 'Held for clues',
    phoneDuties: [
      'Deals harder cards with a target word and three banned words',
      'Runs the 45-second sprint clock for every turn',
      'Counts correct guesses, caps skips at three and keeps the score',
    ],
    accent: '#FF637D',
    accent2: '#FFB05C',
    glow: 'rgba(255, 99, 125, 0.34)',
    onAccent: INK,
    steps: [
      'Clue-Giver holds the screen and describes the word without saying it or three banned words.',
      'No spelling, rhymes or gestures. Three skips only per 45-second turn.',
      'Tap “Got it! +1” for each correct guess. Four turns in total.',
    ],
    win: 'Four 45-second turns, two each. +1 per correct guess. Most points wins; tied is a draw.',
    rules: [
      'No forms of the target or banned words either: if “pedal” is banned, “pedalling” is banned too.',
      'No spelling, no initials, no “sounds like”, no hand signals. Charades is a different game.',
      'Say a banned word and that card is dead: skip it (if you have a skip left) and move on. No points, no arguing.',
      'Only three skips per turn — the clock does not stop. Running out of skips means living with the card you’ve got.',
      'No passing the screen to the Guesser mid-turn. One clue-giver owns the phone for the whole sprint.',
    ],
    example: {
      label: 'Sample card',
      lines: [
        'Target: BICYCLE · Banned: ride, pedal, wheels',
        '“It has a seat, a chain and a bell. Ideally not on a tightrope.” Easy. Next card — and watch the clock.',
      ],
    },
  },
  {
    id: 'read-my-mind',
    number: '06',
    title: 'Read My Mind',
    kicker: 'Deduction duel',
    hook: 'Ten suspects. Five questions. Sixty seconds to read their mind.',
    description:
      'A true deduction duel. The Keeper peeks at one secret word from a category; the Reader sees ten suspects and a board of yes/no question chips. The app answers each question truthfully and crosses out impossible suspects. Five questions, 60 seconds, one final accusation.',
    minutes: '5–7 min',
    vibe: 'Deduction',
    phoneRole: 'The Question Board',
    phoneSummary:
      'Hides the secret from the Reader, then answers up to five yes/no question chips from the Keeper’s secret and rules out impossible suspects automatically.',
    phoneUse: 5,
    phoneVerdict: 'Held while deducing',
    phoneDuties: [
      'Shows the secret word and category to the Keeper only',
      'Answers question chips from the secret and strikes out impossible suspects',
      'Runs the 60-second clock, counts the five-question limit and judges the final accusation',
    ],
    accent: '#6FA8FF',
    accent2: '#B58CFF',
    glow: 'rgba(111, 168, 255, 0.36)',
    onAccent: INK,
    steps: [
      'Keeper: peek at the secret, announce its category, pass the phone.',
      'Reader: tap up to 5 question chips; the app answers and strikes out suspects.',
      'Lock a suspect in 60s. Right: Reader +2. Wrong/timeout: Keeper +2. 4–4 → sudden death.',
    ],
    win: 'Four rounds. Reader cracks it: +2; otherwise Keeper +2. Tied at 4–4? Sudden-death round.',
    rules: [
      'Five question chips per round, each usable once. Question chips and suspects stay on screen so you can plan.',
      'The app’s answer is final — it knows the Keeper’s secret and automatically crosses out every suspect that contradicts an answer.',
      'You may accuse at any time by tapping a surviving suspect and locking it. Tapping an eliminated suspect does nothing.',
      'The 60-second clock runs during questions. If it expires, your currently selected suspect counts as the accusation; if none is selected, the Keeper wins.',
      'The Keeper stays poker-faced and never reveals the secret. Sudden death uses a fresh secret.',
    ],
    example: {
      label: 'Category: Animal',
      lines: [
        'Suspects include Flamingo, Axolotl, Pangolin, Octopus and six more.',
        '“Is it a bird?” Yes → only Flamingo survives. Ask “Does it live underwater?” No confirms it. Lock Flamingo.',
      ],
    },
  },
  {
    id: 'letter-grab',
    number: '07',
    title: 'Letter Grab',
    kicker: 'Word hunt',
    hook: 'Sixteen letters. Trace a chain. Grab longer words than your rival before time runs out.',
    description:
      'A real-time word hunt on a shared 4×4 letter board. On your turn, tap touching letters to spell a real word of 3–8 letters and grab it before the 15-second clock runs dry. Longer words pay much more. Four turns each per board; three boards decide it.',
    minutes: '5–7 min',
    vibe: 'Fast & spatial',
    phoneRole: 'The Board',
    phoneSummary:
      'Rolls a fresh 4×4 letter board, validates every traced word against the word deck, scores it by length and runs a 15-second turn clock.',
    phoneUse: 5,
    phoneVerdict: 'Held for the whole board',
    phoneDuties: [
      'Rolls sixteen letter tiles from sixteen dice — a new board every round',
      'Checks that each traced word uses touching tiles, is real, and hasn’t been grabbed yet',
      'Scores words by length (1 to 8 points) and enforces the 15-second turn clock',
    ],
    accent: '#B8FF3D',
    accent2: '#FFE14D',
    glow: 'rgba(184, 255, 61, 0.3)',
    onAccent: '#1F330B',
    steps: [
      'Trace touching letters on the 4×4 board to spell a real 3–8 letter word.',
      'Grab it in 15s: 3 letters = 1 point up to 8 = 8 points.',
      'Four turns each per board. Two passes in a row end a board. Three boards.',
    ],
    win: 'Three boards, four turns each. Words pay 3→1 up to 8→8 points. Highest total wins; tied is a draw.',
    rules: [
      'Each next letter must touch the previous one, including diagonally. Tiles can’t be reused inside the same word.',
      'Words must be 3–8 letters and appear in the game’s word deck. Q shows as QU (it counts as two letters).',
      'A word already grabbed on this board is dead. No stealing or repeating it.',
      'Tap the last tile again (or earlier tiles) to trim your chain, or Clear to start over — the clock keeps running.',
      'Only 15 seconds a turn — waffling burns it as fast as passing. Two passes in a row (either player) closes the board immediately.',
    ],
    example: {
      label: 'A quick chain',
      lines: [
        'Tap C → A → T (each touching the last) → CAT, +1 point.',
        'Extend it to C-A-T-S for CATS and +2 — or hunt for a 6-letter word that pays 4.',
      ],
    },
  },
  {
    id: 'frequency',
    number: '08',
    title: 'Frequency',
    kicker: 'Spectrum mind read',
    hook: 'A hidden spot on a 1–10 spectrum. One clue. Land the dial.',
    description:
      'One player sees a secret target on a 1-to-10 spectrum and gives a single spoken clue. The other has 20 seconds to slide the dial where it belongs. Both roles score on accuracy: the Tuner banks 3/2/1 for zero/one/two away, and the Guesser earns 4/3/2 for the same landing — so neither of you wants a wild dial.',
    minutes: '4–6 min',
    vibe: 'Mind-reading',
    phoneRole: 'The Dial',
    phoneSummary:
      'Hides a secret target from the Guesser, becomes a chunky 1–10 dial, locks in when the 20-second clock dies and scores both roles on accuracy.',
    phoneUse: 4,
    phoneVerdict: 'Pass, slide, reveal',
    phoneDuties: [
      'Shows the spectrum and target to the Tuner only on a fresh 1–10 scale',
      'Turns into a tactile dial for the Guesser with a 20-second lock clock',
      'Scores the Tuner 3/2/1 and the Guesser 4/3/2 for landing zero/one/two away',
    ],
    accent: '#FFDD4A',
    accent2: '#FF8F5E',
    glow: 'rgba(255, 221, 74, 0.32)',
    onAccent: INK,
    steps: [
      'Tuner: peek at the target and give one spoken clue — no numbers.',
      'Guesser: slide the dial in 20s; it locks when time runs out.',
      'Tuner scores 3/2/1, Guesser 4/3/2 for 0/1/2 away. Six clues, roles swap.',
    ],
    win: 'Six clues, three as Tuner each. Tuner 3/2/1, Guesser 4/3/2 for 0/1/2 away. Highest total wins; ties are draws.',
    rules: [
      'One spoken clue per round. No numbers from the scale and no “dead centre” or “seven-ish” cheating.',
      'No repeating a clue from earlier in the duel. A fresh spectrum does not make an old clue less boring.',
      'Tuner plays honestly, trying to be understood. Guesser plays honestly too — and the scoring makes it worth it: landing within two always pays the Guesser more than it pays the Tuner, so sabotage costs both of you.',
      'When the 20 seconds run out, the dial locks wherever it currently sits.',
      'Nothing from the Tuner’s screen carries over: hand the phone over after the clue is spoken.',
    ],
    example: {
      label: 'Spectrum: Underrated ←→ Overrated',
      lines: [
        'Secret target: 9. Tuner says: “Socks as a birthday gift.”',
        'Guesser slides to 8. One away → Tuner +2 and Guesser +3. Roles swap for clue two.',
      ],
    },
  },
];

export const GAME_BY_ID: Record<GameId, GameDef> = Object.fromEntries(
  GAMES.map((game) => [game.id, game]),
) as Record<GameId, GameDef>;

export const GAME_IDS: GameId[] = GAMES.map((game) => game.id);
