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
      'Read the three clues. One word completes all of them — e.g. CUP, PAN and CHEESE all want CAKE.',
      'Tap Start: the active player has 12 seconds to type the link. Crack it for +1. A wrong answer or timeout hands your rival an 8-second steal.',
      'The reveal shows all three compound links. Five puzzles, starters alternate, and every puzzle is worth exactly one point.',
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
      'Tap four words you think share a hidden connection, then lock the group. Labels read like ___ LIGHT or FIRE ___.',
      'Correct group: +2 and the four words leave the board. Turn always passes either way.',
      'Wrong group: your rival banks +1 and the board stays. Three puzzles, 90 seconds each.',
    ],
    win: 'Three puzzles. Every correct group +2; every wrong guess hands your rival +1. Most points wins — ties are draws.',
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
      'The start word and both targets appear. The starter types a four-letter word that changes exactly one letter of the start.',
      'Each valid morph becomes the word in play and passes the 20-second turn to your rival. No repeats in a round.',
      'Land on your own target to win the round (+2). Three rejected words, a timeout or a hopeless shrug also ends it — and typing their target is a gift.',
    ],
    win: 'Three rounds, 2 points per round — totals can only be 6–0, 4–2, 2–4 or 0–6. No ties, no excuses.',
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
      'Pass to the Spinner. They see the word, its part of speech and the real meaning — then type a convincing fake definition in 45 seconds.',
      'Pass to the Sleuth. Two definitions, labelled A and B, are shuffled. One is real, one is a lie. They get 20 seconds to choose the truth.',
      'Spot the real definition: Sleuth +2. Swallow the bluff: Spinner +2. Four rounds, alternating roles; a tie goes to sudden death.',
    ],
    win: 'Four rounds, two as Spinner and two as Sleuth. Every win is worth 2 points. Tied after four? One sudden-death bluff.',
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
      'Take turns. The Clue-Giver holds the phone so only they can see the card; the Guesser keeps their eyes and ears on the clues.',
      'Describe the target without saying it or any of the three banned words. No spelling, no rhymes, no charades.',
      'Tap “Got it! +1” for each correct guess or use one of only three skips for a fresh card. 45 seconds per turn, then swap.',
    ],
    win: 'Four turns of 45 seconds — two each. Every correct guess is 1 point; most points wins. Tied? Bragging rights only: it’s a draw.',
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
      'Pass to the Keeper. They peek at a secret word and announce only its category. Ten suspects go on the table.',
      'Pass to the Reader. Tap up to five question chips — the app answers each one and crosses out suspects that no longer fit.',
      'Lock one surviving suspect for +2. A wrong accusation or running out of time hands +2 to the Keeper. Four rounds; tie goes to sudden death.',
    ],
    win: 'Four rounds, two as Keeper each. Reader cracks it: +2. Wrong accusation or timeout: Keeper +2. Tied after four? Sudden-death round.',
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
      'On your turn, trace a chain of touching tiles — sideways, up/down or diagonally. Tiles can’t repeat inside one word, and the word must be 3–8 letters.',
      'Tap Grab Word. 3 letters = 1 point, 4 = 2, 5 = 3, 6 = 4, 7 = 6, 8 = 8. Longer words are how boards are won.',
      'You get 4 turns each per board and 15 seconds per turn. Pass or timeout burns the turn; two passes in a row end the board early.',
    ],
    win: 'Three boards, four turns each. Every word pays by length — 3→1, 4→2, 5→3, 6→4, 7→6, 8→8. Highest total takes the duel.',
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
      'Pass to the Tuner. They see the spectrum and a secret target, often right near an awkward extreme, then say one clue out loud — no numbers.',
      'Pass to the Guesser. They have 20 seconds to slide the dial to where the clue lands and lock it in.',
      'Reveal the gap. Tuner scores 3 for a bullseye, 2 for one away, 1 for two away. Guesser banks 4, 3 or 2 for the same distances. Roles swap for each of six clues.',
    ],
    win: 'Six clues, three as Tuner each. Tuner: 3/2/1 for 0/1/2 away. Guesser: 4/3/2 for 0/1/2 away. Highest total wins; ties are draws.',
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
