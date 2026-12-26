import { useEffect, useRef, useState } from 'react';
import { GAME_BY_ID } from '../data/games';
import { LINK_PUZZLES, type LinkPuzzle } from '../data/missingLink';
import { addToScore, otherPlayer, type GameComponentProps, type PlayerIndex, type Score } from '../lib/types';
import { pick, sample, vibrate } from '../lib/random';
import { sfx } from '../lib/audio';
import { useCountdown } from '../lib/useCountdown';
import { Button } from '../components/Button';
import { Confetti } from '../components/Confetti';
import { GameFrame, PlayerAvatar } from '../components/GameFrame';
import { IconArrowRight, IconCheck, IconEye, IconSparkle, IconX } from '../components/Icons';
import { TimerRing } from '../components/TimerRing';

const GAME = GAME_BY_ID['missing-link'];
const PUZZLES = 5;
const SOLVE_SECONDS = 12;
const STEAL_SECONDS = 8;

type Phase = 'intro' | 'solve' | 'steal' | 'reveal';
type Outcome = 'solved' | 'stolen' | 'missed';

const normalize = (value: string) => value.toUpperCase().replace(/[^A-Z]/g, '');

function LinkClues({ puzzle, reveal = false }: { puzzle: LinkPuzzle; reveal?: boolean }) {
  return (
    <div className="link-clues" aria-label="Three clue words">
      {puzzle.clues.map((clue, i) => (
        <span className="link-clue" key={clue} style={{ animationDelay: `${i * 70}ms` }}>
          {reveal ? puzzle.links[i] : clue}
        </span>
      ))}
    </div>
  );
}

function AnswerSlots({ answer, revealed }: { answer: string; revealed: boolean }) {
  return (
    <div className="link-slots" aria-label={revealed ? `Answer: ${answer}` : `A ${answer.length}-letter word`}>
      {answer.split('').map((ch, i) => (
        <span key={i} className={`link-slot ${revealed ? 'is-revealed' : ''}`}>
          {revealed ? ch : ''}
        </span>
      ))}
    </div>
  );
}

