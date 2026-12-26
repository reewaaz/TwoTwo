export interface MorphPuzzle {
  id: string;
  start: string;
  a: string;
  b: string;
}

/**
 * Curated 4-letter puzzles. Every target is 3–5 single-letter steps from the
 * start using everyday words, and the two targets are never one letter apart.
 * The word list lives in the players' heads (common dictionary words only).
 */
export const MORPH_PUZZLES: MorphPuzzle[] = [
  { id: 'mo-01', start: 'COLD', a: 'WARM', b: 'FIRE' },
  { id: 'mo-02', start: 'FROG', a: 'GROW', b: 'SNOW' },
  { id: 'mo-03', start: 'CAKE', a: 'WARM', b: 'DARK' },
  { id: 'mo-04', start: 'MOON', a: 'WOLF', b: 'RAIN' },
  { id: 'mo-05', start: 'FIRE', a: 'SAND', b: 'BIRD' },
  { id: 'mo-06', start: 'BOOK', a: 'DOOR', b: 'FORK' },
  { id: 'mo-07', start: 'WIND', a: 'FIRE', b: 'GOLD' },
  { id: 'mo-08', start: 'GOLD', a: 'SAND', b: 'LEAF' },
  { id: 'mo-09', start: 'SAND', a: 'WARM', b: 'CAKE' },
  { id: 'mo-10', start: 'WOLF', a: 'MOON', b: 'BOOK' },
  { id: 'mo-11', start: 'BIRD', a: 'HAND', b: 'RING' },
  { id: 'mo-12', start: 'FISH', a: 'MINT', b: 'REST' },
  { id: 'mo-13', start: 'RAIN', a: 'MOON', b: 'MIND' },
  { id: 'mo-14', start: 'DOOR', a: 'BOOK', b: 'FOOL' },
  { id: 'mo-15', start: 'ROCK', a: 'MILK', b: 'HAND' },
  { id: 'mo-16', start: 'GAME', a: 'SONG', b: 'WARM' },
  { id: 'mo-17', start: 'MIND', a: 'COLD', b: 'FIRE' },
  { id: 'mo-18', start: 'DARK', a: 'CAKE', b: 'FIRE' },
  { id: 'mo-19', start: 'MILK', a: 'KING', b: 'COLD' },
  { id: 'mo-20', start: 'SONG', a: 'WIND', b: 'LOVE' },
  { id: 'mo-21', start: 'ROAD', a: 'COLD', b: 'MOON' },
  { id: 'mo-22', start: 'SALT', a: 'SAND', b: 'CAKE' },
  { id: 'mo-23', start: 'LEAF', a: 'ROAD', b: 'BEAR' },
  { id: 'mo-24', start: 'ROSE', a: 'TIME', b: 'RICH' },
  { id: 'mo-25', start: 'KING', a: 'SAND', b: 'WILD' },
  { id: 'mo-26', start: 'STAR', a: 'BOAT', b: 'HEAL' },
  { id: 'mo-27', start: 'SHIP', a: 'GROW', b: 'FROG' },
  { id: 'mo-28', start: 'HAND', a: 'BIRD', b: 'RAIN' },
];
