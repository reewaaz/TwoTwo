import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { GAME_BY_ID } from '../data/games';
import { BLUFF_WORDS, type BluffWord } from '../data/straightFace';
import { addToScore, otherPlayer, type GameComponentProps, type PlayerIndex, type Score } from '../lib/types';
import { pick as randomPick, sample, vibrate } from '../lib/random';
import { sfx } from '../lib/audio';
import { useCountdown } from '../lib/useCountdown';
import { Button } from '../components/Button';
import { Confetti } from '../components/Confetti';
import { GameFrame, PlayerAvatar } from '../components/GameFrame';
import {
  IconArrowRight,
  IconBolt,
  IconCheck,
  IconEye,
  IconSparkle,
  IconX,
} from '../components/Icons';
import { TimerRing } from '../components/TimerRing';

const GAME = GAME_BY_ID['straight-face'];
const BASE_ROUNDS = 4;
const LIE_SECONDS = 45;
const PICK_SECONDS = 20;
const POINTS = 2;
const MIN_WORDS = 3;
const MIN_CHARS = 12;
const MAX_CHARS = 220;

type Phase = 'cover' | 'secret' | 'handoff' | 'guess' | 'reveal';
type Slot = 'A' | 'B';

function wordSize(word: string): string {
  const n = word.replace(/-/g, '').length;
  if (n >= 13) return 'clamp(27px, 8.4vw, 46px)';
  if (n >= 10) return 'clamp(35px, 10.5vw, 56px)';
  return 'clamp(44px, 13vw, 68px)';
}

const normText = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

function validateFake(value: string, word: BluffWord): string {
  const trimmed = value.trim();
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (trimmed.length < MIN_CHARS || words.length < MIN_WORDS) {
    return `At least ${MIN_WORDS} words — sell it like a dictionary.`;
  }
  if (trimmed.toLowerCase().includes(word.word.toLowerCase())) {
    return 'Your bluff can’t use the secret word itself.';
  }
  if (normText(trimmed) === normText(word.definition)) {
    return 'That’s the real definition. Invent something better.';
  }
  return '';
}

