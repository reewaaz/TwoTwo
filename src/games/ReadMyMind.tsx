import { useState } from 'react';
import { GAME_BY_ID } from '../data/games';
import { MIND_CATEGORIES } from '../data/readMyMind';
import { addToScore, otherPlayer, type GameComponentProps, type PlayerIndex, type Score } from '../lib/types';
import { pick, shuffle, vibrate } from '../lib/random';
import { sfx } from '../lib/audio';
import { useCountdown } from '../lib/useCountdown';
import { Button } from '../components/Button';
import { Confetti } from '../components/Confetti';
import { GameFrame, PlayerAvatar } from '../components/GameFrame';
import {
  IconArrowRight,
  IconCheck,
  IconEye,
  IconReset,
  IconSparkle,
  IconX,
} from '../components/Icons';
import { TimerRing } from '../components/TimerRing';

const GAME = GAME_BY_ID['read-my-mind'];
const ROUNDS = 4;
const MAX_QUESTIONS = 10;
const QUESTION_SECONDS = 90;
const POINTS = 2;

interface Secret {
  id: string;
  label: string;
  categoryId: string;
  categoryLabel: string;
}

const SECRET_DECK: Secret[] = shuffle(
  MIND_CATEGORIES.flatMap((c) =>
    c.secrets.map((s) => ({ ...s, categoryId: c.id, categoryLabel: c.label })),
  ),
);

type Phase = 'cover' | 'peek' | 'handoff' | 'questions' | 'reveal';
type EndReason = 'guessed' | 'stumped';

interface ResultInfo {
  winner: PlayerIndex;
  reason: EndReason;
  questions: number;
  secondsLeft: number;
}

