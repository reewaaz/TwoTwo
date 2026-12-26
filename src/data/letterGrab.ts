export interface GrabCategory {
  label: string;
  examples: string[];
}

export interface GrabBoard {
  id: string;
  letter: string;
  categories: GrabCategory[];
}

/**
 * Each board is hand-checked: every category has at least three natural answers
 * beginning with that letter. Examples are for the briefing / design docs and
 * are not shown during play (the players' vocabulary is the dictionary).
 */
export const GRAB_BOARDS: GrabBoard[] = [
  {
    id: 'board-a',
    letter: 'A',
    categories: [
      { label: 'An animal', examples: ['ant', 'alligator', 'alpaca'] },
      { label: 'A food', examples: ['apple', 'avocado', 'asparagus'] },
      { label: 'A place', examples: ['airport', 'attic', 'aquarium'] },
      { label: 'A job', examples: ['artist', 'astronaut', 'architect'] },
      { label: 'Something you wear', examples: ['apron', 'anklet', 'anorak'] },
      { label: 'A color', examples: ['amber', 'aqua', 'apricot'] },
    ],
  },
  {
    id: 'board-b',
    letter: 'B',
    categories: [
      { label: 'An animal', examples: ['bear', 'bat', 'baboon'] },
      { label: 'A food', examples: ['bread', 'banana', 'broccoli'] },
      { label: 'A place', examples: ['beach', 'bakery', 'bedroom'] },
      { label: 'A job', examples: ['baker', 'barber', 'banker'] },
      { label: 'Something in a kitchen', examples: ['bowl', 'blender', 'bottle'] },
      { label: 'Something round', examples: ['ball', 'button', 'bagel'] },
    ],
  },
  {
    id: 'board-c',
    letter: 'C',
    categories: [
      { label: 'An animal', examples: ['cat', 'camel', 'crab'] },
      { label: 'A food', examples: ['cake', 'cheese', 'carrot'] },
      { label: 'A place', examples: ['castle', 'cinema', 'café'] },
      { label: 'A job', examples: ['chef', 'carpenter', 'coach'] },
      { label: 'Something you wear', examples: ['coat', 'cap', 'crown'] },
      { label: 'A color', examples: ['cyan', 'crimson', 'coral'] },
    ],
  },
  {
    id: 'board-d',
    letter: 'D',
    categories: [
      { label: 'An animal', examples: ['dog', 'dolphin', 'duck'] },
      { label: 'A food', examples: ['donut', 'dumpling', 'date'] },
      { label: 'A place', examples: ['desert', 'diner', 'driveway'] },
      { label: 'A job', examples: ['doctor', 'dentist', 'driver'] },
      { label: 'Something in a kitchen', examples: ['dish', 'drawer', 'dishwasher'] },
      { label: 'Something that makes noise', examples: ['drum', 'doorbell', 'drill'] },
    ],
  },
  {
    id: 'board-f',
    letter: 'F',
    categories: [
      { label: 'An animal', examples: ['fox', 'frog', 'flamingo'] },
      { label: 'A food', examples: ['fries', 'fish', 'fig'] },
      { label: 'A place', examples: ['farm', 'forest', 'factory'] },
      { label: 'A job', examples: ['farmer', 'firefighter', 'florist'] },
      { label: 'Something you wear', examples: ['fedora', 'flip-flops', 'fleece'] },
      { label: 'A color', examples: ['fuchsia', 'fawn', 'forest green'] },
    ],
  },
  {
    id: 'board-g',
    letter: 'G',
    categories: [
      { label: 'An animal', examples: ['goat', 'giraffe', 'goose'] },
      { label: 'A food', examples: ['grapes', 'garlic', 'granola'] },
      { label: 'A place', examples: ['gym', 'garden', 'garage'] },
      { label: 'A job', examples: ['gardener', 'geologist', 'guard'] },
      { label: 'Something you wear', examples: ['gloves', 'glasses', 'gown'] },
      { label: 'Something round', examples: ['globe', 'grape', 'gumball'] },
    ],
  },
  {
    id: 'board-h',
    letter: 'H',
    categories: [
      { label: 'An animal', examples: ['horse', 'hippo', 'hedgehog'] },
      { label: 'A food', examples: ['honey', 'hot dog', 'hummus'] },
      { label: 'A place', examples: ['hospital', 'hotel', 'house'] },
      { label: 'A job', examples: ['hairdresser', 'historian', 'host'] },
      { label: 'Something you wear', examples: ['hat', 'hoodie', 'headphones'] },
      { label: 'Something round', examples: ['hoop', 'hula hoop', 'hamburger'] },
    ],
  },
  {
    id: 'board-l',
    letter: 'L',
    categories: [
      { label: 'An animal', examples: ['lion', 'llama', 'lobster'] },
      { label: 'A food', examples: ['lemon', 'lettuce', 'lasagna'] },
      { label: 'A place', examples: ['library', 'lighthouse', 'laundromat'] },
      { label: 'A job', examples: ['lawyer', 'librarian', 'lifeguard'] },
      { label: 'Something you wear', examples: ['leggings', 'loafers', 'leather jacket'] },
      { label: 'Something round', examples: ['lollipop', 'lime', 'lightbulb'] },
    ],
  },
  {
    id: 'board-m',
    letter: 'M',
    categories: [
      { label: 'An animal', examples: ['monkey', 'moose', 'mouse'] },
      { label: 'A food', examples: ['mango', 'muffin', 'mushroom'] },
      { label: 'A place', examples: ['museum', 'mall', 'mountain'] },
      { label: 'A job', examples: ['mechanic', 'magician', 'mail carrier'] },
      { label: 'Something you wear', examples: ['mask', 'mittens', 'moccasins'] },
      { label: 'A color', examples: ['maroon', 'magenta', 'mint'] },
    ],
  },
  {
    id: 'board-p',
    letter: 'P',
    categories: [
      { label: 'An animal', examples: ['pig', 'panda', 'penguin'] },
      { label: 'A food', examples: ['pizza', 'pasta', 'pancake'] },
      { label: 'A place', examples: ['park', 'palace', 'pharmacy'] },
      { label: 'A job', examples: ['pilot', 'plumber', 'photographer'] },
      { label: 'Something you wear', examples: ['pants', 'poncho', 'pajamas'] },
      { label: 'Something round', examples: ['plate', 'pancake', 'pea'] },
    ],
  },
  {
    id: 'board-r',
    letter: 'R',
    categories: [
      { label: 'An animal', examples: ['rabbit', 'rat', 'reindeer'] },
      { label: 'A food', examples: ['rice', 'raspberry', 'ravioli'] },
      { label: 'A place', examples: ['restaurant', 'roof', 'reef'] },
      { label: 'A job', examples: ['reporter', 'referee', 'rancher'] },
      { label: 'Something you wear', examples: ['raincoat', 'ring', 'robe'] },
      { label: 'A color', examples: ['red', 'rose', 'rust'] },
    ],
  },
  {
    id: 'board-s',
    letter: 'S',
    categories: [
      { label: 'An animal', examples: ['snake', 'shark', 'squirrel'] },
      { label: 'A food', examples: ['soup', 'salad', 'strawberry'] },
      { label: 'A place', examples: ['school', 'stadium', 'subway'] },
      { label: 'A job', examples: ['singer', 'scientist', 'surgeon'] },
      { label: 'Something you wear', examples: ['scarf', 'shirt', 'sunglasses'] },
      { label: 'Something round', examples: ['sun', 'soccer ball', 'saucer'] },
    ],
  },
  {
    id: 'board-t',
    letter: 'T',
    categories: [
      { label: 'An animal', examples: ['tiger', 'turtle', 'toad'] },
      { label: 'A food', examples: ['taco', 'toast', 'tomato'] },
      { label: 'A place', examples: ['temple', 'town', 'tunnel'] },
      { label: 'A job', examples: ['teacher', 'tailor', 'therapist'] },
      { label: 'Something you wear', examples: ['tie', 'tuxedo', 'turban'] },
      { label: 'Something round', examples: ['tire', 'tomato', 'tangerine'] },
    ],
  },
  {
    id: 'board-w',
    letter: 'W',
    categories: [
      { label: 'An animal', examples: ['wolf', 'whale', 'walrus'] },
      { label: 'A food', examples: ['waffle', 'watermelon', 'walnut'] },
      { label: 'A place', examples: ['waterfall', 'woods', 'warehouse'] },
      { label: 'A job', examples: ['waiter', 'writer', 'welder'] },
      { label: 'Something you wear', examples: ['watch', 'wig', 'wetsuit'] },
      { label: 'Something in a kitchen', examples: ['wok', 'whisk', 'water bottle'] },
    ],
  },
];
