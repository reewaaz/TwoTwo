export interface MorphPuzzle {
  id: string;
  start: string;
  a: string;
  b: string;
}

/**
 * Curated four-letter morph puzzles generated with BFS over the word deck:
 * both targets are 3-5 single-letter steps from the start and are not
 * directly adjacent to the start or to each other.
 */
export const MORPH_PUZZLES: MorphPuzzle[] = [
  { id: 'mo-01', start: 'TAME', a: 'WORK', b: 'LEAD' },
  { id: 'mo-02', start: 'TORE', a: 'REST', b: 'RING' },
  { id: 'mo-03', start: 'LEAF', a: 'ROCK', b: 'LINE' },
  { id: 'mo-04', start: 'TALE', a: 'KIND', b: 'WEED' },
  { id: 'mo-05', start: 'FALL', a: 'DOOR', b: 'NEED' },
  { id: 'mo-06', start: 'SHIP', a: 'STAR', b: 'GOOD' },
  { id: 'mo-07', start: 'MOVE', a: 'NAME', b: 'HATE' },
  { id: 'mo-08', start: 'FEEL', a: 'RAIN', b: 'BUSH' },
  { id: 'mo-09', start: 'WEAR', a: 'BALL', b: 'HIRE' },
  { id: 'mo-10', start: 'ROAD', a: 'DARK', b: 'WORE' },
  { id: 'mo-11', start: 'COLD', a: 'ROSE', b: 'BOAT' },
  { id: 'mo-12', start: 'BLOW', a: 'BORE', b: 'POUR' },
  { id: 'mo-13', start: 'REEL', a: 'FLOW', b: 'BOAT' },
  { id: 'mo-14', start: 'DISH', a: 'WALL', b: 'KIND' },
  { id: 'mo-15', start: 'FARE', a: 'PURE', b: 'KIND' },
  { id: 'mo-16', start: 'SHIP', a: 'YEAR', b: 'SORE' },
  { id: 'mo-17', start: 'SNOW', a: 'FORK', b: 'BOAT' },
  { id: 'mo-18', start: 'SOFT', a: 'MALE', b: 'MINT' },
  { id: 'mo-19', start: 'PINE', a: 'SALT', b: 'HUSH' },
  { id: 'mo-20', start: 'SAND', a: 'DEEP', b: 'GEAR' },
  { id: 'mo-21', start: 'WORK', a: 'TALK', b: 'HAVE' },
  { id: 'mo-22', start: 'BEAN', a: 'BROW', b: 'WORK' },
  { id: 'mo-23', start: 'PAST', a: 'DEEP', b: 'KIND' },
  { id: 'mo-24', start: 'WAVE', a: 'MILD', b: 'SEED' },
  { id: 'mo-25', start: 'CROW', a: 'SHUT', b: 'DAMP' },
  { id: 'mo-26', start: 'BEAR', a: 'SONG', b: 'SHOW' },
  { id: 'mo-27', start: 'CURE', a: 'HEAL', b: 'BALL' },
  { id: 'mo-28', start: 'HOUR', a: 'CAMP', b: 'NEAR' },
  { id: 'mo-29', start: 'PLOW', a: 'GOLD', b: 'NEED' },
  { id: 'mo-30', start: 'TAKE', a: 'FEEL', b: 'RING' },
  { id: 'mo-31', start: 'HEAR', a: 'FILE', b: 'SALE' },
  { id: 'mo-32', start: 'HEAL', a: 'RAMP', b: 'CORD' },
  { id: 'mo-33', start: 'NAME', a: 'BARE', b: 'FAST' },
  { id: 'mo-34', start: 'LAMP', a: 'PURE', b: 'ROSE' },
  { id: 'mo-35', start: 'SAME', a: 'HAND', b: 'DOVE' },
  { id: 'mo-36', start: 'FISH', a: 'NINE', b: 'DARE' },
  { id: 'mo-37', start: 'PURE', a: 'SALE', b: 'RICH' },
  { id: 'mo-38', start: 'REST', a: 'MILD', b: 'SAND' },
  { id: 'mo-39', start: 'WALL', a: 'PAST', b: 'WARM' },
  { id: 'mo-40', start: 'FEAR', a: 'BALL', b: 'JUMP' },
  { id: 'mo-41', start: 'BROW', a: 'BOOK', b: 'SNOW' },
  { id: 'mo-42', start: 'PLAN', a: 'FAST', b: 'SNOW' },
  { id: 'mo-43', start: 'FISH', a: 'TILE', b: 'FARE' },
  { id: 'mo-44', start: 'KIND', a: 'RATE', b: 'TILE' },
  { id: 'mo-45', start: 'REED', a: 'WARE', b: 'SALE' },
  { id: 'mo-46', start: 'NEED', a: 'CARD', b: 'TIRE' },
  { id: 'mo-47', start: 'HARE', a: 'MINT', b: 'WILD' },
  { id: 'mo-48', start: 'DINE', a: 'MAKE', b: 'WISH' },
  { id: 'mo-49', start: 'LEAN', a: 'LUMP', b: 'MOVE' },
  { id: 'mo-50', start: 'ROCK', a: 'TOUR', b: 'BEST' },
  { id: 'mo-51', start: 'TEAR', a: 'DARK', b: 'RUSH' },
  { id: 'mo-52', start: 'DOOR', a: 'HEAL', b: 'RAMP' },
];
