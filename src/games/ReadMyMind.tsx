import { useRef, useState } from 'react';
import { GAME_BY_ID } from '../data/games';
import { MIND_CATEGORIES, type MindCategory, type MindSecret } from '../data/readMyMind';
import { addToScore, otherPlayer, type GameComponentProps, type PlayerIndex, type Score } from '../lib/types';
import { pick, sample, vibrate } from '../lib/random';
import { sfx } from '../lib/audio';
import { useCountdown } from '../lib/useCountdown';
import { Button } from '../components/Button';
import { Confetti } from '../components/Confetti';
import { GameFrame, PlayerAvatar } from '../components/GameFrame';
import {
  IconArrowRight,
  IconCheck,
  IconEye,
  IconSparkle,
  IconX,
} from '../components/Icons';
import { TimerRing } from '../components/TimerRing';

const GAME = GAME_BY_ID['read-my-mind'];
const BASE_ROUNDS = 4;
const MAX_QUESTIONS = 5;
const QUESTION_SECONDS = 60;
const POINTS = 2;

interface MindRound {
  category: MindCategory;
  secret: MindSecret;
}

type Phase = 'cover' | 'peek' | 'handoff' | 'play' | 'reveal';
type EndReason = 'correct' | 'wrong' | 'timeout';

interface AskedQuestion {
  q: number;
  yes: boolean;
}

interface ResultInfo {
  winner: PlayerIndex;
  reason: EndReason;
  guessLabel: string | null;
  askedCount: number;
  secondsLeft: number;
}

function buildRounds(): MindRound[] {
  const cats = sample(MIND_CATEGORIES, BASE_ROUNDS);
  const used = new Set<string>();
  const rounds: MindRound[] = cats.map((category) => {
    const secret = pick(category.secrets.filter((s) => !used.has(s.id)));
    used.add(secret.id);
    return { category, secret };
  });
  // Sudden-death reserve: any category, never a secret already revealed tonight.
  const cat = pick(MIND_CATEGORIES);
  const secret = pick(cat.secrets.filter((s) => !used.has(s.id)));
  rounds.push({ category: cat, secret });
  return rounds;
}

function survives(secret: MindSecret, asked: AskedQuestion[]): boolean {
  return asked.every((a) => secret.yes.includes(a.q) === a.yes);
}

