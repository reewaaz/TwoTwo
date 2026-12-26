import {
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { GAME_BY_ID } from '../data/games';
import { SPECTRUMS, type Spectrum } from '../data/frequency';
import { addToScore, otherPlayer, type GameComponentProps, type PlayerIndex, type Score } from '../lib/types';
import { clamp, pick, sample, vibrate } from '../lib/random';
import { sfx } from '../lib/audio';
import { useCountdown } from '../lib/useCountdown';
import { Button } from '../components/Button';
import { Confetti } from '../components/Confetti';
import { GameFrame, PlayerAvatar } from '../components/GameFrame';
import {
  IconArrowRight,
  IconEye,
  IconSparkle,
} from '../components/Icons';
import { TimerRing } from '../components/TimerRing';

const GAME = GAME_BY_ID.frequency;
const TOTAL_CLUES = 6;
const GUESS_SECONDS = 20;

interface Clue extends Spectrum {
  target: number;
}

type Phase = 'handoff' | 'tune' | 'guess' | 'reveal';

interface RevealResult {
  guess: number;
  distance: number;
  tunerPoints: number;
  guesserPoints: number;
}

const pct = (v: number) => ((v - 1) / 9) * 100;

/** Tuner banks 3/2/1 for landing 0/1/2 away; the Guesser always earns one more (4/3/2) so nobody gains by tanking the dial. */
function tunerPointsFor(d: number): number {
  if (d === 0) return 3;
  if (d === 1) return 2;
  if (d === 2) return 1;
  return 0;
}

function guesserPointsFor(d: number): number {
  if (d === 0) return 4;
  if (d === 1) return 3;
  if (d === 2) return 2;
  return 0;
}

/** Most targets live in the awkward extremes; a few sit mid-scale. */
function rollTarget(): number {
  if (Math.random() < 0.65) return pick([1, 2, 3, 8, 9, 10]);
  return 1 + Math.floor(Math.random() * 10);
}

interface TrackProps {
  low: string;
  high: string;
  value?: number;
  target?: number;
  mode: 'tune' | 'guess' | 'reveal';
  onChange?: (v: number) => void;
}

function FrequencyTrack({ low, high, value, target, mode, onChange }: TrackProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef<number | null>(null);

  const valueFromX = (clientX: number): number => {
    const el = railRef.current;
    if (!el) return 1;
    const rect = el.getBoundingClientRect();
    const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
    return Math.round(1 + ratio * 9);
  };

  const emitValue = (v: number) => {
    onChange?.(v);
    sfx('dial', { pitch: 0.78 + v * 0.055 });
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (mode !== 'guess' || !onChange) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = e.pointerId;
    emitValue(valueFromX(e.clientX));
    vibrate(5);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (mode !== 'guess' || !onChange || draggingRef.current !== e.pointerId) return;
    const next = valueFromX(e.clientX);
    if (next !== value) {
      emitValue(next);
      vibrate(4);
    }
  };

  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (draggingRef.current === e.pointerId) draggingRef.current = null;
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (mode !== 'guess' || !onChange || value === undefined) return;
    let next: number | null = null;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = value - 1;
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = value + 1;
    else if (e.key === 'Home') next = 1;
    else if (e.key === 'End') next = 10;
    if (next !== null) {
      e.preventDefault();
      emitValue(clamp(next, 1, 10));
      vibrate(5);
    }
  };

  const showKnob = (mode === 'guess' || mode === 'reveal') && value !== undefined;
  const knobValue = value ?? 5;
  const overlap = mode === 'reveal' && target !== undefined && value === target;
  const tagShift =
    mode === 'tune' && target !== undefined
      ? target === 1
        ? 46
        : target === 2
          ? 18
          : target === 9
            ? -24
            : target === 10
              ? -46
              : 0
      : 0;

  return (
    <div className={`freq freq--${mode}`}>
      <div className="freq-labels">
        <div className="freq-label freq-label--low">
          <span className="freq-label__num">1</span>
          <span className="freq-label__text">{low}</span>
        </div>
        <div className="freq-label freq-label--high">
          <span className="freq-label__text">{high}</span>
          <span className="freq-label__num">10</span>
        </div>
      </div>

      <div
        ref={railRef}
        className="freq-rail-wrap"
        role={mode === 'guess' ? 'slider' : 'img'}
        tabIndex={mode === 'guess' ? 0 : undefined}
        aria-label={
          mode === 'guess'
            ? 'Spectrum dial, from 1 to 10'
            : target !== undefined
              ? `Spectrum from ${low} (1) to ${high} (10). Target: ${target}.`
              : `Spectrum from ${low} (1) to ${high} (10).`
        }
        aria-valuemin={mode === 'guess' ? 1 : undefined}
        aria-valuemax={mode === 'guess' ? 10 : undefined}
        aria-valuenow={mode === 'guess' ? value : undefined}
        aria-valuetext={mode === 'guess' ? `${value} out of 10` : undefined}
        aria-orientation="horizontal"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
      >
        <div className="freq-rail" aria-hidden />
        <div className="freq-ticks" aria-hidden>
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i} className="freq-tick" style={{ left: `${pct(i + 1)}%` }}>
              <i />
              <em>{i + 1}</em>
            </span>
          ))}
        </div>

        {target !== undefined && (
          <div
            className={`freq-target ${mode === 'tune' ? 'is-hero' : ''}`}
            style={{ left: `${pct(target)}%`, '--tag-shift': `${tagShift}px` } as CSSProperties}
            aria-hidden
          >
            <span className="freq-target__tag">
              {mode === 'tune' ? 'Target' : ''} <strong>{target}</strong>
            </span>
            <span className="freq-target__stem" />
          </div>
        )}

        {showKnob && (
          <div
            className={`freq-knob ${overlap ? 'is-overlap' : ''}`}
            style={{ left: `${pct(knobValue)}%` }}
            aria-hidden
          >
            <span className="freq-knob__grip" />
            <strong>{knobValue}</strong>
          </div>
        )}
      </div>

      {mode === 'guess' && (
        <p className="freq-helper">
          <span>Drag the dial or tap a number</span>
          <span className="freq-helper__keys">← → to fine-tune</span>
        </p>
      )}
    </div>
  );
}

