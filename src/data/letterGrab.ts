export interface GrabBoard {
  id: string;
  tiles: string[];
}

/**
 * Standard 4x4 letter dice. Every board is rolled fresh: shuffle the dice,
 * take one face from each. Q is shown as QU so the board stays fair.
 */
export const GRAB_DICE: string[] = [
  'AAEEGN',
  'ABBJOO',
  'ACHOPS',
  'AFFKPS',
  'AOOTTW',
  'CIMOTU',
  'DEILRX',
  'DELRVY',
  'DISTTY',
  'EEGHNW',
  'EEINSU',
  'EHRTVW',
  'EIOSST',
  'ELRTTY',
  'HIMNQU',
  'HLNNRZ',
];

export const GRAB_BOARDS = 3;
export const GRAB_TURNS_PER_PLAYER = 4;
export const GRAB_TURNS_TOTAL = GRAB_TURNS_PER_PLAYER * 2;
export const GRAB_TURN_SECONDS = 15;
export const GRAB_MIN_WORD = 3;
export const GRAB_MAX_WORD = 8;

export function pointsForWord(word: string): number {
  switch (word.length) {
    case 3:
      return 1;
    case 4:
      return 2;
    case 5:
      return 3;
    case 6:
      return 4;
    case 7:
      return 6;
    default:
      return word.length >= 8 ? 8 : 0;
  }
}
