import type { CSSProperties } from 'react';
import type { GameDef } from '../data/games';
import type { Player, PlayerIndex, Score } from '../lib/types';
import { Blob } from './Blob';
import { Button } from './Button';
import { Confetti } from './Confetti';
import { BrandMark } from './GameGlyph';
import { IconArrowLeft, IconBolt, IconReset, IconSparkle, IconTrophy } from './Icons';

interface Props {
  game: GameDef;
  players: [Player, Player];
  result: Score;
  onRematch: () => void;
  onHome: () => void;
}

function resultSub(winner: PlayerIndex | null, margin: number): string {
  if (winner === null) return 'Nobody wins. Everybody demands a rematch.';
  if (margin >= 5) return 'That wasn’t a duel. That was a public execution.';
  if (margin >= 3) return 'Bragging rights secured. Please use them irresponsibly.';
  return 'Close, tense, and completely unbearable for the loser.';
}

export function ResultScreen({ game, players, result, onRematch, onHome }: Props) {
  const winner: PlayerIndex | null = result.p1 === result.p2 ? null : result.p1 > result.p2 ? 0 : 1;
  const margin = Math.abs(result.p1 - result.p2);
  const winnerName = winner !== null ? players[winner].name : null;
  const style = {
    '--accent': game.accent,
    '--accent-2': game.accent2,
    '--glow': game.glow,
    '--on-accent': game.onAccent,
  } as CSSProperties;

  return (
    <div className="result-screen" style={style}>
      <div className="result-screen__bg" aria-hidden />
      <header className="result-top">
        <button type="button" className="brand brand--button" onClick={onHome} aria-label="Back to Squabble home">
          <BrandMark size={38} />
          <span className="brand__word">SQUABBLE</span>
        </button>
        <span className="pill pill--glass">
          <IconTrophy size={15} /> Match complete
        </span>
      </header>

      <main className="result-main">
        <section className="result-show">
          <Confetti fire={1} pieces={40} />
          <div className="result-rays" aria-hidden>
            <div className="result-show__rays" />
          </div>

          {winner !== null ? (
            <>
              <div className={`result-winner-blob result-winner-blob--${winner}`}>
                <Blob index={winner} mood="happy" pop bounce />
                <span className="result-winner-crown">
                  <IconTrophy size={24} />
                </span>
              </div>
              <span className="pill pill--sun result-show__pill">
                <IconSparkle size={15} /> Winner winner
              </span>
              <h1 className="result-title">
                <span className={winner === 0 ? 'txt-pink' : 'txt-lime'}>{winnerName}</span> takes it!
              </h1>
              <p className="result-sub">{resultSub(winner, margin)}</p>
            </>
          ) : (
            <>
              <div className="result-tie-blobs" aria-hidden>
                <Blob index={0} mood="smug" size={112} bounce />
                <span className="result-tie-blobs__vs">vs</span>
                <Blob index={1} mood="smug" size={112} bounce />
              </div>
              <span className="pill pill--sun result-show__pill">
                <IconSparkle size={15} /> Nobody wins
              </span>
              <h1 className="result-title">It’s a draw. Ugh.</h1>
              <p className="result-sub">{resultSub(null, 0)}</p>
            </>
          )}
        </section>

        <section className="result-board" aria-label="Final score">
          {([0, 1] as PlayerIndex[]).map((i) => {
            const score = i === 0 ? result.p1 : result.p2;
            const isWinner = winner === i;
            const mood = winner === null ? 'smug' : isWinner ? 'happy' : 'sore';
            return (
              <div key={i} className={`result-player result-player--${i} ${isWinner ? 'is-winner' : ''}`}>
                {isWinner && (
                  <span className="result-player__crown">
                    <IconTrophy size={14} /> Winner
                  </span>
                )}
                <div className="result-player__blob">
                  <Blob index={i} mood={mood} size={78} />
                </div>
                <div className="result-player__name">{players[i].name}</div>
                <div className="result-player__score" key={score}>
                  {score}
                </div>
                <div className="result-player__unit">points</div>
              </div>
            );
          })}
          <div className="result-vs" aria-hidden>
            <IconBolt size={22} />
          </div>
        </section>

        <p className="result-note">
          <span className="result-note__blob">
            <Blob index={0} mood="chill" />
          </span>
          {winner !== null
            ? `${winnerName}’s points are in the pot for tonight.`
            : 'Both of you bank the same points. How unsatisfying.'}
        </p>

        <div className="result-actions">
          <Button variant="accent" size="lg" onClick={onRematch} icon={<IconReset size={19} />}>
            Run it back
          </Button>
          <Button variant="secondary" size="lg" onClick={onHome} icon={<IconArrowLeft size={19} />}>
            Back to the lineup
          </Button>
        </div>

        <p className="result-foot">
          {game.number} · {game.title} · {game.minutes} · {game.vibe}
        </p>
      </main>
    </div>
  );
}
