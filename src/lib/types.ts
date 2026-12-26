export type PlayerIndex = 0 | 1;

export interface Player {
  name: string;
}

export interface Score {
  p1: number;
  p2: number;
}

export type GameId =
  | 'missing-link'
  | 'plot-twist'
  | 'morph'
  | 'straight-face'
  | 'forbidden'
  | 'read-my-mind'
  | 'letter-grab'
  | 'frequency';

export interface SessionRecord {
  id: string;
  gameId: GameId;
  p1: number;
  p2: number;
  at: number;
}

export interface SessionState {
  players: [Player, Player];
  total: Score;
  history: SessionRecord[];
  setupComplete: boolean;
}

export interface GameComponentProps {
  players: [Player, Player];
  onFinish: (score: Score) => void;
  onQuit: () => void;
}

export function otherPlayer(i: PlayerIndex): PlayerIndex {
  return i === 0 ? 1 : 0;
}

export function playerName(players: [Player, Player], i: PlayerIndex): string {
  return players[i].name || (i === 0 ? 'Player 1' : 'Player 2');
}

export function scoreFor(score: Score, i: PlayerIndex): number {
  return i === 0 ? score.p1 : score.p2;
}

export function addToScore(score: Score, i: PlayerIndex, points: number): Score {
  return i === 0
    ? { p1: score.p1 + points, p2: score.p2 }
    : { p1: score.p1, p2: score.p2 + points };
}
