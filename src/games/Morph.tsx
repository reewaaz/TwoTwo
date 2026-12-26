import { useEffect, useRef, useState } from 'react';
import { GAME_BY_ID } from '../data/games';
import { MORPH_PUZZLES, type MorphPuzzle } from '../data/morph';
import { WORD4_SET } from '../data/wordList';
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
const TURN_SECONDS = 20;
const MAX_MISSES = 3;
const ROUND_POINTS = 2;

interface MorphRound extends MorphPuzzle {
  targetA: string;
  targetB: string;
}

type Phase = 'intro' | 'play' | 'roundEnd';
type EndReason = 'target' | 'trap' | 'timeout' | 'forfeit';

const low = (w: string) => w.toLowerCase();
const up = (w: string) => w.toUpperCase();

function diffPositions(a: string, b: string): number {
  let n = 0;
  for (let i = 0; i < 4; i++) if (a[i] !== b[i]) n++;
  return n;
}

function LetterTiles({ word, size = 'md' }: { word: string; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <span className={`letter-tiles letter-tiles--${size}`} aria-label={word}>
      {up(word).split('').map((ch, i) => (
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
      const [ta, tb] = shuffle([low(p.a), low(p.b)]);
      return { ...p, start: low(p.start), targetA: ta, targetB: tb };
    }),
  );
  const [firstStarter] = useState<PlayerIndex>(() => pick([0, 1] as PlayerIndex[]));
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>('intro');
  const [turn, setTurn] = useState<PlayerIndex>(0);
  const [current, setCurrent] = useState('');
  const [used, setUsed] = useState<string[]>([]);
  const [entry, setEntry] = useState('');
  const [error, setError] = useState('');
  const [misses, setMisses] = useState(0);
  const [turnKey, setTurnKey] = useState(0);
  const [score, setScore] = useState<Score>({ p1: 0, p2: 0 });
  const [winner, setWinner] = useState<PlayerIndex | null>(null);
  const [endReason, setEndReason] = useState<EndReason>('target');
  const [confetti, setConfetti] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const liveRef = useRef(false);

  const rd = rounds[round];
  const nameOf = (i: PlayerIndex) => players[i].name;
  const starter: PlayerIndex = round % 2 === 0 ? firstStarter : otherPlayer(firstStarter);
  const targetFor = (i: PlayerIndex) => (i === 0 ? rd.targetA : rd.targetB);

  const finishRound = (roundWinner: PlayerIndex, reason: EndReason) => {
    if (!liveRef.current) return;
    liveRef.current = false;
    setScore((s) => addToScore(s, roundWinner, ROUND_POINTS));
    setWinner(roundWinner);
    setEndReason(reason);
    setPhase('roundEnd');
    setError('');
    setConfetti((c) => c + 1);
    vibrate(24);
    if (reason === 'target') sfx('win');
    else if (reason === 'timeout') sfx('timeup');
    else if (reason === 'trap') sfx('boing');
    else sfx('boing');
  };

  const { remaining, progress } = useCountdown(
    TURN_SECONDS,
    phase === 'play',
    () => finishRound(otherPlayer(turn), 'timeout'),
    `morph-${round}-${turnKey}`,
  );

  useEffect(() => {
    if (phase === 'play') inputRef.current?.focus();
  }, [phase, turnKey, round]);

  const startRound = () => {
    liveRef.current = true;
    setCurrent(low(rd.start));
    setUsed([low(rd.start)]);
    setTurn(starter);
    setTurnKey((k) => k + 1);
    setEntry('');
    setError('');
    setMisses(0);
    setWinner(null);
    setPhase('play');
    vibrate(10);
    sfx('riser');
  };

  const reject = (message: string) => {
    setError(message);
    setEntry('');
    sfx('wrong');
    vibrate(5);
    inputRef.current?.focus();
  };

  const fumble = (message: string) => {
    const next = misses + 1;
    setMisses(next);
    if (next >= MAX_MISSES) {
      finishRound(otherPlayer(turn), 'forfeit');
      return;
    }
    reject(message);
  };

  // Invalid entries count toward the three-strike fumble; a valid morph passes
  // the turn, hits a target, or hands the rival their target.
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phase !== 'play' || !liveRef.current) return;
    const word = low(entry.trim());
    if (!/^[a-z]{4}$/.test(word)) return fumble('Four letters. No more, no less.');
    if (word === current) return fumble('You’re already on that word.');
    if (used.includes(word)) return fumble('Already used this round.');
    if (!WORD4_SET.has(word)) return fumble('Not a word in the deck.');
    if (diffPositions(current, word) !== 1) return fumble('Change exactly one letter, in place.');
    const nextUsed = [...used, word];
    setUsed(nextUsed);
    setEntry('');
    setError('');
    setMisses(0);
    if (word === targetFor(turn)) {
      setCurrent(word);
      finishRound(turn, 'target');
      sfx('confirm');
      return;
    }
    if (word === targetFor(otherPlayer(turn))) {
      setCurrent(word);
      finishRound(otherPlayer(turn), 'trap');
      return;
    }
    setCurrent(word);
    setTurn((t) => otherPlayer(t));
    setTurnKey((k) => k + 1);
    sfx('pop');
    vibrate(7);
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

  const meta = `Round ${round + 1} of ${ROUNDS}`;
  const chainTail = used.slice(-5);

  return (
    <GameFrame game={GAME} meta={meta} players={players} p1={score.p1} p2={score.p2} onQuit={onQuit}>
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
                  <PlayerAvatar player={players[i]} index={i} size={32} />
                  <span>{nameOf(i)}’s target</span>
                </div>
                <LetterTiles word={targetFor(i)} size="md" />
              </div>
            ))}
            <div className="morph-vs" aria-hidden>
              vs
            </div>
          </div>

          <div className="turn-callout turn-callout--round">
            <span className="eyebrow">Round {round + 1} · {ROUND_POINTS} points</span>
            <h2 className="stage-title">
              <span className={`player-text--${starter}`}>{nameOf(starter)}</span> morphs first.
            </h2>
            <p className="stage-body">
              Type a real four-letter word that changes <strong>exactly one letter</strong> of the word in play. Land on
              your target to win the round. Land on theirs and you hand them the points.
            </p>
          </div>

          <Button variant="accent" size="lg" onClick={startRound} iconRight={<IconArrowRight size={20} />}>
            Start round {round + 1}
          </Button>
          <p className="stage-footnote">
            {TURN_SECONDS}s a turn · no repeats · three rejected words in a turn loses the round
          </p>
        </div>
      )}

      {phase === 'play' && (
        <div className="stage-stack stage-center morph-play">
          <div className="morph-targets morph-targets--compact">
            {([0, 1] as PlayerIndex[]).map((i) => (
              <div key={i} className={`morph-target morph-target--${i} ${turn === i ? 'is-active' : ''}`}>
                <div className="morph-target__who">
                  <PlayerAvatar player={players[i]} index={i} size={26} />
                  <span>{nameOf(i)} wants</span>
                </div>
                <LetterTiles word={targetFor(i)} size="sm" />
              </div>
            ))}
          </div>

          <div className="morph-board">
            <span className="eyebrow">Word in play</span>
            <div className="morph-word" aria-live="polite" aria-label={`Current word ${up(current)}`}>
              {up(current).split('').map((ch, i) => (
                <span className="morph-word__tile" key={`${current}-${i}`}>
                  {ch}
                </span>
              ))}
            </div>
            {chainTail.length > 1 && (
              <div className="morph-chain" aria-label="Chain so far">
                {chainTail.map((w, i) => (
                  <span key={`${w}-${i}`} className={i === chainTail.length - 1 ? 'is-current' : ''}>
                    {up(w)}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className={`turn-panel turn-panel--${turn} morph-turn`}>
            <div className="turn-panel__who">
              <PlayerAvatar player={players[turn]} index={turn} size={46} />
              <div>
                <span className="eyebrow">Now morphing</span>
                <h2 className="turn-panel__name">{nameOf(turn)}’s turn</h2>
              </div>
            </div>
            <TimerRing remaining={remaining} total={TURN_SECONDS} size={84} stroke={7} />
          </div>

          <form className="g-form morph-form" onSubmit={submit}>
            <label className="sr-only" htmlFor="morph-word">
              Type your four-letter morph
            </label>
            <input
              id="morph-word"
              ref={inputRef}
              className="g-input g-input--letters"
              value={entry}
              onChange={(e) => setEntry(e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4))}
              placeholder="WORD"
              maxLength={4}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="characters"
              spellCheck={false}
              enterKeyHint="done"
            />
            <Button variant="accent" size="lg" type="submit" icon={<IconCheck size={19} />} disabled={entry.length === 0}>
              Morph
            </Button>
          </form>

          <div className="morph-foot">
            <button type="button" className="g-text-btn" onClick={() => finishRound(otherPlayer(turn), 'forfeit')}>
              Stuck — give them the round
            </button>
            <span className="morph-misses" aria-label={`${misses} of ${MAX_MISSES} rejected words`}>
              {Array.from({ length: MAX_MISSES }, (_, i) => (
                <i key={i} className={i < misses ? 'is-on' : ''} />
              ))}
            </span>
          </div>

          {error ? (
            <p className="g-feedback is-error" role="status">
              {error}
            </p>
          ) : (
            <p className="stage-footnote">One letter changes, in place. No repeats. {TURN_SECONDS} seconds.</p>
          )}
          <div className="timer-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden />
          <div className="sr-only" aria-live="polite">
            {Math.ceil(remaining)} seconds left
          </div>
        </div>
      )}

      {phase === 'roundEnd' && winner !== null && (
        <div className="stage-stack stage-center round-result morph-result">
          <Confetti fire={confetti} />
          <span className="round-result__pill">Round {round + 1} wrapped</span>
          <div className={`winner-burst winner-burst--${winner}`}>
            <PlayerAvatar player={players[winner]} index={winner} size={82} mood="happy" />
          </div>
          <h2 className="round-result__title">
            <span className={`player-text--${winner}`}>{nameOf(winner)}</span>{' '}
            {endReason === 'target'
              ? 'morphs home!'
              : endReason === 'trap'
                ? 'gets a gift!'
                : endReason === 'timeout'
                  ? 'takes the clock!'
                  : 'takes the fumble!'}
          </h2>
          <p className="stage-body stage-body--center">
            {endReason === 'target' && (
              <>
                Reached <strong>{up(targetFor(winner))}</strong> one letter at a time. <strong>+{ROUND_POINTS}</strong>.
              </>
            )}
            {endReason === 'trap' && (
              <>
                {nameOf(otherPlayer(winner))} typed <strong>{up(targetFor(winner))}</strong> — {nameOf(winner)}’s target.
                Ouch. <strong>+{ROUND_POINTS}</strong>.
              </>
            )}
            {endReason === 'timeout' && (
              <>
                {nameOf(otherPlayer(winner))} ran out of clock. <strong>{nameOf(winner)} +{ROUND_POINTS}</strong>.
              </>
            )}
            {endReason === 'forfeit' && (
              <>
                {nameOf(otherPlayer(winner))} got stuck or fumbled three tries. <strong>{nameOf(winner)} +{ROUND_POINTS}</strong>.
              </>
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
          <p className="stage-footnote">Start word was {up(rd.start)} · targets {up(rd.targetA)} and {up(rd.targetB)}</p>
        </div>
      )}
    </GameFrame>
  );
}