export function Frequency({ players, onFinish, onQuit }: GameComponentProps) {
  const [clues] = useState<Clue[]>(() =>
    sample(SPECTRUMS, TOTAL_CLUES).map((s) => ({ ...s, target: rollTarget() })),
  );
  const [firstTuner] = useState<PlayerIndex>(() => pick([0, 1] as PlayerIndex[]));
  const [clueIndex, setClueIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('handoff');
  const [guess, setGuess] = useState(5);
  const [result, setResult] = useState<RevealResult | null>(null);
  const [score, setScore] = useState<Score>({ p1: 0, p2: 0 });
  const [confetti, setConfetti] = useState(0);
  const guessRef = useRef(5);
  const lockedRef = useRef(false);
  guessRef.current = guess;

  const clue = clues[clueIndex];
  const tuner: PlayerIndex = clueIndex % 2 === 0 ? firstTuner : otherPlayer(firstTuner);
  const guesser = otherPlayer(tuner);
  const nameOf = (i: PlayerIndex) => players[i].name;

  const openTune = () => {
    setPhase('tune');
    vibrate(8);
    sfx('sparkle');
  };

  const handToGuesser = () => {
    setGuess(5);
    guessRef.current = 5;
    lockedRef.current = false;
    setPhase('guess');
    vibrate(8);
    sfx('pop');
  };

  function lockGuess() {
    if (phase !== 'guess' || lockedRef.current) return;
    lockedRef.current = true;
    const finalGuess = guessRef.current;
    const distance = Math.abs(finalGuess - clue.target);
    const tunerPoints = tunerPointsFor(distance);
    const guesserPoints = guesserPointsFor(distance);
    sfx(tunerPoints === 3 ? 'win' : tunerPoints > 0 ? 'correct' : 'wrong');
    setScore((s) => {
      let next = tunerPoints > 0 ? addToScore(s, tuner, tunerPoints) : s;
      if (guesserPoints > 0) next = addToScore(next, guesser, guesserPoints);
      return next;
    });
    setResult({ guess: finalGuess, distance, tunerPoints, guesserPoints });
    setPhase('reveal');
    if (tunerPoints >= 2) {
      setConfetti((c) => c + 1);
      vibrate(26);
    } else {
      vibrate(12);
    }
  }

  const { remaining: guessLeft, progress: guessProgress } = useCountdown(
    GUESS_SECONDS,
    phase === 'guess',
    lockGuess,
    `freq-${clueIndex}`,
  );

  const advance = () => {
    if (clueIndex >= TOTAL_CLUES - 1) {
      onFinish(score);
      return;
    }
    setClueIndex((i) => i + 1);
    setResult(null);
    setPhase('handoff');
  };

  const meta = `Clue ${clueIndex + 1} of ${TOTAL_CLUES}`;

  const resultCopy = (() => {
    if (!result) return null;
    if (result.distance === 0)
      return { kicker: 'Bullseye!', title: 'Dead centre.', blurb: 'You read that clue like a mind reader.' };
    if (result.distance === 1)
      return { kicker: 'So close!', title: 'One off.', blurb: 'A whisker away from a perfect landing.' };
    if (result.distance === 2)
      return { kicker: 'Not bad!', title: 'Two away.', blurb: 'In the right postcode. Just.' };
    return {
      kicker: 'Way off!',
      title: `${result.distance} away.`,
      blurb: 'The clue and the guess were on different planets. It happens.',
    };
  })();

  return (
    <GameFrame game={GAME} meta={meta} players={players} p1={score.p1} p2={score.p2} onQuit={onQuit}>
      {phase === 'handoff' && (
        <div className="stage-stack stage-center">
          <div className={`handoff handoff--${tuner}`}>
            <div className="handoff__eyebrow eyebrow">
              <IconEye size={15} /> Clue {clueIndex + 1} of {TOTAL_CLUES} · Tuner’s eyes only
            </div>
            <div className={`handoff__avatar player--${tuner}`}>
              <PlayerAvatar player={players[tuner]} index={tuner} size={72} mood="happy" />
            </div>
            <h2 className="handoff__title">
              Pass the phone to <span className={`player-text--${tuner}`}>{nameOf(tuner)}</span>.
            </h2>
            <p className="handoff__body">
              <strong>{nameOf(tuner)}</strong> gets a secret target on a 1-to-10 spectrum. Give <strong>{nameOf(guesser)}</strong> one
              brilliant clue that lands right on it. {nameOf(guesser)}, you’ll do the dialling.
            </p>
            <Button variant="accent" size="lg" onClick={openTune} icon={<IconEye size={19} />}>
              I’m {nameOf(tuner)} — show my target
            </Button>
          </div>
        </div>
      )}

      {phase === 'tune' && (
        <div className="stage-stack stage-center freq-screen">
          <div className="freq-head">
            <div>
              <span className="eyebrow">
                <IconEye size={14} /> Secret target · only {nameOf(tuner)} can see
              </span>
              <h2 className="stage-title">Aim {nameOf(guesser)} right here.</h2>
            </div>
          </div>

          <FrequencyTrack low={clue.low} high={clue.high} target={clue.target} mode="tune" />

          <div className="freq-brief">
            <p>
              Say <strong>one clue</strong> that points to <strong>{clue.target}</strong> on this spectrum. A person, a food, a
              vibe, a tiny memory — anything except a number on the scale.
            </p>
            <p className="freq-brief__hint">
              Tuner banks 3/2/1 for a bullseye, one away or two away. Guesser earns 4/3/2 for the same distances. No
              numbers from the scale — make it unmistakable.
            </p>
          </div>

          <Button variant="accent" size="lg" onClick={handToGuesser} iconRight={<IconArrowRight size={20} />}>
            Got it — pass to {nameOf(guesser)}
          </Button>
        </div>
      )}

      {phase === 'guess' && (
        <div className="stage-stack stage-center freq-screen">
          <div className="freq-guess-head">
            <div className={`freq-guesser freq-guesser--${guesser}`}>
              <PlayerAvatar player={players[guesser]} index={guesser} size={44} />
              <div>
                <span className="eyebrow">Your read, {nameOf(guesser)}</span>
                <h2 className="stage-title stage-title--sm">Where does {nameOf(tuner)}’s clue land?</h2>
              </div>
            </div>
            <TimerRing remaining={guessLeft} total={GUESS_SECONDS} size={72} stroke={7} />
          </div>

          <FrequencyTrack
            low={clue.low}
            high={clue.high}
            value={guess}
            mode="guess"
            onChange={(v) => setGuess(v)}
          />

          <p className="stage-body stage-body--center">
            Hear {nameOf(tuner)}’s clue, then slide the dial. Tuner banks 3/2/1 for landing zero/one/two away.
            {nameOf(guesser)} earns <strong>4/3/2</strong> for the same distances — so both of you want this dial dead on.
          </p>

          <Button variant="accent" size="lg" full onClick={lockGuess} iconRight={<IconArrowRight size={20} />}>
            Lock in {guess} — reveal how close
          </Button>
          <p className="stage-footnote">
            {GUESS_SECONDS} seconds or the dial locks wherever it sits. No numbers from the scale as clues.
          </p>
          <div className="timer-progress" style={{ transform: `scaleX(${guessProgress})` }} aria-hidden />
          <div className="sr-only" aria-live="polite">
            {Math.ceil(guessLeft)} seconds left
          </div>
        </div>
      )}

      {phase === 'reveal' && result && resultCopy && (
        <div className="stage-stack stage-center freq-screen freq-reveal">
          <Confetti fire={confetti} />
          <div className="freq-reveal__kicker">
            <span className={`round-result__pill freq-reveal__pill ${result.tunerPoints === 0 ? 'is-miss' : ''}`}>
              <IconSparkle size={14} /> {resultCopy.kicker}
            </span>
            <h2 className="round-result__title">{resultCopy.title}</h2>
            <p className="stage-body stage-body--center">{resultCopy.blurb}</p>
          </div>

          <FrequencyTrack
            low={clue.low}
            high={clue.high}
            value={result.guess}
            target={clue.target}
            mode="reveal"
          />

          <div className={`freq-verdict ${result.tunerPoints === 0 ? 'is-zero' : ''}`}>
            <div className="freq-awards">
              <div className={`freq-award player--${tuner}`}>
                <PlayerAvatar player={players[tuner]} index={tuner} size={38} />
                <div>
                  <span className="eyebrow">Tuner award</span>
                  <strong>{nameOf(tuner)}</strong>
                </div>
                <b className={result.tunerPoints > 0 ? 'is-positive' : ''}>+{result.tunerPoints}</b>
              </div>
              <div className={`freq-award player--${guesser}`}>
                <PlayerAvatar player={players[guesser]} index={guesser} size={38} />
                <div>
                  <span className="eyebrow">Read bonus</span>
                  <strong>{nameOf(guesser)}</strong>
                </div>
                <b className={result.guesserPoints > 0 ? 'is-positive' : ''}>+{result.guesserPoints}</b>
              </div>
            </div>
            <div className="freq-verdict__numbers">
              <div>
                <span>Target</span>
                <strong>{clue.target}</strong>
              </div>
              <div>
                <span>{nameOf(guesser)} guessed</span>
                <strong>{result.guess}</strong>
              </div>
              <div>
                <span>Distance</span>
                <strong>{result.distance}</strong>
              </div>
            </div>
          </div>

          <div className="round-scoreboard">
            {([0, 1] as PlayerIndex[]).map((i) => (
              <div key={i} className={`round-score-chip player--${i}`}>
                <span>{nameOf(i)}</span>
                <strong key={i === 0 ? score.p1 : score.p2}>{i === 0 ? score.p1 : score.p2}</strong>
              </div>
            ))}
          </div>

          <Button variant="accent" size="lg" onClick={advance} iconRight={<IconArrowRight size={20} />}>
            {clueIndex >= TOTAL_CLUES - 1 ? 'See final score' : `Next clue ${clueIndex + 2} of ${TOTAL_CLUES}`}
          </Button>
          <p className="stage-footnote">
            Tuner 3/2/1 · Guesser 4/3/2 for 0/1/2 away · both blank if it’s three or more away
          </p>
        </div>
      )}
    </GameFrame>
  );
}
