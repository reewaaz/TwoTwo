import { useState } from 'react';
import { GAME_BY_ID } from '../data/games';
import { MORPH_PUZZLES, type MorphPuzzle } from '../data/morph';
import { addToScore, otherPlayer, type GameComponentProps, type PlayerIndex, type Score } from '../lib/types';
import { pick, sample, shuffle, vibrate } from '../lib/random';
import { sfx } from '../lib/audio';
import { useCountdown } from '../lib/useCountdown';
import { Button } from '../components/Button';
import { Confetti } from '../components/Confetti';
import { GameFrame, PlayerAvatar } from '../components/GameFrame';
import { IconArrowRight, IconCheck } from '../components/Icons';
import { TimerRing } from '../components/TimerRing';

const GAME = GAME_BY_ID.morph;
const ROUNDS = 3;
const TURN_SECONDS = 25;

interface MorphRound extends MorphPuzzle {
  targetA: string;
  targetB: string;
}

type Phase = 'intro' | 'play' | 'roundEnd';
type EndReason = 'target' | 'conceded' | 'timeout';

function LetterTiles({ word, size = 'md' }: { word: string; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <span className={`letter-tiles letter-tiles--${size}`} aria-label={word}>
      {word.split('').map((ch, i) => (
        <span className="letter-tile" key={i} aria-hidden>
          {ch}
        </span>
      ))}
    </span>
  );
}

