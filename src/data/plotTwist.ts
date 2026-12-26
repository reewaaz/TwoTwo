export interface TwistGroup {
  label: string;
  words: [string, string, string, string];
}

export interface TwistPuzzle {
  id: string;
  groups: [TwistGroup, TwistGroup, TwistGroup, TwistGroup];
}

/**
 * "Plot Twist" group puzzles: sixteen words hide four secret connections.
 * Every word belongs to exactly one group; labels use ___ as a blank.
 */
export const TWIST_PUZZLES: TwistPuzzle[] = [
  {
    id: 'pt-01',
    groups: [
      { label: '___ LIGHT', words: ['SUN', 'MOON', 'DAY', 'SPOT'] },
      { label: '___ CAKE', words: ['CUP', 'PAN', 'CHEESE', 'SHORT'] },
      { label: 'Things with a trunk', words: ['ELEPHANT', 'TREE', 'CAR', 'SUITCASE'] },
      { label: 'Synonyms for bad', words: ['AWFUL', 'POOR', 'ROTTEN', 'TERRIBLE'] },
    ],
  },
  {
    id: 'pt-02',
    groups: [
      { label: 'Things you can tune', words: ['PIANO', 'GUITAR', 'RADIO', 'ENGINE'] },
      { label: '___ BOARD', words: ['KEY', 'CUP', 'CLIP', 'SURF'] },
      { label: 'SNOW ___', words: ['FLAKE', 'BALL', 'MAN', 'PLOW'] },
      { label: '___BERRY', words: ['STRAW', 'BLUE', 'RASP', 'BLACK'] },
    ],
  },
  {
    id: 'pt-03',
    groups: [
      { label: 'Pointy things', words: ['KNIFE', 'NEEDLE', 'PIN', 'TACK'] },
      { label: '___ STORM', words: ['RAIN', 'SAND', 'SNOW', 'THUNDER'] },
      { label: '___ FLY', words: ['BUTTER', 'DRAGON', 'FIRE', 'HORSE'] },
      { label: 'Things with handles', words: ['DOOR', 'SUITCASE', 'MUG', 'BROOM'] },
    ],
  },
  {
    id: 'pt-04',
    groups: [
      { label: 'BOOK ___', words: ['CASE', 'MARK', 'WORM', 'STORE'] },
      { label: 'Playground equipment', words: ['SWING', 'SLIDE', 'SEESAW', 'SANDBOX'] },
      { label: '___SIDE', words: ['ROAD', 'SEA', 'WATER', 'HILL'] },
      { label: 'Green things', words: ['FROG', 'GRASS', 'EMERALD', 'LETTUCE'] },
    ],
  },
  {
    id: 'pt-05',
    groups: [
      { label: 'Ball sports', words: ['TENNIS', 'SOCCER', 'RUGBY', 'GOLF'] },
      { label: '___ PEPPER', words: ['BELL', 'CHILI', 'GHOST', 'CAYENNE'] },
      { label: 'Chess pieces', words: ['KING', 'QUEEN', 'ROOK', 'KNIGHT'] },
      { label: '___ LIGHT', words: ['TRAFFIC', 'NIGHT', 'STREET', 'HEAD'] },
    ],
  },
  {
    id: 'pt-06',
    groups: [
      { label: 'FIRE ___', words: ['FLY', 'WORK', 'STORM', 'PLACE'] },
      { label: 'Things with a handle', words: ['MUG', 'DOOR', 'SUITCASE', 'PAN'] },
      { label: 'Sharp-minded', words: ['CLEVER', 'SHARP', 'WITTY', 'BRAINY'] },
      { label: '___MATE', words: ['ROOM', 'CLASS', 'TEAM', 'CHECK'] },
    ],
  },
  {
    id: 'pt-07',
    groups: [
      { label: 'Stone fruits', words: ['PEACH', 'CHERRY', 'PLUM', 'APRICOT'] },
      { label: 'Things in a wallet', words: ['CASH', 'CARD', 'ID', 'RECEIPT'] },
      { label: '___WALK', words: ['SIDE', 'BOARD', 'CAKE', 'CAT'] },
      { label: 'MOON ___', words: ['LIGHT', 'BEAM', 'STRUCK', 'BOOT'] },
    ],
  },
  {
    id: 'pt-08',
    groups: [
      { label: 'Bears', words: ['POLAR', 'GRIZZLY', 'SUN', 'TEDDY'] },
      { label: 'Things that spin', words: ['TOP', 'WHEEL', 'TURBINE', 'PROPELLER'] },
      { label: '___BALL', words: ['BASKET', 'FOOT', 'SNOW', 'FIRE'] },
      { label: 'Black-and-white animals', words: ['ZEBRA', 'SKUNK', 'ORCA', 'PENGUIN'] },
    ],
  },
  {
    id: 'pt-09',
    groups: [
      { label: '___ BOARD', words: ['KEY', 'SKATE', 'SNOW', 'IRONING'] },
      { label: 'First-aid kit items', words: ['BANDAGE', 'GAUZE', 'PLASTER', 'SCISSORS'] },
      { label: 'STAR ___', words: ['FISH', 'LIGHT', 'STRUCK', 'GAZER'] },
      { label: 'Dances', words: ['TANGO', 'WALTZ', 'SALSA', 'POLKA'] },
    ],
  },
  {
    id: 'pt-10',
    groups: [
      { label: 'Parts of a book', words: ['SPINE', 'COVER', 'PAGE', 'CHAPTER'] },
      { label: '___ APPLE', words: ['PINE', 'CANDY', 'CRAB', 'TOFFEE'] },
      { label: '___TAIL', words: ['PONY', 'PIG', 'COAT', 'SWALLOW'] },
      { label: 'Things you can draw', words: ['BATH', 'CURTAIN', 'CARD', 'PICTURE'] },
    ],
  },
  {
    id: 'pt-11',
    groups: [
      { label: '___ CLOCK', words: ['ALARM', 'WALL', 'CUCKOO', 'ATOMIC'] },
      { label: 'Round things', words: ['COIN', 'WHEEL', 'PIZZA', 'GLOBE'] },
      { label: 'SUN ___', words: ['BURN', 'FLOWER', 'RISE', 'SET'] },
      { label: '___ KNOT', words: ['SLIP', 'SQUARE', 'GRANNY', 'REEF'] },
    ],
  },
  {
    id: 'pt-12',
    groups: [
      { label: 'Things with a shell', words: ['TURTLE', 'SNAIL', 'CRAB', 'OYSTER'] },
      { label: 'NIGHT ___', words: ['MARE', 'GOWN', 'FALL', 'OWL'] },
      { label: 'Made of glass', words: ['WINDOW', 'BOTTLE', 'MIRROR', 'VASE'] },
      { label: '___SICK', words: ['HOME', 'SEA', 'AIR', 'HEART'] },
    ],
  },
];
