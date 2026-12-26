import { useState, type CSSProperties } from 'react';
import { GAME_BY_ID } from '../data/games';
import { BLUFF_WORDS, type BluffWord } from '../data/straightFace';
import { addToScore, otherPlayer, type GameComponentProps, type PlayerIndex, type Score } from '../lib/types';
import { pick, sample, vibrate } from '../lib/random';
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
const PITCH_SECONDS = 60;
const POINTS_PER_ROUND = 2;

type Mode = 'truth' | 'lie';
type Phase = 'cover' | 'secret' | 'handoff' | 'pitch' | 'reveal';

function wordSize(word: string): string {
  const n = word.replace(/-/g, '').length;
  if (n >= 13) return 'clamp(27px, 8.4vw, 46px)';
  if (n >= 10) return 'clamp(35px, 10.5vw, 56px)';
  return 'clamp(44px, 13vw, 68px)';
}

export function StraightFace({ players, onFinish, onQuit }: GameComponentProps) {
  const [words] = useState<BluffWord[]>(() => sample(BLUFF_WORDS, BASE_ROUNDS + 1));
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>('cover');
  const [suddenSpinner, setSuddenSpinner] = useState<PlayerIndex | null>(null);
  const [mode, setMode] = useState<Mode | null>(null);
  const [call, setCall] = useState<Mode | null>(null);
  const [score, setScore] = useState<Score>({ p1: 0, p2: 0 });
  const [timeUp, setTimeUp] = useState(false);
  const [confetti, setConfetti] = useState(0);

  const isSuddenDeath = round >= BASE_ROUNDS;
  const activeSpinner: PlayerIndex = isSuddenDeath
    ? (suddenSpinner ?? 0)
    : ((round % 2 === 0 ? 0 : 1) as PlayerIndex);
  const sleuth = otherPlayer(activeSpinner);
  const word = words[round];
  const nameOf = (i: PlayerIndex) => players[i].name;

  const { remaining, progress } = useCountdown(
    PITCH_SECONDS,
    phase === 'pitch',
    () => {
      setTimeUp(true);
      sfx('timeup');
    },
    `sf-${round}`,
  );

  const resetForRound = () => {
    setMode(null);
    setCall(null);
    setTimeUp(false);
  };

  const openWord = () => {
    resetForRound();
    setPhase('secret');
    vibrate(8);
    sfx('sparkle');
  };

  const chooseMode = (m: Mode) => {
    setMode(m);
    setPhase('handoff');
    vibrate(10);
    sfx('pop');
  };

  const startPitch = () => {
    setTimeUp(false);
    setPhase('pitch');
    vibrate(8);
    sfx('riser');
  };

  const judge = (verdict: Mode) => {
    if (!mode) return;
    const sleuthCorrect = verdict === mode;
    const winner = sleuthCorrect ? sleuth : activeSpinner;
    setScore((s) => addToScore(s, winner, POINTS_PER_ROUND));
    setCall(verdict);
    setPhase('reveal');
    setConfetti((c) => c + 1);
    vibrate(24);
    sfx(sleuthCorrect ? 'correct' : 'boing');
  };

  const advanceFromReveal = () => {
    if (isSuddenDeath) {
      onFinish(score);
      return;
    }
    if (round >= BASE_ROUNDS - 1) {
      if (score.p1 === score.p2) {
        setSuddenSpinner(pick([0, 1] as PlayerIndex[]));
        setRound(BASE_ROUNDS);
        resetForRound();
        setPhase('cover');
        sfx('twist');
        return;
      }
      onFinish(score);
      return;
    }
    setRound((r) => r + 1);
    resetForRound();
    setPhase('cover');
  };

  const meta = isSuddenDeath ? 'Sudden death' : `Round ${round + 1} of ${BASE_ROUNDS}`;
  const sleuthCorrect = call !== null && mode !== null && call === mode;
  const roundWinner: PlayerIndex | null = call === null ? null : sleuthCorrect ? sleuth : activeSpinner;

  const outcomeTitle = (() => {
    if (mode === null || call === null) return '';
    if (mode === 'truth' && call === 'truth') return 'The truth, and they bought it.';
    if (mode === 'truth' && call === 'lie') return 'The truth — and nobody believed a word.';
    if (mode === 'lie' && call === 'lie') return 'A beautiful lie, busted.';
    return 'A beautiful lie, swallowed whole.';
  })();

  const outcomeSub = (() => {
    if (mode === null || call === null) return '';
    if (sleuthCorrect) return `${nameOf(sleuth)} read that like a cheap cereal box.`;
    return `${nameOf(activeSpinner)} played ${nameOf(sleuth)} like a fiddle.`;
  })();

  return (
    <GameFrame game={GAME} meta={meta} players={players} p1={score.p1} p2={score.p2} onQuit={onQuit}>
      {phase === 'cover' && (
        <div className="stage-stack stage-center">
          <div className={`handoff handoff--${activeSpinner}`}>
            <div className="handoff__eyebrow eyebrow">
              {isSuddenDeath ? (
                <>
                  <IconSparkle size={15} /> Sudden death · tied at {score.p1}–{score.p2}
                </>
              ) : (
                <>
                  <IconEye size={15} /> Round {round + 1} of {BASE_ROUNDS}
                </>
              )}
            </div>
            <div className={`handoff__avatar player--${activeSpinner}`}>
              <PlayerAvatar player={players[activeSpinner]} index={activeSpinner} size={72} mood="happy" />
            </div>
            <h2 className="handoff__title">
              Pass the phone to <span className={`player-text--${activeSpinner}`}>{nameOf(activeSpinner)}</span>.
            </h2>
            <p className="handoff__body">
              {isSuddenDeath ? (
                <>
                  One word. One verdict. Winner takes the duel. The coin toss says <strong>{nameOf(activeSpinner)}</strong> spins
                  and <strong>{nameOf(sleuth)}</strong> sleuths. {nameOf(sleuth)}, look away.
                </>
              ) : (
                <>
                  <strong>{nameOf(activeSpinner)}</strong> is the Spinner; <strong>{nameOf(sleuth)}</strong> is the Sleuth.
                  Only the Spinner gets to see the word — {nameOf(sleuth)}, eyes off the screen.
                </>
              )}
            </p>
            <Button variant="accent" size="lg" onClick={openWord} icon={<IconEye size={19} />}>
              I’m {nameOf(activeSpinner)} — show my word
            </Button>
          </div>
        </div>
      )}

      {phase === 'secret' && (
        <div className="stage-stack stage-center sf-secret">
          <div className={`sf-word-card sf-word-card--${activeSpinner}`}>
            <div className="sf-word-card__top">
              <span className="eyebrow">
                <IconEye size={14} /> For {nameOf(activeSpinner)}’s eyes only
              </span>
              <span className="sf-word-card__count">
                Word {String(round + 1).padStart(2, '0')}
              </span>
            </div>
            <h2 className="sf-word" style={{ fontSize: wordSize(word.word) } as CSSProperties}>
              {word.word}
            </h2>
            <span className="sf-pos">{word.partOfSpeech}</span>
            <div className="sf-meaning">
              <span className="sf-meaning__label">Real meaning</span>
              <p>{word.definition}</p>
            </div>
          </div>

          <div className="sf-choice">
            <div className="turn-callout turn-callout--round">
              <span className="eyebrow">Your move, {nameOf(activeSpinner)}</span>
              <h2 className="stage-title">Truth… or a magnificent lie?</h2>
              <p className="stage-body">
                Either way, you have to sound like a dictionary. Your choice stays locked until the big reveal.
              </p>
            </div>
            <div className="sf-choice__buttons">
              <button type="button" className="sf-mode sf-mode--truth" onClick={() => chooseMode('truth')}>
                <span className="sf-mode__icon">
                  <IconCheck size={22} />
                </span>
                <span className="sf-mode__text">
                  <strong>Tell the truth</strong>
                  <em>Use the real meaning. Sell it like you invented it.</em>
                </span>
              </button>
              <button type="button" className="sf-mode sf-mode--lie" onClick={() => chooseMode('lie')}>
                <span className="sf-mode__icon">
                  <IconBolt size={22} />
                </span>
                <span className="sf-mode__text">
                  <strong>Spin a lie</strong>
                  <em>Make something up. Commit to it completely.</em>
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {phase === 'handoff' && (
        <div className="stage-stack stage-center">
          <div className={`handoff handoff--${sleuth}`}>
            <div className="handoff__eyebrow eyebrow">
              <IconCheck size={15} /> Locked in · {nameOf(activeSpinner)}’s plan is sealed
            </div>
            <div className={`handoff__avatar player--${sleuth}`}>
              <PlayerAvatar player={players[sleuth]} index={sleuth} size={72} mood="happy" />
            </div>
            <h2 className="handoff__title">
              Pass the phone to <span className={`player-text--${sleuth}`}>{nameOf(sleuth)}</span>.
            </h2>
            <p className="handoff__body">
              {nameOf(activeSpinner)} has seen the word and locked in the truth… or a lie. {nameOf(sleuth)}’s job is
              simple: hear the definition, ask up to two questions, and work out which one it is.
            </p>
            <Button variant="accent" size="lg" onClick={startPitch} icon={<IconEye size={19} />}>
              I’m {nameOf(sleuth)} — let’s hear it
            </Button>
          </div>
        </div>
      )}

      {phase === 'pitch' && (
        <div className="stage-stack stage-center sf-pitch">
          <div className={`turn-panel turn-panel--${sleuth} sf-pitch__judge`}>
            <div className="turn-panel__who">
              <PlayerAvatar player={players[sleuth]} index={sleuth} size={52} />
              <div>
                <span className="eyebrow">Your verdict, {nameOf(sleuth)}</span>
                <h2 className="turn-panel__name">True… or fiction?</h2>
              </div>
            </div>
            <TimerRing remaining={remaining} total={PITCH_SECONDS} size={96} />
          </div>

          <p className="stage-body stage-body--center">
            {nameOf(sleuth)}, hear the word and definition from {nameOf(activeSpinner)}. Ask up to <strong>two questions</strong>,
            then call it. Definition, questions and verdict all happen inside the minute.
          </p>

          {timeUp && (
            <div className="sf-timeup" role="status">
              <IconSparkle size={17} /> Time’s up — make your call.
            </div>
          )}

          <div className="sf-verdicts">
            <button type="button" className="verdict-btn verdict-btn--true" onClick={() => judge('truth')}>
              <span className="verdict-btn__icon">
                <IconCheck size={30} />
              </span>
              <strong>It’s true</strong>
              <em>That’s the real meaning</em>
            </button>
            <button type="button" className="verdict-btn verdict-btn--lie" onClick={() => judge('lie')}>
              <span className="verdict-btn__icon">
                <IconX size={30} />
              </span>
              <strong>Pure fiction</strong>
              <em>They made it up</em>
            </button>
          </div>
          <p className="stage-footnote">No calling the dictionary. Trust your gut — or the shifty eyebrows.</p>
          <div className="timer-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden />
        </div>
      )}

      {phase === 'reveal' && mode !== null && call !== null && roundWinner !== null && (
        <div className="stage-stack stage-center round-result sf-reveal">
          <Confetti fire={confetti} />
          <span className="round-result__pill">
            {isSuddenDeath ? 'Sudden death verdict' : `Round ${round + 1} verdict`}
          </span>

          <div className="sf-reveal__verdict">
            <span className={`sf-reveal__badge player--${roundWinner}`}>
              <IconSparkle size={22} />
            </span>
            <h2 className="round-result__title">
              <span className={`player-text--${roundWinner}`}>{nameOf(roundWinner)}</span> scores +{POINTS_PER_ROUND}!
            </h2>
            <p className="sf-reveal__outcome">{outcomeTitle}</p>
            <p className="stage-body stage-body--center">{outcomeSub}</p>
          </div>

          <div className="sf-truth-card">
            <div className="sf-truth-card__head">
              <span className="eyebrow">The real word</span>
              <span className="sf-pos sf-pos--dark">{word.partOfSpeech}</span>
            </div>
            <div className="sf-truth-card__word">{word.word}</div>
            <p className="sf-truth-card__def">{word.definition}</p>
            <div className="sf-truth-card__calls">
              <div className="sf-call">
                <span className="sf-call__who">{nameOf(activeSpinner)} chose</span>
                <strong>{mode === 'truth' ? 'The truth' : 'A lie'}</strong>
              </div>
              <div className="sf-call">
                <span className="sf-call__who">{nameOf(sleuth)} called</span>
                <strong>
                  {call === 'truth' ? 'True' : 'Fiction'}
                  <span className={`sf-call__mark ${sleuthCorrect ? 'is-yes' : 'is-no'}`}>
                    {sleuthCorrect ? <IconCheck size={14} /> : <IconX size={14} />}
                  </span>
                </strong>
              </div>
            </div>
          </div>

          <div className="round-scoreboard">
            {([0, 1] as PlayerIndex[]).map((i) => (
              <div
                key={i}
                className={`round-score-chip player--${i} ${roundWinner === i ? 'is-winner' : ''}`}
              >
                <span>{nameOf(i)}</span>
                <strong key={i === 0 ? score.p1 : score.p2}>{i === 0 ? score.p1 : score.p2}</strong>
              </div>
            ))}
          </div>

          <Button variant="accent" size="lg" onClick={advanceFromReveal} iconRight={<IconArrowRight size={20} />}>
            {isSuddenDeath
              ? 'See final score'
              : round >= BASE_ROUNDS - 1
                ? score.p1 === score.p2
                  ? 'Tied — sudden death!'
                  : 'See final score'
                : `Next: round ${round + 2}`}
          </Button>
          {isSuddenDeath && (
            <p className="stage-footnote">
              {call === mode ? 'The Sleuth wins the duel.' : 'The Spinner wins the duel.'} What a finish.
            </p>
          )}
        </div>
      )}
    </GameFrame>
  );
}
