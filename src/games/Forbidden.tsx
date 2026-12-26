import { useState } from 'react';
import { GAME_BY_ID } from '../data/games';
import { FORBIDDEN_CARDS } from '../data/forbidden';
import { otherPlayer, type GameComponentProps, type PlayerIndex, type Score } from '../lib/types';
import { pick, shuffle, vibrate } from '../lib/random';
import { sfx } from '../lib/audio';
import { useCountdown } from '../lib/useCountdown';
import { Button } from '../components/Button';
import { GameFrame, PlayerAvatar } from '../components/GameFrame';
import { IconArrowRight, IconCheck, IconClock } from '../components/Icons';
import { TimerRing } from '../components/TimerRing';

const GAME = GAME_BY_ID.forbidden;
const TURNS = 4;
const TURN_SECONDS = 45;
const MAX_SKIPS = 3;

type Phase = 'ready' | 'play' | 'turnEnd';

export function Forbidden({ players, onFinish, onQuit }: GameComponentProps) {
  const [deck] = useState(() => shuffle(FORBIDDEN_CARDS));
  const [firstClue] = useState<PlayerIndex>(() => pick([0, 1] as PlayerIndex[]));
  const [turn, setTurn] = useState(0);
  const [phase, setPhase] = useState<Phase>('ready');
  const [cardIndex, setCardIndex] = useState(0);
  const [turnScore, setTurnScore] = useState(0);
  const [skips, setSkips] = useState(0);
  const [score, setScore] = useState<Score>({ p1: 0, p2: 0 });

  const clueGiver: PlayerIndex = turn % 2 === 0 ? firstClue : otherPlayer(firstClue);
  const guesser = otherPlayer(clueGiver);
  const nameOf = (i: PlayerIndex) => players[i].name;
  const card = deck[cardIndex % deck.length];

  const finishTurn = (timedOut = false) => {
    if (phase !== 'play') return;
    setPhase('turnEnd');
    vibrate(28);
    if (timedOut) sfx('timeup');
    else sfx('bell');
  };

  const { remaining, progress } = useCountdown(
    TURN_SECONDS,
    phase === 'play',
    () => finishTurn(true),
    `forbidden-${turn}`,
  );

  const startTurn = () => {
    setTurnScore(0);
    setSkips(0);
    setPhase('play');
    vibrate(10);
    sfx('riser');
  };

  const handleCorrect = () => {
    if (phase !== 'play') return;
    setScore((s) =>
      clueGiver === 0 ? { p1: s.p1 + 1, p2: s.p2 } : { p1: s.p1, p2: s.p2 + 1 },
    );
    setTurnScore((n) => n + 1);
    setCardIndex((i) => i + 1);
    vibrate(12);
    sfx('correct');
  };

  const handleSkip = () => {
    if (phase !== 'play' || skips >= MAX_SKIPS) return;
    setSkips((n) => n + 1);
    setCardIndex((i) => i + 1);
    vibrate(5);
    sfx('swoosh');
  };

  const advance = () => {
    if (turn >= TURNS - 1) {
      onFinish(score);
      return;
    }
    setTurn((t) => t + 1);
    setPhase('ready');
  };

  const nextGiver = otherPlayer(clueGiver);
  const readyTitle =
    turn === 0
      ? `${nameOf(clueGiver)}, you’re up first.`
      : `Pass the phone to ${nameOf(clueGiver)}.`;

  const turnEndLine =
    turnScore === 0
      ? 'A doughnut. Brutal. Shake it off and make the next one count.'
      : turnScore >= 6
        ? 'A masterclass in talking around things.'
        : turnScore >= 4
          ? 'Sharp clueing. The clock was the only thing that stopped you.'
          : 'Solid clueing. There are more points where those came from.';

  return (
    <GameFrame
      game={GAME}
      meta={`Turn ${turn + 1} of ${TURNS}`}
      players={players}
      p1={score.p1}
      p2={score.p2}
      onQuit={onQuit}
      stageClassName={phase === 'play' ? 'game-shell--wide-desk' : ''}
    >
      {phase === 'ready' && (
        <div className="stage-stack stage-center">
          <div className={`handoff handoff--${clueGiver}`}>
            <div className="handoff__eyebrow eyebrow">
              <IconClock size={15} /> Turn {turn + 1} of {TURNS} · {TURN_SECONDS} seconds
            </div>
            <div className={`handoff__avatar player--${clueGiver}`}>
              <PlayerAvatar player={players[clueGiver]} index={clueGiver} size={72} mood="happy" />
            </div>
            <h2 className="handoff__title">{readyTitle}</h2>
            <p className="handoff__body">
              <strong>{nameOf(clueGiver)}</strong> holds the phone so only you can see the cards. <strong>{nameOf(guesser)}</strong>,
              ears wide open — no peeking. Describe each word without saying it or any forbidden word. Only{' '}
              <strong>{MAX_SKIPS} skips</strong> per turn.
            </p>
            <Button variant="accent" size="lg" onClick={startTurn} icon={<IconClock size={19} />}>
              I’m {nameOf(clueGiver)} — start the clock
            </Button>
          </div>
        </div>
      )}

      {phase === 'play' && (
        <div className="stage-stack stage-center forbidden-play">
          <div className="fb-top">
            <div className={`fb-turn fb-turn--${clueGiver}`}>
              <PlayerAvatar player={players[clueGiver]} index={clueGiver} size={38} />
              <div>
                <span className="eyebrow">{nameOf(clueGiver)} is clueing</span>
                <span className="fb-turn__score">
                  +{turnScore} {turnScore === 1 ? 'point' : 'points'}
                </span>
              </div>
            </div>
            <TimerRing remaining={remaining} total={TURN_SECONDS} size={82} stroke={7} />
          </div>

          <div className="fb-card" key={card.id}>
            <div className="fb-card__top">
              <span className="eyebrow">Describe this word</span>
              <span className="fb-card__hint">without saying…</span>
            </div>
            <h2
              className={`fb-card__word ${
                card.word.length > 12 ? 'is-long' : card.word.length > 7 ? 'is-mid' : ''
              }`}
            >
              {card.word}
            </h2>
            <div className="fb-banned">
              <span className="fb-banned__label">Forbidden words</span>
              <div className="fb-banned__chips">
                {card.banned.map((b) => (
                  <span className="fb-banned__chip" key={b}>
                    {b}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="fb-actions">
            <Button
              variant="secondary"
              size="lg"
              onClick={handleSkip}
              disabled={skips >= MAX_SKIPS}
              iconRight={<IconArrowRight size={19} />}
            >
              {skips >= MAX_SKIPS ? 'No skips left' : `Skip · ${MAX_SKIPS - skips} left`}
            </Button>
            <Button variant="accent" size="lg" onClick={handleCorrect} icon={<IconCheck size={20} />}>
              Got it! +1
            </Button>
          </div>
          <p className="stage-footnote">
            No spelling · no “sounds like” · no hand signals · skipped {skips}/{MAX_SKIPS}
            <button type="button" className="fb-endturn" onClick={() => finishTurn(false)}>
              End turn early
            </button>
          </p>
          <div className="timer-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden />
        </div>
      )}

      {phase === 'turnEnd' && (
        <div className="stage-stack stage-center round-result">
          <span className="round-result__pill">Turn {turn + 1} wrapped</span>
          <div className={`fb-tally fb-tally--${clueGiver}`}>
            <span className="fb-tally__who">{nameOf(clueGiver)} scored</span>
            <span className="fb-tally__num" key={turnScore}>
              {turnScore}
            </span>
            <span className="fb-tally__unit">{turnScore === 1 ? 'point' : 'points'}</span>
          </div>
          <p className="stage-body stage-body--center">{turnEndLine}</p>

          <div className="round-scoreboard">
            {([0, 1] as PlayerIndex[]).map((i) => (
              <div key={i} className={`round-score-chip player--${i}`}>
                <span>{nameOf(i)}</span>
                <strong key={i === 0 ? score.p1 : score.p2}>{i === 0 ? score.p1 : score.p2}</strong>
              </div>
            ))}
          </div>

          <Button variant="accent" size="lg" onClick={advance} iconRight={<IconArrowRight size={20} />}>
            {turn >= TURNS - 1 ? 'See final score' : `Pass to ${nameOf(nextGiver)}`}
          </Button>
        </div>
      )}
    </GameFrame>
  );
}