export function StraightFace({ players, onFinish, onQuit }: GameComponentProps) {
  const [words] = useState<BluffWord[]>(() => sample(BLUFF_WORDS, BASE_ROUNDS + 1));
  const [firstSpinner] = useState<PlayerIndex>(() => randomPick([0, 1] as PlayerIndex[]));
  const [suddenSpinner, setSuddenSpinner] = useState<PlayerIndex | null>(null);
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>('cover');
  const [fake, setFake] = useState('');
  const [error, setError] = useState('');
  const [optionOrder, setOptionOrder] = useState<[boolean, boolean]>([true, false]);
  const [forfeited, setForfeited] = useState(false);
  const [pick, setPick] = useState<Slot | null>(null);
  const [sleuthPick, setSleuthPick] = useState<Slot | null>(null);
  const [score, setScore] = useState<Score>({ p1: 0, p2: 0 });
  const [confetti, setConfetti] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const pickRef = useRef<Slot | null>(null);
  const resolvedRef = useRef(false);
  pickRef.current = pick;

  const isSudden = round >= BASE_ROUNDS;
  const spinner: PlayerIndex = isSudden
    ? (suddenSpinner ?? 0)
    : round % 2 === 0
      ? firstSpinner
      : otherPlayer(firstSpinner);
  const sleuth = otherPlayer(spinner);
  const word = words[Math.min(round, words.length - 1)];
  const nameOf = (i: PlayerIndex) => players[i].name;

  const forfeitRound = () => {
    if (resolvedRef.current || phase !== 'secret') return;
    resolvedRef.current = true;
    setScore((s) => addToScore(s, sleuth, POINTS));
    setFake('');
    setForfeited(true);
    setSleuthPick(null);
    setPick(null);
    setError('');
    setPhase('reveal');
    sfx('timeup');
    vibrate(12);
  };

  const judge = (choice: Slot | null) => {
    if (resolvedRef.current || phase !== 'guess') return;
    resolvedRef.current = true;
    const pickedReal = choice === null ? false : choice === 'A' ? optionOrder[0] : optionOrder[1];
    const roundWinner = pickedReal ? sleuth : spinner;
    setPick(choice);
    setSleuthPick(choice);
    setScore((s) => addToScore(s, roundWinner, POINTS));
    setPhase('reveal');
    setConfetti((c) => c + 1);
    vibrate(pickedReal ? 24 : 12);
    sfx(pickedReal ? 'correct' : 'boing');
  };

  const { remaining: lieLeft, progress: lieProgress } = useCountdown(
    LIE_SECONDS,
    phase === 'secret',
    forfeitRound,
    `liar-${round}`,
  );

  const { remaining: pickLeft, progress: pickProgress } = useCountdown(
    PICK_SECONDS,
    phase === 'guess',
    () => judge(pickRef.current),
    `pick-${round}`,
  );

  useEffect(() => {
    if (phase === 'secret') {
      const id = window.setTimeout(() => textareaRef.current?.focus(), 60);
      return () => window.clearTimeout(id);
    }
  }, [phase, round]);

  const openSecret = () => {
    resolvedRef.current = false;
    setFake('');
    setError('');
    setForfeited(false);
    setPick(null);
    setSleuthPick(null);
    setPhase('secret');
    vibrate(8);
    sfx('sparkle');
  };

  const lockFake = () => {
    if (phase !== 'secret' || resolvedRef.current) return;
    const problem = validateFake(fake, word);
    if (problem) {
      setError(problem);
      sfx('wrong');
      vibrate(5);
      textareaRef.current?.focus();
      return;
    }
    setFake(fake.trim());
    setOptionOrder(Math.random() < 0.5 ? [true, false] : [false, true]);
    setError('');
    setPhase('handoff');
    vibrate(10);
    sfx('confirm');
  };

  const startGuess = () => {
    resolvedRef.current = false;
    setPick(null);
    setError('');
    setPhase('guess');
    vibrate(8);
    sfx('pop');
  };

  const resetForNextRound = () => {
    resolvedRef.current = false;
    setFake('');
    setError('');
    setForfeited(false);
    setPick(null);
    setSleuthPick(null);
  };

  const nextRound = () => {
    resetForNextRound();
    setRound((r) => r + 1);
    setPhase('cover');
  };

  const startSuddenDeath = () => {
    resetForNextRound();
    setSuddenSpinner(randomPick([0, 1] as PlayerIndex[]));
    setRound(BASE_ROUNDS);
    setPhase('cover');
    sfx('twist');
  };

  const finishOrAdvance = () => {
    if (isSudden) {
      onFinish(score);
      return;
    }
    if (round === BASE_ROUNDS - 1) {
      if (score.p1 === score.p2) {
        startSuddenDeath();
      } else {
        onFinish(score);
      }
      return;
    }
    nextRound();
  };

  const meta = isSudden ? 'Sudden death' : `Round ${round + 1} of ${BASE_ROUNDS}`;
  const lastBaseRound = round === BASE_ROUNDS - 1;
  const tiedAfterBase = lastBaseRound && score.p1 === score.p2;
  const nextLabel = isSudden
    ? 'See final score'
    : lastBaseRound
      ? tiedAfterBase
        ? 'Tied — sudden death!'
        : 'See final score'
      : `Next: round ${round + 2}`;

  const realIsA = optionOrder[0];
  const defA = realIsA ? word.definition : fake || '— no bluff submitted —';
  const defB = realIsA ? fake || '— no bluff submitted —' : word.definition;
  const sleuthPickedReal = sleuthPick === null ? null : sleuthPick === 'A' ? realIsA : !realIsA;
  const roundWinner: PlayerIndex = forfeited
    ? sleuth
    : sleuthPickedReal === true
      ? sleuth
      : spinner;

  return (
    <GameFrame game={GAME} meta={meta} players={players} p1={score.p1} p2={score.p2} onQuit={onQuit}>
      {phase === 'cover' && (
        <div className="stage-stack stage-center">
          <div className={`handoff handoff--${spinner}`}>
            <div className="handoff__eyebrow eyebrow">
              {isSudden ? (
                <>
                  <IconSparkle size={15} /> Sudden death · tied at {score.p1}–{score.p2}
                </>
              ) : (
                <>
                  <IconEye size={15} /> Round {round + 1} of {BASE_ROUNDS} · Spinner’s eyes only
                </>
              )}
            </div>
            <div className={`handoff__avatar player--${spinner}`}>
              <PlayerAvatar player={players[spinner]} index={spinner} size={72} mood="happy" />
            </div>
            <h2 className="handoff__title">
              Pass the phone to <span className={`player-text--${spinner}`}>{nameOf(spinner)}</span>.
            </h2>
            <p className="handoff__body">
              <strong>{nameOf(spinner)}</strong> is the Spinner and writes the bluff. <strong>{nameOf(sleuth)}</strong>{' '}
              is the Sleuth and has to spot the real definition between two. No peeking, {nameOf(sleuth)}.
            </p>
            <Button variant="accent" size="lg" onClick={openSecret} icon={<IconEye size={19} />}>
              I’m {nameOf(spinner)} — show my word
            </Button>
          </div>
        </div>
      )}

      {phase === 'secret' && (
        <div className="stage-stack stage-center face-secret">
          <div className={`face-word-card face-word-card--${spinner}`}>
            <div className="face-word-card__top">
              <span className="eyebrow">
                <IconEye size={14} /> For {nameOf(spinner)}’s eyes only
              </span>
              <span className="face-word-card__count">
                {isSudden ? 'Sudden death word' : `Word ${round + 1}`}
              </span>
            </div>
            <h2 className="face-word" style={{ fontSize: wordSize(word.word) } as CSSProperties}>
              {word.word}
            </h2>
            <span className="face-pos">{word.partOfSpeech}</span>
            <div className="face-truth">
              <span className="face-truth__label">
                <IconCheck size={14} /> The real meaning
              </span>
              <p>{word.definition}</p>
            </div>
          </div>

          <div className={`face-write ${error ? 'is-error' : ''}`}>
            <div className="face-write__head">
              <div>
                <span className="eyebrow">
                  <IconBolt size={14} /> Now forge a convincing lie
                </span>
                <p className="face-write__hint">
                  Write a different meaning for <strong>{word.word}</strong>. Sell it like you’ve known it for years.
                </p>
              </div>
              <TimerRing remaining={lieLeft} total={LIE_SECONDS} size={74} stroke={7} />
            </div>
            <textarea
              ref={textareaRef}
              className="g-textarea"
              value={fake}
              onChange={(e) => {
                setFake(e.target.value.slice(0, MAX_CHARS));
                if (error) setError('');
              }}
              placeholder="e.g. A small brass instrument used to measure how much tea is left in a pot."
              rows={3}
              maxLength={MAX_CHARS}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              aria-label="Your fake definition"
              aria-invalid={Boolean(error)}
            />
            <div className="face-write__meta">
              <span className={fake.length < MIN_CHARS ? 'is-warning' : ''}>
                {fake.trim().split(/\s+/).filter(Boolean).length} words · {fake.length}/{MAX_CHARS}
              </span>
              <span>Don’t use the secret word.</span>
            </div>
            {error && (
              <p className="g-feedback is-error" role="alert">
                {error}
              </p>
            )}
            <Button variant="accent" size="lg" full type="button" onClick={lockFake} icon={<IconCheck size={19} />}>
              Lock my bluff — pass to {nameOf(sleuth)}
            </Button>
          </div>
          <p className="stage-footnote">Take too long and you freeze — {nameOf(sleuth)} takes the points.</p>
          <div className="timer-progress" style={{ transform: `scaleX(${lieProgress})` }} aria-hidden />
          <div className="sr-only" aria-live="polite">
            {Math.ceil(lieLeft)} seconds left
          </div>
        </div>
      )}

      {phase === 'handoff' && (
        <div className="stage-stack stage-center">
          <div className={`handoff handoff--${sleuth}`}>
            <div className="handoff__eyebrow eyebrow">
              <IconCheck size={15} /> Bluff locked · {nameOf(spinner)}’s two definitions are ready
            </div>
            <div className={`handoff__avatar player--${sleuth}`}>
              <PlayerAvatar player={players[sleuth]} index={sleuth} size={72} mood="happy" />
            </div>
            <h2 className="handoff__title">
              Pass the phone to <span className={`player-text--${sleuth}`}>{nameOf(sleuth)}</span>.
            </h2>
            <p className="handoff__body">
              One of these definitions is the real dictionary meaning of <strong>{word.word}</strong>. The other is{' '}
              {nameOf(spinner)}’s invention. You get {PICK_SECONDS} seconds to call it.
            </p>
            <Button variant="accent" size="lg" onClick={startGuess} icon={<IconEye size={19} />}>
              I’m {nameOf(sleuth)} — let me judge
            </Button>
          </div>
        </div>
      )}

      {phase === 'guess' && (
        <div className="stage-stack stage-center face-guess">
          <div className={`turn-panel turn-panel--${sleuth} face-turn`}>
            <div className="turn-panel__who">
              <PlayerAvatar player={players[sleuth]} index={sleuth} size={46} />
              <div>
                <span className="eyebrow">Your call, {nameOf(sleuth)}</span>
                <h2 className="turn-panel__name">Which one is real?</h2>
              </div>
            </div>
            <TimerRing remaining={pickLeft} total={PICK_SECONDS} size={78} stroke={7} />
          </div>

          <div className="face-guess__word">
            <span className="eyebrow">The word is</span>
            <strong>{word.word}</strong>
            <em>{word.partOfSpeech}</em>
          </div>

          <div className="face-options" role="group" aria-label="Two definitions">
            {(['A', 'B'] as Slot[]).map((slot) => {
              const text = slot === 'A' ? defA : defB;
              const isPicked = pick === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  className={`face-option ${isPicked ? 'is-picked' : ''}`}
                  onClick={() => {
                    setPick(slot);
                    sfx('pop');
                    vibrate(6);
                  }}
                  aria-pressed={isPicked}
                >
                  <span className="face-option__badge">{slot}</span>
                  <span className="face-option__text">{text}</span>
                  <span className="face-option__mark" aria-hidden>
                    {isPicked ? <IconCheck size={18} /> : null}
                  </span>
                </button>
              );
            })}
          </div>

          <Button
            variant="accent"
            size="lg"
            full
            onClick={() => judge(pick)}
            disabled={pick === null}
            iconRight={<IconArrowRight size={20} />}
          >
            {pick ? `Lock verdict — ${pick} is real` : 'Pick A or B'}
          </Button>
          <p className="stage-footnote">
            Right call: {nameOf(sleuth)} +{POINTS}. Swallowed the bluff: {nameOf(spinner)} +{POINTS}. {PICK_SECONDS}s on
            the clock.
          </p>
          <div className="timer-progress" style={{ transform: `scaleX(${pickProgress})` }} aria-hidden />
          <div className="sr-only" aria-live="polite">
            {Math.ceil(pickLeft)} seconds left
          </div>
        </div>
      )}

      {phase === 'reveal' && (
        <div className="stage-stack stage-center round-result face-reveal">
          <Confetti fire={confetti} />
          <span className="round-result__pill">
            {isSudden ? 'Sudden death verdict' : `Round ${round + 1} verdict`}
          </span>
          <div className={`winner-burst winner-burst--${roundWinner}`}>
            <PlayerAvatar player={players[roundWinner]} index={roundWinner} size={78} mood="happy" />
          </div>
          <h2 className="round-result__title">
            {forfeited ? (
              <>
                <span className={`player-text--${sleuth}`}>{nameOf(sleuth)}</span> takes the freebie.
              </>
            ) : sleuthPickedReal === true ? (
              <>
                <span className={`player-text--${sleuth}`}>{nameOf(sleuth)}</span> smelled the lie.
              </>
            ) : sleuthPick === null ? (
              <>
                <span className={`player-text--${spinner}`}>{nameOf(spinner)}</span> takes the freebie.
              </>
            ) : (
              <>
                <span className={`player-text--${spinner}`}>{nameOf(spinner)}</span> sold the bluff.
              </>
            )}
          </h2>
          <p className="stage-body stage-body--center">
            {forfeited && (
              <>
                {nameOf(spinner)} froze and never submitted a bluff. <strong>+{POINTS}</strong> to {nameOf(sleuth)}.
              </>
            )}
            {!forfeited && sleuthPickedReal === true && (
              <>
                Called it on definition <strong>{sleuthPick}</strong>. <strong>+{POINTS}</strong> to {nameOf(sleuth)}.
              </>
            )}
            {!forfeited && sleuthPickedReal === false && sleuthPick !== null && (
              <>
                Bought definition <strong>{sleuthPick}</strong> hook, line and thesaurus. <strong>+{POINTS}</strong> to{' '}
                {nameOf(spinner)}.
              </>
            )}
            {!forfeited && sleuthPick === null && (
              <>
                {nameOf(sleuth)} froze at the verdict. <strong>+{POINTS}</strong> to {nameOf(spinner)}.
              </>
            )}
          </p>

          <div className="face-reveal-word">
            <span className="face-reveal-word__label">The word</span>
            <strong style={{ fontSize: wordSize(word.word) } as CSSProperties}>{word.word}</strong>
            <em>{word.partOfSpeech}</em>
          </div>

          <div className="face-reveal-defs">
            {(['A', 'B'] as Slot[]).map((slot) => {
              const isReal = slot === 'A' ? realIsA : !realIsA;
              const text = slot === 'A' ? defA : defB;
              const wasPicked = sleuthPick === slot;
              return (
                <article
                  key={slot}
                  className={`face-reveal-def ${isReal ? 'is-real' : 'is-fake'} ${wasPicked ? 'is-picked' : ''}`}
                >
                  <div className="face-reveal-def__head">
                    <span className="face-option__badge">{slot}</span>
                    <span className="face-reveal-def__tag">
                      {isReal ? (
                        <>
                          <IconCheck size={13} /> Real meaning
                        </>
                      ) : (
                        <>
                          <IconX size={13} /> {nameOf(spinner)}’s bluff
                        </>
                      )}
                    </span>
                    {wasPicked && <span className="face-reveal-def__pick">{nameOf(sleuth)}’s pick</span>}
                  </div>
                  <p>{text}</p>
                </article>
              );
            })}
          </div>

          <div className="round-scoreboard">
            {([0, 1] as PlayerIndex[]).map((i) => (
              <div key={i} className={`round-score-chip player--${i} ${roundWinner === i ? 'is-winner' : ''}`}>
                <span>{nameOf(i)}</span>
                <strong key={i === 0 ? score.p1 : score.p2}>{i === 0 ? score.p1 : score.p2}</strong>
              </div>
            ))}
          </div>

          <Button variant="accent" size="lg" onClick={finishOrAdvance} iconRight={<IconArrowRight size={20} />}>
            {nextLabel}
          </Button>
          {isSudden && (
            <p className="stage-footnote">
              {sleuthPickedReal === true ? 'The Sleuth wins the duel.' : 'The Spinner wins the duel.'} What a finish.
            </p>
          )}
        </div>
      )}
    </GameFrame>
  );
}