export function Morph({ players, onFinish, onQuit }: GameComponentProps) {
  const [rounds] = useState<MorphRound[]>(() =>
    sample(MORPH_PUZZLES, ROUNDS).map((p) => {
      const [targetA, targetB] = shuffle([p.a, p.b]);
      return { ...p, targetA, targetB };
    }),
  );
  const [firstStarter] = useState<PlayerIndex>(() => pick([0, 1] as PlayerIndex[]));
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>('intro');
  const [turn, setTurn] = useState<PlayerIndex>(0);
  const [turnKey, setTurnKey] = useState(0);
  const [score, setScore] = useState<Score>({ p1: 0, p2: 0 });
  const [winner, setWinner] = useState<PlayerIndex | null>(null);
  const [endReason, setEndReason] = useState<EndReason>('target');
  const [confetti, setConfetti] = useState(0);

  const rd = rounds[round];
  const targetFor = (i: PlayerIndex) => (i === 0 ? rd.targetA : rd.targetB);
  const starter: PlayerIndex = round % 2 === 0 ? firstStarter : otherPlayer(firstStarter);
  const nameOf = (i: PlayerIndex) => players[i].name;

  const finishRound = (roundWinner: PlayerIndex, reason: EndReason) => {
    setScore((s) => addToScore(s, roundWinner, 1));
    setWinner(roundWinner);
    setEndReason(reason);
    setPhase('roundEnd');
    setConfetti((c) => c + 1);
    vibrate(24);
    if (reason === 'target') sfx('win');
    else if (reason === 'timeout') sfx('timeup');
    else sfx('boing');
  };

  const { remaining, progress } = useCountdown(
    TURN_SECONDS,
    phase === 'play',
    () => finishRound(otherPlayer(turn), 'timeout'),
    `morph-${round}-${turnKey}`,
  );

  const startRound = () => {
    setTurn(starter);
    setTurnKey((k) => k + 1);
    setWinner(null);
    setPhase('play');
    vibrate(10);
  };

  const nextTurn = () => {
    setTurn((t) => otherPlayer(t));
    setTurnKey((k) => k + 1);
    vibrate(8);
  };

  const advance = () => {
    if (round >= ROUNDS - 1) {
      onFinish(score);
      return;
    }
    setRound((r) => r + 1);
    setWinner(null);
    setPhase('intro');
  };

  return (
    <GameFrame
      game={GAME}
      meta={`Round ${round + 1} of ${ROUNDS}`}
      players={players}
      p1={score.p1}
      p2={score.p2}
      onQuit={onQuit}
    >
      {phase === 'intro' && (
        <div className="stage-stack stage-center morph-intro">
          <div className="morph-start">
            <span className="eyebrow">Start word</span>
            <LetterTiles word={rd.start} size="lg" />
          </div>

          <div className="morph-targets">
            {([0, 1] as PlayerIndex[]).map((i) => (
              <div key={i} className={`morph-target morph-target--${i}`}>
                <div className="morph-target__who">
                  <PlayerAvatar player={players[i]} index={i} size={34} />
                  <span>{nameOf(i)} wants</span>
                </div>
                <LetterTiles word={targetFor(i)} size="md" />
              </div>
            ))}
            <div className="morph-vs" aria-hidden>
              vs
            </div>
          </div>

          <div className="turn-callout turn-callout--round">
            <span className="eyebrow">Round {round + 1} · 1 point</span>
            <h2 className="stage-title">
              <span className={`player-text--${starter}`}>{nameOf(starter)}</span> goes first.
            </h2>
            <p className="stage-body">
              Each turn, change <strong>exactly one letter</strong> of the last word to make a real four-letter
              word. Land on your own target to win. Land on theirs and, well… they win.
            </p>
          </div>

          <Button variant="accent" size="lg" onClick={startRound} iconRight={<IconArrowRight size={20} />}>
            Start round {round + 1}
          </Button>
          <p className="stage-footnote">25 seconds a turn · common dictionary words only</p>
        </div>
      )}

      {phase === 'play' && (
        <div className="stage-stack stage-center morph-play">
          <div className="morph-targets morph-targets--compact">
            {([0, 1] as PlayerIndex[]).map((i) => (
              <div
                key={i}
                className={`morph-target morph-target--${i} ${turn === i ? 'is-active' : ''}`}
              >
                <div className="morph-target__who">
                  <PlayerAvatar player={players[i]} index={i} size={28} />
                  <span>{nameOf(i)}’s target</span>
                </div>
                <LetterTiles word={targetFor(i)} size="sm" />
              </div>
            ))}
          </div>

          <div className={`turn-panel turn-panel--${turn}`}>
            <div className="turn-panel__who">
              <PlayerAvatar player={players[turn]} index={turn} size={52} />
              <div>
                <span className="eyebrow">Now morphing</span>
                <h2 className="turn-panel__name">{nameOf(turn)}’s turn</h2>
              </div>
            </div>
            <TimerRing remaining={remaining} total={TURN_SECONDS} size={96} />
          </div>

          <p className="stage-body stage-body--center">
            Change one letter of the last word spoken. Real word, same four letters, no repeats.
          </p>

          <div className="action-stack">
            <Button variant="accent" size="lg" full onClick={nextTurn} iconRight={<IconArrowRight size={20} />}>
              Next word
            </Button>
            <div className="split-actions">
              <Button variant="secondary" onClick={() => finishRound(otherPlayer(turn), 'conceded')}>
                Stuck / oops
              </Button>
              <Button
                variant="primary"
                onClick={() => finishRound(turn, 'target')}
                icon={<IconCheck size={17} />}
              >
                Hit my target!
              </Button>
              </div>
          </div>
          <p className="stage-footnote">
            Said their target by accident? Tap “Stuck / oops” — the round is theirs. Started at {rd.start}.
          </p>
          <div className="timer-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden />
          <div className="sr-only" aria-live="polite">
            {Math.ceil(remaining)} seconds left
          </div>
        </div>
      )}

      {phase === 'roundEnd' && winner !== null && (
        <div className="stage-stack stage-center round-result">
          <Confetti fire={confetti} />
          <span className="round-result__pill">Round {round + 1} wrapped</span>
          <div className={`winner-burst winner-burst--${winner}`}>
            <PlayerAvatar player={players[winner]} index={winner} size={84} mood="happy" />
          </div>
          <h2 className="round-result__title">
            {endReason === 'target' ? (
              <>
                <span className={`player-text--${winner}`}>{nameOf(winner)}</span> morphs home!
              </>
            ) : (
              <>
                <span className={`player-text--${winner}`}>{nameOf(winner)}</span> takes the round!
              </>
            )}
          </h2>
          <p className="stage-body stage-body--center">
            {endReason === 'target' && (
              <>
                Target reached: <strong>{targetFor(winner)}</strong>. One letter at a time.
              </>
            )}
            {endReason === 'timeout' && <>{nameOf(otherPlayer(winner))} ran out of clock.</>}
            {endReason === 'conceded' && (
              <>{nameOf(otherPlayer(winner))} got stuck — or handed it over. Either way, it’s {nameOf(winner)}’s round.</>
            )}
          </p>

          <div className="round-scoreboard">
            {([0, 1] as PlayerIndex[]).map((i) => (
              <div key={i} className={`round-score-chip player--${i} ${winner === i ? 'is-winner' : ''}`}>
                <span>{nameOf(i)}</span>
                <strong key={i === 0 ? score.p1 : score.p2}>{i === 0 ? score.p1 : score.p2}</strong>
              </div>
            ))}
          </div>

          <Button variant="accent" size="lg" onClick={advance} iconRight={<IconArrowRight size={20} />}>
            {round >= ROUNDS - 1 ? 'See final score' : `Next: round ${round + 2}`}
          </Button>
        </div>
      )}
    </GameFrame>
  );
}