export function ReadMyMind({ players, onFinish, onQuit }: GameComponentProps) {
  const [rounds] = useState<MindRound[]>(buildRounds);
  const [firstKeeper] = useState<PlayerIndex>(() => pick([0, 1] as PlayerIndex[]));
  const [suddenKeeper, setSuddenKeeper] = useState<PlayerIndex | null>(null);
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>('cover');
  const [asked, setAsked] = useState<AskedQuestion[]>([]);
  const [guessPick, setGuessPick] = useState<string | null>(null);
  const [resultInfo, setResultInfo] = useState<ResultInfo | null>(null);
  const [score, setScore] = useState<Score>({ p1: 0, p2: 0 });
  const [confetti, setConfetti] = useState(0);
  const resolvedRef = useRef(false);
  const guessRef = useRef<string | null>(null);
  const leftRef = useRef(QUESTION_SECONDS);
  guessRef.current = guessPick;

  const isSudden = round >= BASE_ROUNDS;
  const keeper: PlayerIndex = isSudden
    ? (suddenKeeper ?? 0)
    : round % 2 === 0
      ? firstKeeper
      : otherPlayer(firstKeeper);
  const reader = otherPlayer(keeper);
  const rd = rounds[round];
  const nameOf = (i: PlayerIndex) => players[i].name;
  const askedCount = asked.length;
  const outOfQuestions = askedCount >= MAX_QUESTIONS;
  const survivors = rd.category.secrets.filter((s) => survives(s, asked));
  const answerOf = new Map(asked.map((a) => [a.q, a.yes]));

  const finishRound = (pickId: string | null, timedOut = false) => {
    if (resolvedRef.current || phase !== 'play') return;
    resolvedRef.current = true;
    const correct = pickId !== null && pickId === rd.secret.id;
    const winner: PlayerIndex = correct ? reader : keeper;
    const picked = rd.category.secrets.find((s) => s.id === pickId) ?? null;
    const reason: EndReason = correct ? 'correct' : pickId === null || timedOut ? 'timeout' : 'wrong';
    const info: ResultInfo = {
      winner,
      reason,
      guessLabel: picked?.label ?? null,
      askedCount,
      secondsLeft: Math.max(0, Math.ceil(leftRef.current)),
    };
    setScore((s) => addToScore(s, winner, POINTS));
    setResultInfo(info);
    setPhase('reveal');
    setConfetti((c) => c + 1);
    vibrate(correct ? 26 : 12);
    sfx(correct ? 'win' : 'boing');
  };

  const { remaining, progress } = useCountdown(
    QUESTION_SECONDS,
    phase === 'play',
    () => finishRound(guessRef.current, guessRef.current === null),
    `rmm-${round}`,
  );
  leftRef.current = remaining;

  const openPeek = () => {
    setPhase('peek');
    vibrate(8);
    sfx('sparkle');
  };

  const confirmSecret = () => {
    setPhase('handoff');
    vibrate(8);
    sfx('pass');
  };

  const startPlay = () => {
    resolvedRef.current = false;
    setAsked([]);
    setGuessPick(null);
    setResultInfo(null);
    setPhase('play');
    vibrate(8);
    sfx('riser');
  };

  const askQuestion = (q: number) => {
    if (phase !== 'play' || resolvedRef.current || outOfQuestions) return;
    if (asked.some((a) => a.q === q)) return;
    const yes = rd.secret.yes.includes(q);
    const nextAsked = [...asked, { q, yes }];
    setAsked(nextAsked);
    const nextSurvivors = rd.category.secrets.filter((s) => survives(s, nextAsked));
    if (guessPick && !nextSurvivors.some((s) => s.id === guessPick)) setGuessPick(null);
    sfx('dial', { pitch: 0.8 + askedCount * 0.05 });
    vibrate(8);
  };

  const pickCandidate = (id: string) => {
    if (phase !== 'play' || resolvedRef.current) return;
    if (!survivors.some((s) => s.id === id)) return;
    setGuessPick(id);
    sfx('pop');
    vibrate(6);
  };

  const lockGuess = () => {
    if (phase !== 'play' || resolvedRef.current) return;
    finishRound(guessPick);
  };

  const resetRoundState = () => {
    resolvedRef.current = false;
    setAsked([]);
    setGuessPick(null);
    setResultInfo(null);
  };

  const nextRound = () => {
    resetRoundState();
    setRound((r) => r + 1);
    setPhase('cover');
  };

  const startSuddenDeath = () => {
    resetRoundState();
    setSuddenKeeper(pick([0, 1] as PlayerIndex[]));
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
  const nextLabel = isSudden
    ? 'See final score'
    : lastBaseRound
      ? score.p1 === score.p2
        ? 'Tied — sudden death!'
        : 'See final score'
      : `Next: round ${round + 2}`;

  const winner = resultInfo?.winner ?? null;

  return (
    <GameFrame game={GAME} meta={meta} players={players} p1={score.p1} p2={score.p2} onQuit={onQuit}>
      {phase === 'cover' && (
        <div className="stage-stack stage-center">
          <div className={`handoff handoff--${keeper}`}>
            <div className="handoff__eyebrow eyebrow">
              {isSudden ? (
                <>
                  <IconSparkle size={15} /> Sudden death · tied at {score.p1}–{score.p2}
                </>
              ) : (
                <>
                  <IconEye size={15} /> Round {round + 1} of {BASE_ROUNDS} · Secret keeper
                </>
              )}
            </div>
            <div className={`handoff__avatar player--${keeper}`}>
              <PlayerAvatar player={players[keeper]} index={keeper} size={72} mood="happy" />
            </div>
            <h2 className="handoff__title">
              Pass the phone to <span className={`player-text--${keeper}`}>{nameOf(keeper)}</span>.
            </h2>
            <p className="handoff__body">
              <strong>{nameOf(keeper)}</strong> gets a secret word and announces only its category.{' '}
              <strong>{nameOf(reader)}</strong> gets {MAX_QUESTIONS} question chips and {QUESTION_SECONDS} seconds to
              deduce it from ten suspects. {nameOf(reader)}, eyes off the screen.
            </p>
            <Button variant="accent" size="lg" onClick={openPeek} icon={<IconEye size={19} />}>
              I’m {nameOf(keeper)} — peek at my secret
            </Button>
          </div>
        </div>
      )}

      {phase === 'peek' && (
        <div className="stage-stack stage-center rmm-peek">
          <div className={`rmm-card rmm-card--${keeper}`} key={rd.secret.id}>
            <div className="rmm-card__top">
              <span className="eyebrow">
                <IconEye size={14} /> For {nameOf(keeper)}’s eyes only
              </span>
              <span className="rmm-card__count">{meta}</span>
            </div>
            <div className="rmm-card__category">
              <span>Announce this category out loud</span>
              <strong>{rd.category.label}</strong>
            </div>
            <div className="rmm-card__wordwrap">
              <span>Your secret</span>
              <div className={`rmm-card__word ${rd.secret.label.length > 14 ? 'is-long' : ''}`}>
                {rd.secret.label}
              </div>
            </div>
            <p className="rmm-card__note">
              Keep the word to yourself. You don’t have to answer anything — {nameOf(reader)} taps a question chip and
              the app answers for you. One of the ten suspects is yours; the other nine are decoys.
            </p>
          </div>

          <Button variant="accent" size="lg" onClick={confirmSecret} iconRight={<IconArrowRight size={20} />}>
            Got it — pass to {nameOf(reader)}
          </Button>
        </div>
      )}

      {phase === 'handoff' && (
        <div className="stage-stack stage-center">
          <div className={`handoff handoff--${reader}`}>
            <div className="handoff__eyebrow eyebrow">
              <IconSparkle size={15} /> Category: <strong>{rd.category.label}</strong> · 10 suspects
            </div>
            <div className={`handoff__avatar player--${reader}`}>
              <PlayerAvatar player={players[reader]} index={reader} size={72} mood="happy" />
            </div>
            <h2 className="handoff__title">
              Read {nameOf(keeper)}’s mind, <span className={`player-text--${reader}`}>{nameOf(reader)}</span>.
            </h2>
            <p className="handoff__body">
              Ten words are on the table and one is {nameOf(keeper)}’s secret. Tap up to <strong>{MAX_QUESTIONS}</strong>{' '}
              yes/no question chips — the app answers them and crosses out impossible suspects. Then lock one word as
              your final guess. You have <strong>{QUESTION_SECONDS} seconds</strong>.
            </p>
            <Button variant="accent" size="lg" onClick={startPlay} iconRight={<IconArrowRight size={20} />}>
              Start asking — {MAX_QUESTIONS} questions, {QUESTION_SECONDS}s
            </Button>
          </div>
        </div>
      )}

      {phase === 'play' && (
        <div className="stage-stack stage-center rmm-play">
          <div className="rmm-status">
            <div className="rmm-status__cat">
              <span className="eyebrow">Category</span>
              <strong>{rd.category.label}</strong>
            </div>
            <div className="rmm-status__count">
              <span className="eyebrow">Questions</span>
              <strong key={askedCount}>
                {askedCount}
                <small> / {MAX_QUESTIONS}</small>
              </strong>
            </div>
            <TimerRing remaining={remaining} total={QUESTION_SECONDS} size={72} stroke={7} />
          </div>

          <div className="rmm-questions-box">
            {asked.length === 0 ? (
              <div className="rmm-empty">
                <IconSparkle size={16} /> Ask up to {MAX_QUESTIONS} questions. Every answer rules suspects out.
              </div>
            ) : (
              <div className="rmm-log" aria-live="polite">
                {asked.map((a, i) => (
                  <div key={a.q} className={`rmm-log__row ${a.yes ? 'is-yes' : 'is-no'}`}>
                    <span className="rmm-log__num">{i + 1}</span>
                    <span className="rmm-log__q">{rd.category.questions[a.q]}</span>
                    <strong className="rmm-log__a">
                      {a.yes ? (
                        <>
                          <IconCheck size={13} /> Yes
                        </>
                      ) : (
                        <>
                          <IconX size={13} /> No
                        </>
                      )}
                    </strong>
                  </div>
                ))}
              </div>
            )}

            {!outOfQuestions && (
              <>
                <div className="rmm-qbank" role="group" aria-label="Available question chips">
                  {rd.category.questions.map((q, i) => {
                    if (answerOf.has(i)) return null;
                    return (
                      <button key={i} type="button" className="rmm-qchip" onClick={() => askQuestion(i)}>
                        <span>{q}</span>
                        <IconArrowRight size={13} />
                      </button>
                    );
                  })}
                </div>
                {rd.category.questions.length - askedCount > 5 && (
                  <span className="rmm-qbank__hint">
                    Scroll the list for {rd.category.questions.length - askedCount - 5} more question chips ↓
                  </span>
                )}
              </>
            )}
          </div>

          <div className="rmm-suspects-head">
            <span className="eyebrow">Suspects</span>
            <span>
              {survivors.length} still possible · tap one to accuse
            </span>
          </div>
          <div className="rmm-suspects" role="group" aria-label="Suspect words">
            {rd.category.secrets.map((s) => {
              const alive = survivors.some((x) => x.id === s.id);
              const chosen = guessPick === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  className={`rmm-suspect ${chosen ? 'is-chosen' : ''} ${!alive ? 'is-out' : ''}`}
                  disabled={!alive}
                  onClick={() => pickCandidate(s.id)}
                  aria-pressed={chosen}
                >
                  {alive ? <span className="rmm-suspect__dot" aria-hidden /> : <IconX size={13} aria-hidden />}
                  <span>{s.label}</span>
                  {chosen && <IconCheck size={14} />}
                </button>
              );
            })}
          </div>

          <Button
            variant="accent"
            size="lg"
            full
            onClick={lockGuess}
            disabled={guessPick === null}
            icon={<IconEye size={19} />}
          >
            {guessPick
              ? `Lock ${rd.category.secrets.find((s) => s.id === guessPick)?.label}`
              : outOfQuestions
                ? 'Questions spent — pick a suspect'
                : 'Pick a surviving suspect to lock'}
          </Button>
          <p className="stage-footnote">
            Right: {nameOf(reader)} +{POINTS}. Wrong or out of time: {nameOf(keeper)} +{POINTS}. You can guess any time.
          </p>
          <div className="timer-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden />
          <div className="sr-only" aria-live="polite">
            {Math.ceil(remaining)} seconds left
          </div>
        </div>
      )}

      {phase === 'reveal' && resultInfo && winner !== null && (
        <div className="stage-stack stage-center round-result rmm-reveal">
          <Confetti fire={confetti} />
          <span className="round-result__pill">
            {isSudden ? 'Sudden death verdict' : `Round ${round + 1}`} ·{' '}
            {resultInfo.reason === 'correct' ? 'Mind read!' : 'Secret kept!'}
          </span>
          <div className={`winner-burst winner-burst--${winner}`}>
            <PlayerAvatar player={players[winner]} index={winner} size={78} mood="happy" />
          </div>
          <h2 className="round-result__title">
            {resultInfo.reason === 'correct' ? (
              <>
                <span className={`player-text--${reader}`}>{nameOf(reader)}</span> read {nameOf(keeper)}’s mind!
              </>
            ) : (
              <>
                <span className={`player-text--${keeper}`}>{nameOf(keeper)}</span> keeps the secret!
              </>
            )}
          </h2>
          <p className="stage-body stage-body--center">
            {resultInfo.reason === 'correct' && (
              <>
                Nailed <strong>{rd.secret.label}</strong> in <strong>{resultInfo.askedCount}</strong>{' '}
                {resultInfo.askedCount === 1 ? 'question' : 'questions'} with{' '}
                <strong>{resultInfo.secondsLeft}s</strong> to spare. <strong>+{POINTS}</strong> to {nameOf(reader)}.
              </>
            )}
            {resultInfo.reason === 'wrong' && (
              <>
                Accused <strong>{resultInfo.guessLabel}</strong> — but the secret was{' '}
                <strong>{rd.secret.label}</strong>. <strong>+{POINTS}</strong> to {nameOf(keeper)}.
              </>
            )}
            {resultInfo.reason === 'timeout' && resultInfo.guessLabel && (
              <>
                Time ran out with <strong>{resultInfo.guessLabel}</strong> on the table. It wasn’t{' '}
                <strong>{rd.secret.label}</strong>. <strong>+{POINTS}</strong> to {nameOf(keeper)}.
              </>
            )}
            {resultInfo.reason === 'timeout' && !resultInfo.guessLabel && (
              <>
                The clock ran out before a final accusation. The secret was <strong>{rd.secret.label}</strong>.{' '}
                <strong>+{POINTS}</strong> to {nameOf(keeper)}.
              </>
            )}
          </p>

          <div className="rmm-reveal-card">
            <span className="eyebrow">{rd.category.label}</span>
            <strong>{rd.secret.label}</strong>
            <span>
              {resultInfo.askedCount} of {MAX_QUESTIONS} questions asked · {survivors.length}{' '}
              {survivors.length === 1 ? 'suspect' : 'suspects'} left when you locked
            </span>
          </div>

          <div className="round-scoreboard">
            {([0, 1] as PlayerIndex[]).map((i) => (
              <div key={i} className={`round-score-chip player--${i} ${winner === i ? 'is-winner' : ''}`}>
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
              {resultInfo.reason === 'correct' ? 'The Reader wins the duel.' : 'The Keeper wins the duel.'} What a
              finish.
            </p>
          )}
        </div>
      )}
    </GameFrame>
  );
}
