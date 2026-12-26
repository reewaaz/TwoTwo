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
    kicker: 'Word chain',
    hook: 'Two words. One missing trail. Talk your way from A to B.',
    description:
      'The phone hands you a start word and two secret destinations. Take turns building a chain of connected words — first to land on their target wins the round.',
    minutes: '4–6 min',
    vibe: 'Quick-fire',
    phoneRole: 'The Ref',
    phoneSummary: 'Shows the pair, runs the turn clock and keeps score. Nothing to swipe, nothing to type.',
    phoneUse: 2,
    phoneVerdict: 'Mostly face-down',
    phoneDuties: [
      'Shows the start word and both targets',
      'Runs the 15-second turn clock and whose turn it is',
      'Knows when someone reaches the target — and who won the round',
    ],
    accent: '#FFAE4A',
    accent2: '#FFE066',
    glow: 'rgba(255, 174, 74, 0.34)',
    onAccent: INK,
    steps: [
      'The phone shows a start word and two different targets. It tells you who speaks first.',
      'On your turn, say one word clearly linked to the last word spoken. Tap “Next word” to pass the clock.',
      'Land on your target and the round is yours. Run out of time or nerve and your opponent takes it.',
    ],
    win: 'Three rounds. Every round win is worth 1 point. Most points takes the duel.',
    rules: [
      'Links are associations, not spellings: “cheese” links to “moon” because of the old myth. If it needs a paragraph to explain, it is not a link.',
      'No repeating a word from the round, no made-up words, no proper nouns.',
      '15 seconds per turn. If the clock runs out, the round goes to your opponent.',
      'Say the target on your turn and the round ends immediately. Yes, even by accident.',
    ],
    example: {
      label: 'A perfectly legal chain',
      lines: ['PIZZA → CHEESE → TRAP → SPACE → MOON', 'Cheese links to trap; trap links to space; space links to moon. Horrifying. Effective.'],
    },
  },
  {
    id: 'plot-twist',
    number: '02',
    title: 'Plot Twist',
    kicker: 'Story building',
    hook: 'A scene. A secret mission. One story you build together — and can’t trust.',
    description:
      'Start with a scene card. Take turns adding one sentence while secretly trying to sneak your own mission into the tale. After the final sentence, each of you tries to guess what the other was hiding.',
    minutes: '6–8 min',
    vibe: 'Creative & sneaky',
    phoneRole: 'The Vault',
    phoneSummary: 'Deals the scene, hides two secret missions, drops one halfway twist and handles the final accusations.',
    phoneUse: 2,
    phoneVerdict: 'Pass, peek, phone down',
    phoneDuties: [
      'Deals the opening scene and a secret mission to each player',
      'Tracks whose sentence is next and drops a twist card at the halfway mark',
      'Runs the private guess ballot, then reveals both missions and the maths',
    ],
    accent: '#B58CFF',
    accent2: '#FF8CD1',
    glow: 'rgba(181, 140, 255, 0.36)',
    onAccent: INK,
    steps: [
      'Read the scene aloud, then pass the phone so each of you can peek at a secret mission. Keep it to yourself.',
      'Build the story one sentence at a time, alternating turns — three sentences each. After sentence four, the phone drops a twist that the next speaker must fold in.',
      'After sentence six, pass the phone and guess which mission your opponent was hiding. Points are dished out, then a new scene begins.',
    ],
    win: 'Hide your mission successfully: +2. Crack your opponent’s mission: +1. Three stories; most points wins.',
    rules: [
      'Sentences must move the story forward. “And then nothing happened” is not a sentence; it is a cry for help.',
      'Never say your mission out loud or write it down. Weaving it in sneakily or blatantly are both allowed.',
      'Only the mission printed on your card counts. Accidental overlap with someone else’s mission earns nothing.',
      'The twist must be included by the very next speaker. Yes, even that one.',
    ],
    example: {
      label: 'Scene 01',
      lines: [
        'A lighthouse keeper finds a message in a bottle… written in her own handwriting.',
        'Secret mission: “Mention a pineapple.” Sneak it into sentence two without blinking and that’s +2 in the bank.',
      ],
    },
  },
  {
    id: 'morph',
    number: '03',
    title: 'Morph',
    kicker: 'Word morphing',
    hook: 'Change one letter. Reach your word first. Don’t hand them the win.',
    description:
      'A shared chain of four-letter words. On each turn, change exactly one letter to make a real word. You are racing toward your own target — but every word you say also becomes your opponent’s stepping stone.',
    minutes: '5–7 min',
    vibe: 'Thinky & tactical',
    phoneRole: 'The Ref',
    phoneSummary: 'Shows both targets, runs the 25-second turn clock and tracks rounds. The words stay in the air.',
    phoneUse: 2,
    phoneVerdict: 'Mostly face-down',
    phoneDuties: [
      'Shows the start word and both players’ targets',
      'Runs the 25-second turn clock and hands the turn over',
      'Tracks round wins and the final score',
    ],
    accent: '#2EE6D6',
    accent2: '#7DFFB2',
    glow: 'rgba(46, 230, 214, 0.3)',
    onAccent: '#10263A',
    steps: [
      'The start word and both targets appear. The phone tells you who goes first.',
      'On your turn, say a real four-letter word that changes exactly one letter from the last word spoken. Tap “Next word” when you’re done.',
      'Land on your own target and you win the round. Say your opponent’s target and they win it instead. Stuck for 25 seconds? Same result.',
    ],
    win: 'Three rounds. Every round win is worth 1 point. Most points takes the duel.',
    rules: [
      'Common dictionary words only. No names, brands, abbreviations or slang.',
      'Exactly one letter changes each turn; the other three stay exactly where they are.',
      'No repeats in a round. Say a word twice and your turn is forfeited — the clock keeps running.',
      'If the word you say is your opponent’s target, they win the round instantly. Read both target cards carefully.',
      '“Stuck” concedes the round to your opponent. Use it honestly, or use it after a heroic blunder.',
    ],
    example: {
      label: 'A quick morph',
      lines: [
        'Start: COLD · Pip wants WARM · Lulu wants FIRE',
        'COLD → FOLD → FORD → FORE → FIRE. One letter at a time, and Lulu sneaks home. Pip should have seen that coming.',
      ],
    },
  },
  {
    id: 'straight-face',
    number: '04',
    title: 'Straight Face',
    kicker: 'Bluff & detect',
    hook: 'A word nobody knows. A definition nobody can question. Sell it like you mean it.',
    description:
      'One of you gets a real, ridiculous word and its true meaning. You can tell the truth or spin a convincing lie. The other asks two questions, then calls it. Points for a great performance — or a great catch.',
    minutes: '6–8 min',
    vibe: 'Bluffing',
    phoneRole: 'The Vault',
    phoneSummary: 'Hides the word from the Sleuth, locks in truth-or-lie before the pitch, and runs the 60-second cross-examination.',
    phoneUse: 3,
    phoneVerdict: 'Pass once per round',
    phoneDuties: [
      'Shows the word and its real meaning to the Spinner only',
      'Locks in whether the Spinner chose truth or lie — no changing minds later',
      'Runs the 60-second pitch, then reveals the truth and awards the points',
    ],
    accent: '#FF6BB5',
    accent2: '#FF9E6B',
    glow: 'rgba(255, 107, 181, 0.34)',
    onAccent: INK,
    steps: [
      'Pass the phone to the Spinner. Peek at the word and its real meaning, then secretly choose: tell the truth or spin a lie.',
      'Say the word aloud, deliver your definition, and answer up to two questions with a straight face. You get 60 seconds from “hello” to verdict.',
      'The Sleuth calls it: true or total nonsense? The phone reveals what really happened. Points go to the winner, then you swap roles.',
    ],
    win: 'Four rounds — two as Spinner, two as Sleuth. Each round win is worth 2 points. Tied after four? One coin-toss sudden-death round settles it.',
    rules: [
      'If you choose to lie, invent anything you like — but commit to it. No winking, no “I can’t do this”.',
      'Sleuths may ask up to two questions. Spinners must answer in character: truth-tellers honestly, liars however necessary.',
      'The 60-second clock covers the definition, questions and verdict. If time runs out, the Sleuth still has to make the call.',
      'No dictionaries, no search engines, no phoning a clever friend. It is just you and the fib.',
    ],
    example: {
      label: 'The word: velleity (noun)',
      lines: [
        'Real meaning: “a wish or inclination too weak to lead to any action.”',
        'Now make that sound either completely true… or completely invented. Good luck.',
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
      'A fast-talking clue game. Get your partner to guess as many words as you can in 60 seconds without saying the target or its three forbidden words. Then swap and try to beat their score.',
    minutes: '5–6 min',
    vibe: 'Loud & frantic',
    phoneRole: 'Card dealer',
    phoneSummary: 'Becomes the card deck and the 60-second clock. The Clue-Giver holds it; the Guesser never needs to see the screen.',
    phoneUse: 5,
    phoneVerdict: 'Held for clues',
    phoneDuties: [
      'Deals cards with a target word and three banned words',
      'Runs the 60-second sprint clock for every turn',
      'Counts correct guesses and skips as you go',
    ],
    accent: '#FF637D',
    accent2: '#FFB05C',
    glow: 'rgba(255, 99, 125, 0.34)',
    onAccent: INK,
    steps: [
      'Take turns. The Clue-Giver holds the phone so only they can see the card; the Guesser keeps their eyes (and ears) on the clues.',
      'Describe the target word without saying it or any of the three banned words. No spelling, no rhyming “sounds like”, no charades.',
      'Tap “Got it!” for +1 or “Skip” for a fresh card. When 60 seconds are up, pass the phone and swap roles.',
    ],
    win: 'Four turns of 60 seconds — two each. Every correct guess is 1 point. Highest total wins the duel.',
    rules: [
      'No forms of the target or banned words either: if “pedal” is banned, “pedalling” is banned too.',
      'No spelling, no initials, no “sounds like”, no hand signals. Charades is a different game.',
      'Say a banned word and that card is dead: tap Skip and move on. No points, no arguing.',
      'Skips are unlimited, but the clock is not. Keep it moving.',
    ],
    example: {
      label: 'Sample card',
      lines: [
        'Target: BICYCLE · Banned: ride, pedal, wheels',
        '“It has a seat, a chain and a bell. Ideally not on a tightrope.” Too easy. Next card!',
      ],
    },
  },
  {
    id: 'read-my-mind',
    number: '06',
    title: 'Read My Mind',
    kicker: 'Deduction duel',
    hook: 'They’re thinking of something. Ten yes-or-no questions and 90 seconds to crack it.',
    description:
      'One of you secretly receives a word and announces only its category. The other asks up to ten yes-or-no questions to pin it down. Guess right and you score; run out of questions or time and the secret-keeper takes the points.',
    minutes: '6–8 min',
    vibe: 'Deduction',
    phoneRole: 'The Vault',
    phoneSummary: 'Deals the secret, counts the ten questions and runs the 90-second clock. Then it gets out of the way.',
    phoneUse: 2,
    phoneVerdict: 'One peek, then tally',
    phoneDuties: [
      'Shows a secret word and its category to the Keeper only',
      'Counts questions and runs the 90-second clock',
      'Calls the final guess and keeps score',
    ],
    accent: '#6FA8FF',
    accent2: '#B58CFF',
    glow: 'rgba(111, 168, 255, 0.36)',
    onAccent: INK,
    steps: [
      'Pass the phone to the Keeper. Peek at the secret, announce its category aloud, and answer questions honestly — yes or no only.',
      'The Reader asks up to ten yes-or-no questions. Tap “+1 question” after each one. Any guess counts as a question too.',
      'Got it? The Keeper taps “They’ve got it!” Out of questions or time? The Reader gets one final guess. Then swap roles.',
    ],
    win: 'Four rounds — two in each role. Win a round: +2 points. Most points takes the duel.',
    rules: [
      'Answers are yes or no. If something is genuinely sometimes true, say “sometimes” and count it as a question.',
      'Questions and guesses both use up one of the ten. Choose carefully.',
      'No hints, no face-pulling, no mouthing the first letter. Poker face.',
      'If the Keeper draws a word they don’t know, they may tap Swap once before announcing the category.',
    ],
    example: {
      label: 'Category announced: Animal',
      lines: [
        'Secret: AXOLOTL',
        '“Does it live in water?” Yes. “Does it have fur?” No. “Is it a Pokémon?” …Technically no? Keep going.',
      ],
    },
  },
  {
    id: 'letter-grab',
    number: '07',
    title: 'Letter Grab',
    kicker: 'Category land-grab',
    hook: 'One letter. Six categories. Grab the easy ones before they’re gone.',
    description:
      'A letter and six category tiles. Take turns picking a tile and calling out something in that category that starts with the letter. Claim it with a tap. If neither of you can answer, it’s dead. Three boards; most tiles wins.',
    minutes: '5–7 min',
    vibe: 'Fast & tactical',
    phoneRole: 'Game board',
    phoneSummary: 'The one game where the screen is the playing field: a letter, six tiles and a 15-second clock per grab.',
    phoneUse: 4,
    phoneVerdict: 'The board is the game',
    phoneDuties: [
      'Deals a letter and six category tiles for each board',
      'Runs the 15-second turn clock and stamps claimed tiles',
      'Calls dead boards and adds up the tiles at the end',
    ],
    accent: '#B8FF3D',
    accent2: '#FFE14D',
    glow: 'rgba(184, 255, 61, 0.3)',
    onAccent: '#1F330B',
    steps: [
      'Each board shows one letter and six categories. Take turns choosing any unclaimed tile.',
      'Say your answer aloud, starting with the board’s letter. Valid? Tap that tile to stamp it in your colour and bank 1 point.',
      'Run out of ideas or time and your turn passes. If you both pass back-to-back, the rest of the board is dead.',
    ],
    win: 'Three boards, six tiles each. Every tile you claim is 1 point. Most points takes the duel.',
    rules: [
      'Answers must clearly fit the category and start with the board’s letter. No repeats from earlier in the round.',
      'Say it first, then tap. Your opponent can veto a wobbly answer — the tile stays and your turn ends.',
      '15 seconds per turn. Waffling, stalling or timing out all count as a pass.',
      'Two passes in a row ends the round immediately. Any tiles still standing stay unclaimed.',
    ],
    example: {
      label: 'Letter: S',
      lines: [
        'Tile: “Something you wear” → “Scarf!” Tap. +1.',
        'Next turn, your opponent grabs “A food” with “Sushi.” The easy ones go fast.',
      ],
    },
  },
  {
    id: 'frequency',
    number: '08',
    title: 'Frequency',
    kicker: 'Spectrum guessing',
    hook: 'Somewhere on the line between two extremes. One clue. How close can you land?',
    description:
      'A secret target hides somewhere on a 1-to-10 spectrum between two extremes. As Tuner, give one clue that points straight at it. As Guesser, read their mind and slide the dial. Then swap roles and go again.',
    minutes: '4–6 min',
    vibe: 'Mind-reading',
    phoneRole: 'The dial',
    phoneSummary: 'Hands the Tuner a secret target, turns into a chunky dial for the Guesser, then reveals how far apart they landed.',
    phoneUse: 3,
    phoneVerdict: 'Quick peek, big dial',
    phoneDuties: [
      'Shows the spectrum and target to the Tuner only',
      'Turns into a big, tactile dial for the Guesser',
      'Reveals the gap and awards 3, 2, 1 or 0 points to the Tuner',
    ],
    accent: '#FFDD4A',
    accent2: '#FF8F5E',
    glow: 'rgba(255, 221, 74, 0.32)',
    onAccent: INK,
    steps: [
      'Pass the phone to the Tuner. They secretly see the spectrum and a target from 1 to 10, then say one clue out loud.',
      'The Guesser slides the dial to where the clue lands and locks it in. No numbers from the scale allowed as clues — be inventive.',
      'Reveal how close the guess landed. Points go to the Tuner: 3 for a bullseye, 2 for one away, 1 for two away. Swap roles for the next clue.',
    ],
    win: 'Eight clues, four as Tuner each. Highest Tuner score wins the duel.',
    rules: [
      'One clue per clue, and no numbers from the scale: “that’s a seven” is cheating.',
      'No repeating a clue from earlier in the duel. Same clue, new spectrum still counts as boring.',
      'Clues must be honest. You are trying to be understood, not tanking your own score.',
      'Guesser’s job: read the clue properly. No deliberately wild guesses — we are all trying to have a nice time.',
    ],
    example: {
      label: 'Spectrum: Underrated ←→ Overrated',
      lines: [
        'Secret target: 9',
        'Clue: “Socks as a birthday gift.” The Guesser slides to 8. One away — the Tuner banks 2 points.',
      ],
    },
  },
];

export const GAME_BY_ID: Record<GameId, GameDef> = Object.fromEntries(
  GAMES.map((game) => [game.id, game]),
) as Record<GameId, GameDef>;

export const GAME_IDS: GameId[] = GAMES.map((game) => game.id);