export function ReadMyMind({ players, onFinish, onQuit }: GameComponentProps) {
  const [firstKeeper] = useState<PlayerIndex>(() => pick([0, 1] as PlayerIndex[]));
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>('cover');
  const [secretIndex, setSecretIndex] = useState(0);
  const [swapped, setSwapped] = useState(false);
  const [questions, setQuestions] = useState(0);
  const [timeUp, setTimeUp] = useState(false);
  const [score, setScore] = useState<Score>({ p1: 0, p2: 0 });
  const [resultInfo, setResultInfo] = useState<ResultInfo | null>(null);
  const [confetti, setConfetti] = useState(0);

  const keeper: PlayerIndex = round % 2 === 0 ? firstKeeper : otherPlayer(firstKeeper);
  const reader = otherPlayer(keeper);
  const nameOf = (i: PlayerIndex) => players[i].name;
  const secret = SECRET_DECK[secretIndex % SECRET_DECK.length];

  const { remaining, progress } = useCountdown(
    QUESTION_SECONDS,
    phase === 'questions',
    () => {
      setTimeUp(true);
      sfx('timeup');
    },
    `mind-${round}`,
  );

  const exhausted = questions >= MAX_QUESTIONS || timeUp;

  const openPeek = () => {
    setPhase('peek');
    vibrate(8);
    sfx('sparkle');
  };

  const swapSecret = () => {
    if (swapped) return;
    setSecretIndex((i) => i + 1);
    setSwapped(true);
    vibrate(8);
    sfx('swoosh');
  };

  const confirmSecret = () => {
    setPhase('handoff');
    vibrate(8);
  };

  const beginQuestions = () => {
    setQuestions(0);
    setTimeUp(false);
    setResultInfo(null);
    setPhase('questions');
    vibrate(8);
    sfx('riser');
  };

  const addQuestion = () => {
    if (phase !== 'questions' || exhausted) return;
    sfx('dial', { pitch: 0.82 + questions * 0.055 });
    setQuestions((q) => Math.min(MAX_QUESTIONS, q + 1));
    vibrate(8);
  };

  const finishRound = (winner: PlayerIndex, reason: EndReason) => {
    if (phase !== 'questions') return;
    const info: ResultInfo = {
      winner,
      reason,
      questions,
      secondsLeft: Math.max(0, Math.ceil(remaining)),
    };
    setScore((s) => addToScore(s, winner, POINTS));
    setResultInfo(info);
    setConfetti((c) => c + 1);
    setPhase('reveal');
    vibrate(24);
    sfx(reason === 'guessed' ? 'win' : 'boing');
  };

  const advance = () => {
    if (round >= ROUNDS - 1) {
      onFinish(score);
      return;
    }
    setRound((r) => r + 1);
    setSecretIndex((i) => i + 1);
    setSwapped(false);
    setQuestions(0);
    setTimeUp(false);
    setResultInfo(null);
    setPhase('cover');
  };

  const meta = `Round ${round + 1} of ${ROUNDS}`;
  const winner = resultInfo?.winner ?? null;

  return (
    <GameFrame game={GAME} meta={meta} players={players} p1={score.p1} p2={score.p2} onQuit={onQuit}>
      {phase === 'cover' && (
        <div className="stage-stack stage-center">
          <div className={`handoff handoff--${keeper}`}>
            <div className="handoff__eyebrow eyebrow">
              <IconEye size={15} /> Round {round + 1} of {ROUNDS} · Secret keeper
            </div>
            <div className={`handoff__avatar player--${keeper}`}>
              <PlayerAvatar player={players[keeper]} index={keeper} size={72} mood="happy" />
            </div>
            <h2 className="handoff__title">
              Pass the phone to <span className={`player-text--${keeper}`}>{nameOf(keeper)}</span>.
            </h2>
            <p className="handoff__body">
              <strong>{nameOf(keeper)}</strong> gets a secret word and announces only its category. <strong>{nameOf(reader)}</strong>{' '}
              gets {MAX_QUESTIONS} yes-or-no questions and {QUESTION_SECONDS} seconds to crack it. {nameOf(reader)}, eyes off the screen.
            </p>
            <Button variant="accent" size="lg" onClick={openPeek} icon={<IconEye size={19} />}>
              I’m {nameOf(keeper)} — show my secret
            </Button>
          </div>
        </div>
      )}

      {phase === 'peek' && (
        <div className="stage-stack stage-center mind-peek">
          <div className={`secret-card secret-card--${keeper}`} key={secret.id}>
            <div className="secret-card__top">
              <span className="eyebrow">
                <IconEye size={14} /> Only {nameOf(keeper)} should see this
              </span>
              <span className="secret-card__count">
                Round {round + 1} of {ROUNDS}
              </span>
            </div>
            <div className="secret-card__category">
              <span className="secret-card__cat-label">Announce this category out loud</span>
              <strong>{secret.categoryLabel}</strong>
            </div>
            <div className="secret-card__word-wrap">
              <span className="secret-card__word-label">Your secret</span>
              <div className={`secret-card__word ${secret.label.length > 13 ? 'is-long' : ''}`}>{secret.label}</div>
            </div>
            <p className="secret-card__note">
              Keep the word to yourself. Answer every question honestly — yes or no. If you don’t fancy this one, you may
              swap it once.
            </p>
          </div>

          <div className="mind-peek__actions">
            <Button variant="secondary" onClick={swapSecret} disabled={swapped} icon={<IconReset size={17} />}>
              {swapped ? 'Swap used' : 'Swap secret (once)'}
            </Button>
            <Button variant="accent" size="lg" onClick={confirmSecret} iconRight={<IconArrowRight size={20} />}>
              Got it — I’ve memorised it
            </Button>
          </div>
        </div>
      )}

      {phase === 'handoff' && (
        <div className="stage-stack stage-center">
          <div className={`handoff handoff--${reader}`}>
            <div className="handoff__eyebrow eyebrow">
              <IconSparkle size={15} /> Category announced: <strong>{secret.categoryLabel}</strong>
            </div>
            <div className={`handoff__avatar player--${reader}`}>
              <PlayerAvatar player={players[reader]} index={reader} size={72} mood="happy" />
            </div>
            <h2 className="handoff__title">
              Your turn to read minds, <span className={`player-text--${reader}`}>{nameOf(reader)}</span>.
            </h2>
            <p className="handoff__body">
              {nameOf(keeper)} has announced the category and is holding the secret. Ask yes-or-no questions,
              tap <strong>+1 question</strong> after each answer, and make your final guess when you’re ready — or when
              the questions and clock run out.
            </p>
            <Button variant="accent" size="lg" onClick={beginQuestions} iconRight={<IconArrowRight size={20} />}>
              Start asking — {MAX_QUESTIONS} questions, {QUESTION_SECONDS}s
            </Button>
          </div>
        </div>
      )}

      {phase === 'questions' && (
        <div className="stage-stack stage-center mind-play">
          <div className="mind-status">
            <div className="mind-cat">
              <span className="eyebrow">Category</span>
              <strong>{secret.categoryLabel}</strong>
            </div>
            <div className={`mind-reader player--${reader}`}>
              <PlayerAvatar player={players[reader]} index={reader} size={36} />
              <div>
                <span className="eyebrow">Reader</span>
                <strong>{nameOf(reader)}</strong>
              </div>
            </div>
            <TimerRing remaining={remaining} total={QUESTION_SECONDS} size={78} stroke={7} />
          </div>

          <div className="mind-counter">
            <div className="mind-counter__big">
              <strong key={questions}>{questions}</strong>
              <span>/ {MAX_QUESTIONS}</span>
            </div>
            <div className="mind-counter__label">questions asked</div>
            <div className="mind-pips" aria-hidden>
              {Array.from({ length: MAX_QUESTIONS }, (_, i) => (
                <i key={i} className={`${i < questions ? 'is-on' : ''} ${i === questions && !exhausted ? 'is-next' : ''}`} />
              ))}
            </div>
          </div>

          <p className="stage-body stage-body--center">
            {nameOf(reader)} asks; {nameOf(keeper)} answers <strong>yes</strong> or <strong>no</strong>. Tap after every question — a guess
            counts as a question too.
          </p>

          {exhausted ? (
            <div className="mind-final" role="status">
              <IconSparkle size={18} />
              <div>
                <strong>Final guess time!</strong>
                <span>
                  {questions >= MAX_QUESTIONS
                    ? `All ${MAX_QUESTIONS} questions used. ${nameOf(reader)} gets one last guess.`
                    : `Time’s up. ${nameOf(reader)} gets one last guess.`}
                </span>
              </div>
            </div>
          ) : (
            <Button variant="accent" size="lg" full onClick={addQuestion}>
              +1 question
            </Button>
          )}

          <div className="mind-verdicts">
            <button type="button" className="mind-verdict mind-verdict--yes" onClick={() => finishRound(reader, 'guessed')}>
              <span className="mind-verdict__icon">
                <IconCheck size={22} />
              </span>
              <span className="mind-verdict__text">
                <strong>They’ve got it!</strong>
                <em>{nameOf(reader)} +{POINTS}</em>
              </span>
            </button>
            <button type="button" className="mind-verdict mind-verdict--no" onClick={() => finishRound(keeper, 'stumped')}>
              <span className="mind-verdict__icon">
                <IconX size={22} />
              </span>
              <span className="mind-verdict__text">
                <strong>Stumped!</strong>
                <em>{nameOf(keeper)} +{POINTS}</em>
              </span>
            </button>
          </div>
          <p className="stage-footnote">
            {questions >= MAX_QUESTIONS || timeUp
              ? `${nameOf(keeper)}: tap “They’ve got it!” if the final guess is right — otherwise “Stumped!”`
              : `${nameOf(keeper)}: tap the verdict as soon as the guess is made.`}
          </p>
          <div className="timer-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden />
          <div className="sr-only" aria-live="polite">
            {Math.ceil(remaining)} seconds left
          </div>
        </div>
      )}

      {phase === 'reveal' && resultInfo && winner !== null && (
        <div className="stage-stack stage-center round-result mind-reveal">
          <Confetti fire={confetti} />
          <span className="round-result__pill">
            Round {round + 1} · {resultInfo.reason === 'guessed' ? 'Mind read!' : 'Secret kept!'}
          </span>
          <div className={`winner-burst winner-burst--${winner}`}>
            <PlayerAvatar player={players[winner]} index={winner} size={78} mood="happy" />
          </div>
          <h2 className="round-result__title">
            {resultInfo.reason === 'guessed' ? (
              <>
                <span className={`player-text--${winner}`}>{nameOf(winner)}</span> read {nameOf(otherPlayer(winner))}’s mind!
              </>
            ) : (
              <>
                <span className={`player-text--${winner}`}>{nameOf(winner)}</span> keeps the secret!
              </>
            )}
          </h2>
          <p className="stage-body stage-body--center">
            {resultInfo.reason === 'guessed' ? (
              <>
                Cracked in <strong>{resultInfo.questions}</strong> {resultInfo.questions === 1 ? 'question' : 'questions'} with{' '}
                <strong>{resultInfo.secondsLeft}s</strong> to spare.
              </>
            ) : (
              <>
                {resultInfo.questions >= MAX_QUESTIONS
                  ? `All ${MAX_QUESTIONS} questions asked — and the final guess missed.`
                  : `The clock ran out after ${resultInfo.questions} ${resultInfo.questions === 1 ? 'question' : 'questions'} — and the final guess missed.`}
              </>
            )}
          </p>

          <div className="mind-reveal__card">
            <span className="secret-card__cat-label">The secret was</span>
            <div className={`secret-card__word ${secret.label.length > 13 ? 'is-long' : ''}`}>{secret.label}</div>
            <span className="mind-reveal__cat">{secret.categoryLabel}</span>
          </div>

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
