import type { CSSProperties, ReactNode } from 'react';
import type { GameDef } from '../data/games';
import type { Player, PlayerIndex } from '../lib/types';
import { Blob, type BlobMood } from './Blob';
import { IconX } from './Icons';

interface PlayerChipProps {
  player: Player;
  index: PlayerIndex;
  role?: string;
  muted?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function PlayerChip({ player, index, role, muted = false, size = 'md' }: PlayerChipProps) {
  return (
    <span className={`player-chip player-chip--${size} player--${index} ${muted ? 'is-muted' : ''}`}>
      <span className="player-chip__blob">
        <Blob index={index} />
      </span>
      <span className="player-chip__name">{player.name}</span>
      {role && <span className="player-chip__role">{role}</span>}
    </span>
  );
}

interface AvatarProps {
  player: Player;
  index: PlayerIndex;
  size?: number;
  mood?: BlobMood;
  bounce?: boolean;
  pop?: boolean;
}

/** The player's mascot. Keeps the old API so every screen gets a blob for free. */
export function PlayerAvatar({ player, index, size = 44, mood = 'chill', bounce = false, pop = false }: AvatarProps) {
  return (
    <span
      className={`player-avatar player-avatar--${index}`}
      style={{ width: size, height: Math.round(size * 1.05) }}
      role="img"
      aria-label={`${player.name} the ${index === 0 ? 'pink' : 'lime'} blob`}
    >
      <Blob index={index} mood={mood} bounce={bounce} pop={pop} />
    </span>
  );
}

interface ScorePillProps {
  players: [Player, Player];
  p1: number;
  p2: number;
}

export function ScorePill({ players, p1, p2 }: ScorePillProps) {
  return (
    <div className="mini-score" aria-label={`Score: ${players[0].name} ${p1}, ${players[1].name} ${p2}`}>
      <span className="mini-score__side mini-score__side--0">
        <span className="mini-score__blob">
          <Blob index={0} />
        </span>
        <strong key={p1}>{p1}</strong>
      </span>
      <span className="mini-score__vs" aria-hidden>
        VS
      </span>
      <span className="mini-score__side mini-score__side--1">
        <strong key={p2}>{p2}</strong>
        <span className="mini-score__blob">
          <Blob index={1} />
        </span>
      </span>
    </div>
  );
}

interface GameFrameProps {
  game: GameDef;
  meta?: string;
  players: [Player, Player];
  p1: number;
  p2: number;
  onQuit: () => void;
  children: ReactNode;
  stageClassName?: string;
  hideScore?: boolean;
}

export function GameFrame({
  game,
  meta,
  players,
  p1,
  p2,
  onQuit,
  children,
  stageClassName = '',
  hideScore = false,
}: GameFrameProps) {
  const style = {
    '--accent': game.accent,
    '--accent-2': game.accent2,
    '--glow': game.glow,
    '--on-accent': game.onAccent,
  } as CSSProperties;
  return (
    <div className={`game-shell ${stageClassName}`} style={style}>
      <div className="game-shell__glow" aria-hidden />
      <div className="game-shell__bubbles" aria-hidden>
        <i />
        <i />
        <i />
        <i />
      </div>
      <header className="game-bar">
        <button type="button" className="icon-btn icon-btn--glass" onClick={onQuit} aria-label="Quit duel">
          <IconX size={20} />
        </button>
        <div className="game-bar__title">
          <span className="game-bar__name">{game.title}</span>
          {meta && <span className="game-bar__meta">{meta}</span>}
        </div>
        {hideScore ? <span className="mini-score mini-score--empty">···</span> : <ScorePill players={players} p1={p1} p2={p2} />}
      </header>
      <main className="game-stage">{children}</main>
    </div>
  );
}
