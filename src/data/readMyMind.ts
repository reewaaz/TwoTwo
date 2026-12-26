export interface MindSecret {
  id: string;
  label: string;
  /** Indexes into the category's `questions` array whose answer is YES. */
  yes: number[];
}

export interface MindCategory {
  id: string;
  label: string;
  questions: string[];
  secrets: MindSecret[];
}

/**
 * "Read My Mind" deduction deck. Each category has ten suspects and a dozen
 * yes/no question chips. The app already knows every answer, so the Reader
 * taps a question and the secret-keeper's mind answers for them.
 */
export const MIND_CATEGORIES: MindCategory[] = [
  {
    id: 'animal',
    label: 'Animal',
    questions: [
      'Is it a mammal?',
      'Does it live underwater?',
      'Is it a bird?',
      'Does it have tentacles?',
      'Is it covered in scales?',
      'Does it have spines?',
      'Is it a marsupial?',
      'Does it live in trees?',
      'Is it an amphibian?',
      'Does it have eight arms?',
      'Is it mostly herbivorous?',
      'Does it have a very long tongue?',
    ],
    secrets: [
      { id: 'an-01', label: 'Flamingo', yes: [2] },
      { id: 'an-02', label: 'Axolotl', yes: [1, 8] },
      { id: 'an-03', label: 'Pangolin', yes: [0, 4, 11] },
      { id: 'an-06', label: 'Octopus', yes: [1, 3, 9] },
      { id: 'an-07', label: 'Sloth', yes: [0, 7, 10] },
      { id: 'an-09', label: 'Hedgehog', yes: [0, 5] },
      { id: 'an-10', label: 'Jellyfish', yes: [1, 3] },
      { id: 'an-11', label: 'Chameleon', yes: [4, 7, 11] },
      { id: 'an-13', label: 'Raccoon', yes: [0, 7] },
      { id: 'an-16', label: 'Koala', yes: [0, 6, 7, 10] },
    ],
  },
  {
    id: 'place',
    label: 'Place',
    questions: [
      'Is it a natural place, not built by humans?',
      'Is it a building?',
      'Is it in outer space?',
      'Is it underwater?',
      'Is it covered in ice?',
      'Is it known for books?',
      'Is it a place for medical care?',
      'Is it a historic royal home?',
      'Is it built in a tree?',
      'Does it have a light to warn ships?',
      'Is it known for gambling?',
      'Is it known for sand dunes?',
    ],
    secrets: [
      { id: 'pl-01', label: 'Antarctica', yes: [0, 4] },
      { id: 'pl-02', label: 'A lighthouse', yes: [1, 9] },
      { id: 'pl-03', label: 'A casino', yes: [1, 10] },
      { id: 'pl-04', label: 'The Moon', yes: [0, 2] },
      { id: 'pl-05', label: 'A submarine', yes: [3] },
      { id: 'pl-07', label: 'A desert', yes: [0, 11] },
      { id: 'pl-10', label: 'A library', yes: [1, 5] },
      { id: 'pl-13', label: 'A hospital', yes: [1, 6] },
      { id: 'pl-15', label: 'A treehouse', yes: [8] },
      { id: 'pl-16', label: 'A castle', yes: [1, 7] },
    ],
  },
  {
    id: 'food',
    label: 'Food & drink',
    questions: [
      'Is it a drink?',
      'Is it served as a meal?',
      'Is it mostly made of sugar?',
      'Is it usually served hot?',
      'Is it green?',
      'Is it a fruit?',
      'Is it made from corn?',
      'Does it contain fish or seafood?',
      'Is it a dip or condiment?',
      'Does it contain caffeine?',
      'Is it served in a broth?',
      'Is it from Italy?',
      'Is it traditionally toasted over a campfire?',
      'Is it eaten with tortilla chips?',
    ],
    secrets: [
      { id: 'fo-01', label: 'Popcorn', yes: [6] },
      { id: 'fo-02', label: 'Wasabi', yes: [4, 8] },
      { id: 'fo-03', label: 'Cotton candy', yes: [2] },
      { id: 'fo-04', label: 'Lasagna', yes: [1, 3, 11] },
      { id: 'fo-05', label: 'Dragon fruit', yes: [5] },
      { id: 'fo-07', label: 'Espresso', yes: [0, 3, 9, 11] },
      { id: 'fo-09', label: 'Sushi', yes: [1, 7] },
      { id: 'fo-10', label: 'Marshmallow', yes: [2, 12] },
      { id: 'fo-11', label: 'Guacamole', yes: [4, 8, 13] },
      { id: 'fo-15', label: 'Ramen', yes: [1, 3, 10] },
    ],
  },
  {
    id: 'nature',
    label: 'Force of nature',
    questions: [
      'Is it a kind of storm?',
      'Does it consist mainly of water or ice?',
      'Does it start underground or beneath the sea?',
      'Does it involve bright lights in the sky?',
      'Does it make coloured arcs or bands?',
      'Does it make it hard to see?',
      'Does it only happen in freezing temperatures?',
      'Does it involve hot melted rock?',
      'Does it form a single arc after rain?',
      'Is it a space rock burning up in the atmosphere?',
      'Is it a giant wave?',
      'Is it caused by moving tectonic plates?',
    ],
    secrets: [
      { id: 'na-01', label: 'Tornado', yes: [0] },
      { id: 'na-02', label: 'Blizzard', yes: [0, 1, 5, 6] },
      { id: 'na-03', label: 'Thunderstorm', yes: [0, 1, 3] },
      { id: 'na-04', label: 'Fog', yes: [1, 5] },
      { id: 'na-05', label: 'Volcano', yes: [2, 7] },
      { id: 'na-06', label: 'Rainbow', yes: [4, 8] },
      { id: 'na-07', label: 'Earthquake', yes: [2, 11] },
      { id: 'na-08', label: 'Meteor', yes: [3, 9] },
      { id: 'na-09', label: 'Tsunami', yes: [1, 2, 10] },
      { id: 'na-10', label: 'Aurora', yes: [3, 4] },
    ],
  },
];