export function MissingLink({ players, onFinish, onQuit }: GameComponentProps) {
  const [puzzles] = useState<LinkPuzzle[]>(() => sample(LINK_PUZZLES, PUZZLES));
  const [firstStarter] = useState<PlayerIndex>(() => pick([0, 1] as PlayerIndex[]));
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>('intro');
  const [entry, setEntry] = useState('');
  const [notice, setNotice] = useState('');
  const [solver, setSolver] = useState<PlayerIndex | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [score, setScore] = useState<Score>({ p1: 0, p2: 0 });
  const [confetti, setConfetti] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const rd = puzzles[round];
  const nameOf = (i: PlayerIndex) => players[i].name;
  const starter: PlayerIndex = round % 2 === 0 ? firstStarter : otherPlayer(firstStarter);
  const active: PlayerIndex = phase === 'steal' ? otherPlayer(starter) : starter;

  const award = (winner: PlayerIndex, how: Outcome) => {
    setScore((s) => addToScore(s, winner, 1));
    setSolver(winner);
    setOutcome(how);
    setPhase('reveal');
    setNotice('');
    setConfetti((c) => c + 1);
    vibrate(24);
    sfx(how === 'stolen' ? 'correct' : 'win');
  };

  const miss = () => {
    setSolver(null);
    setOutcome('missed');
    setPhase('reveal');
    setNotice('');
    vibrate(10);
    sfx('timeup');
  };

  const passToSteal = (message: string) => {
    setPhase('steal');
    setEntry('');
    setNotice(message);
    vibrate(8);
    sfx('boing');
  };

  const onExpire = () => {
    if (phase === 'solve') {
      passToSteal(`Time! ${nameOf(otherPlayer(starter))} gets ${STEAL_SECONDS} seconds to steal.`);
    } else if (phase === 'steal') {
      miss();
    }
  };

  const timerRunning = phase === 'solve' || phase === 'steal';
  const timerDuration = phase === 'steal' ? STEAL_SECONDS : SOLVE_SECONDS;
  const { remaining, progress } = useCountdown(
    timerDuration,
    timerRunning,
    onExpire,
    `link-${round}-${phase}`,
  );

  useEffect(() => {
    if (phase === 'solve' || phase === 'steal') {
      inputRef.current?.focus();
    }
  }, [phase, round]);

  const startPuzzle = () => {
    setEntry('');
    setNotice('');
    setSolver(null);
    setOutcome(null);
    setPhase('solve');
    vibrate(10);
    sfx('riser');
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phase !== 'solve' && phase !== 'steal') return;
    const guess = normalize(entry);
    if (!guess) return;
    if (guess === rd.answer) {
      award(active, phase === 'steal' ? 'stolen' : 'solved');
      return;
    }
    if (phase === 'solve') {
      passToSteal(`Not it. ${nameOf(otherPlayer(starter))} can steal — ${STEAL_SECONDS} seconds.`);
    } else {
      miss();
    }
  };

  const advance = () => {
    if (round >= PUZZLES - 1) {
      onFinish(score);
      return;
    }
    setRound((r) => r + 1);
    setPhase('intro');
    setEntry('');
    setNotice('');
    setSolver(null);
    setOutcome(null);
  };

  const meta = `Puzzle ${round + 1} of ${PUZZLES}`;

  return (
    <GameFrame game={GAME} meta={meta} players={players} p1={score.p1} p2={score.p2} onQuit={onQuit}>
      {phase === 'intro' && (
        <div className="stage-stack stage-center link-intro">
          <div className="link-card">
            <span className="eyebrow">
              <IconSparkle size={14} /> Puzzle {round + 1} · what links all three?
            </span>
            <LinkClues puzzle={rd} />
            <AnswerSlots answer={rd.answer} revealed={false} />
            <span className="link-card__hint">
              {rd.answer.length} letters · every clue pairs with the same missing word
            </span>
          </div>

          <div className="turn-callout turn-callout--round">
            <span className="eyebrow">Puzzle {round + 1} of {PUZZLES} · 1 point</span>
            <h2 className="stage-title">
              <span className={`player-text--${starter}`}>{nameOf(starter)}</span> strikes first.
            </h2>
            <p className="stage-body">
              Type the one word that completes all three. You get <strong>{SOLVE_SECONDS} seconds</strong>; one wrong
              answer or a timeout hands <strong>{nameOf(otherPlayer(starter))}</strong> an {STEAL_SECONDS}-second steal.
            </p>
          </div>

          <Button variant="accent" size="lg" onClick={startPuzzle} iconRight={<IconArrowRight size={20} />}>
            Start puzzle {round + 1}
          </Button>
          <p className="stage-footnote">Five puzzles · every puzzle is worth exactly one point · no ties</p>
        </div>
      )}

      {(phase === 'solve' || phase === 'steal') && (
        <div className="stage-stack stage-center link-play">
          <div className={`link-card link-card--live ${phase === 'steal' ? 'is-steal' : ''}`}>
            <span className="eyebrow">
              {phase === 'steal' ? (
                <>
                  <IconEye size={14} /> Steal window · {STEAL_SECONDS}s
                </>
              ) : (
                <>
                  <IconSparkle size={14} /> Find the missing link
                </>
              )}
            </span>
            <LinkClues puzzle={rd} />
            <AnswerSlots answer={rd.answer} revealed={false} />
            <span className="link-card__hint">{rd.answer.length} letters</span>
          </div>

          <div className={`turn-panel turn-panel--${active} link-turn`}>
            <div className="turn-panel__who">
              <PlayerAvatar player={players[active]} index={active} size={48} />
              <div>
                <span className="eyebrow">{phase === 'steal' ? 'Stealing' : 'Solving'}</span>
                <h2 className="turn-panel__name">{nameOf(active)}’s turn</h2>
              </div>
            </div>
            <TimerRing remaining={remaining} total={timerDuration} size={84} stroke={7} />
          </div>

          <form className="g-form link-form" onSubmit={submit}>
            <label className="sr-only" htmlFor="link-answer">
              Type the missing link word
            </label>
            <input
              id="link-answer"
              ref={inputRef}
              className="g-input"
              value={entry}
              onChange={(e) => setEntry(e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 16))}
              placeholder="Missing word…"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="characters"
              spellCheck={false}
              enterKeyHint="done"
            />
            <Button variant="accent" size="lg" type="submit" icon={<IconCheck size={19} />} disabled={!entry.trim()}>
              Lock it
            </Button>
          </form>

          {notice ? (
            <p className="g-feedback is-error" role="status">
              {notice}
            </p>
          ) : (
            <p className="g-feedback">
              {phase === 'steal'
                ? `${nameOf(starter)} missed. One shot to steal it.`
                : 'One guess. Make it count.'}
            </p>
          )}
          <div className="timer-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden />
          <div className="sr-only" aria-live="polite">
            {Math.ceil(remaining)} seconds left
          </div>
        </div>
      )}

      {phase === 'reveal' && (
        <div className="stage-stack stage-center round-result link-reveal">
          <Confetti fire={confetti} />
          <span className="round-result__pill">Puzzle {round + 1} revealed</span>
          {solver !== null ? (
            <div className={`winner-burst winner-burst--${solver}`}>
              <PlayerAvatar player={players[solver]} index={solver} size={78} mood="happy" />
            </div>
          ) : (
            <div className="link-miss-badge" aria-hidden>
              <IconX size={28} />
            </div>
          )}
          <h2 className="round-result__title">
            {solver !== null ? (
              <>
                <span className={`player-text--${solver}`}>{nameOf(solver)}</span>{' '}
                {outcome === 'stolen' ? 'steals the link!' : 'locks the link!'}
              </>
            ) : (
              'Dead link.'
            )}
          </h2>
          <p className="stage-body stage-body--center">
            {outcome === 'solved' && (
              <>
                Cracked it first try. <strong>+1</strong> for {nameOf(solver ?? 0)}.
              </>
            )}
            {outcome === 'stolen' && (
              <>
                Snatched on the rebound. <strong>+1</strong> for {nameOf(solver ?? 0)}.
              </>
            )}
            {outcome === 'missed' && <>Neither of you found it. No point awarded.</>}
          </p>

          <div className="link-reveal-card">
            <span className="link-reveal-card__label">The missing link was</span>
            <strong className="link-reveal-card__word">{rd.answer}</strong>
            <LinkClues puzzle={rd} reveal />
          </div>

          <div className="round-scoreboard">
            {([0, 1] as PlayerIndex[]).map((i) => (
              <div key={i} className={`round-score-chip player--${i} ${solver === i ? 'is-winner' : ''}`}>
                <span>{nameOf(i)}</span>
                <strong key={i === 0 ? score.p1 : score.p2}>{i === 0 ? score.p1 : score.p2}</strong>
              </div>
            ))}
          </div>

          <Button variant="accent" size="lg" onClick={advance} iconRight={<IconArrowRight size={20} />}>
            {round >= PUZZLES - 1 ? 'See final score' : `Next: puzzle ${round + 2}`}
          </Button>
        </div>
      )}
    </GameFrame>
  );
}
