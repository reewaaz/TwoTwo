import { useState } from 'react';
import { GAME_BY_ID } from '../data/games';
import { MISSING_LINK_PAIRS, type LinkPair } from '../data/missingLink';
import { addToScore, otherPlayer, type GameComponentProps, type PlayerIndex, type Score } from '../lib/types';
import { pick, sample, vibrate } from '../lib/random';
import { sfx } from '../lib/audio';
import { useCountdown } from '../lib/useCountdown';
import { Button } from '../components/Button';
import { Confetti } from '../components/Confetti';
import { GameFrame, PlayerAvatar } from '../components/GameFrame';
import { IconArrowRight, IconCheck } from '../components/Icons';
import { TimerRing } from '../components/TimerRing';

const GAME = GAME_BY_ID['missing-link'];
const ROUNDS = 3;
const TURN_SECONDS = 15;
type Phase = 'intro' | 'play' | 'roundEnd';
type EndReason = 'target' | 'conceded' | 'timeout';

function wordSize(word: string): string {
  const len = word.length;
  if (len >= 13) return 'clamp(11px, 3.1vw, 25px)';
  if (len >= 11) return 'clamp(12px, 3.6vw, 30px)';
  if (len >= 9) return 'clamp(14px, 4.2vw, 34px)';
  if (len >= 7) return 'clamp(17px, 5vw, 38px)';
  return 'clamp(21px, 5.8vw, 40px)';
}

export function MissingLink({ players, onFinish, onQuit }: GameComponentProps) {
  const [pairs] = useState<LinkPair[]>(() => sample(MISSING_LINK_PAIRS, ROUNDS));
  const [firstStarter] = useState<PlayerIndex>(() => pick([0, 1] as PlayerIndex[]));
  const [round, setRound] = useState<number>(0);
  const [phase, setPhase] = useState<Phase>('intro');
  const [turn, setTurn] = useState<PlayerIndex>(0);
  const [turnKey, setTurnKey] = useState(0);
  const [score, setScore] = useState<Score>({ p1: 0, p2: 0 });
  const [winner, setWinner] = useState<PlayerIndex | null>(null);
  const [endReason, setEndReason] = useState<EndReason>('target');
  const [confetti, setConfetti] = useState(0);

  const pair = pairs[round];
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
    `ml-${round}-${turnKey}`,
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

  const meta = `Round ${round + 1} of ${ROUNDS}`;

  return (
    <GameFrame game={GAME} meta={meta} players={players} p1={score.p1} p2={score.p2} onQuit={onQuit}>
      {phase === 'intro' && (
        <div className="stage-stack stage-center ml-intro">
          <div className="ml-route">
            <div className="word-tile word-tile--start">
              <span className="word-tile__label">Start word</span>
              <strong className="word-tile__word" style={{ fontSize: wordSize(pair.start) }}>
                {pair.start}
              </strong>
            </div>
            <div className="ml-route__trail" aria-hidden>
              <span />
              <span />
              <span />
              <span />
              <span />
              <IconArrowRight size={22} />
            </div>
            <div className="word-tile word-tile--target">
              <span className="word-tile__label">Land on</span>
              <strong className="word-tile__word" style={{ fontSize: wordSize(pair.target) }}>
                {pair.target}
              </strong>
            </div>
          </div>

          <div className="turn-callout turn-callout--round">
            <span className="eyebrow">
              Round {round + 1} · 1 point
            </span>
            <h2 className="stage-title">
              <span className={`player-text--${starter}`}>{nameOf(starter)}</span> starts the chain.
            </h2>
            <p className="stage-body">
              Say a word linked to <strong>{pair.start}</strong>. Every next word links to the one before it. First to
              say <strong>{pair.target}</strong> wins the round.
            </p>
          </div>

          <Button variant="accent" size="lg" onClick={startRound} iconRight={<IconArrowRight size={20} />}>
            Start round {round + 1}
          </Button>
          <p className="stage-footnote">15 seconds a turn · links are associations, not spellings</p>
        </div>
      )}

      {phase === 'play' && (
        <div className="stage-stack stage-center ml-play">
          <div className="ml-scoreline">
            <div className="ml-mini ml-mini--start">
              <span>From</span>
              <strong style={{ fontSize: wordSize(pair.start) }}>{pair.start}</strong>
            </div>
            <div className="ml-mini__dots" aria-hidden>
              <i />
              <i />
              <i />
              <i />
              <IconArrowRight size={18} />
            </div>
            <div className="ml-mini ml-mini--target">
              <span>Land on</span>
              <strong style={{ fontSize: wordSize(pair.target) }}>{pair.target}</strong>
            </div>
          </div>

          <div className={`turn-panel turn-panel--${turn}`}>
            <div className="turn-panel__who">
              <PlayerAvatar player={players[turn]} index={turn} size={52} />
              <div>
                <span className="eyebrow">Now speaking</span>
                <h2 className="turn-panel__name">{nameOf(turn)}’s turn</h2>
              </div>
            </div>
            <TimerRing remaining={remaining} total={TURN_SECONDS} size={96} />
          </div>

          <p className="stage-body stage-body--center">
            Say one word linked to the last word spoken. Then pass the turn.
          </p>

          <div className="action-stack">
            <Button variant="accent" size="lg" full onClick={nextTurn} iconRight={<IconArrowRight size={20} />}>
              Next word
            </Button>
            <div className="split-actions">
              <Button variant="secondary" onClick={() => finishRound(otherPlayer(turn), 'conceded')}>
                Stuck — I concede
              </Button>
              <Button
                variant="primary"
                onClick={() => finishRound(turn, 'target')}
                icon={<IconCheck size={17} />}
              >
                Reached it!
              </Button>
            </div>
          </div>
          <p className="stage-footnote">Just said the target? Tap “Reached it!” before passing the phone.</p>
          <div className="sr-only" aria-live="polite">
            {Math.ceil(remaining)} seconds left
          </div>
          <div className="timer-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden />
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
                <span className={`player-text--${winner}`}>{nameOf(winner)}</span> bridges the gap!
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
                <strong>{pair.target}</strong> reached. The chain is complete.
              </>
            )}
            {endReason === 'timeout' && <>{nameOf(otherPlayer(winner))} ran out of clock.</>}
            {endReason === 'conceded' && <>{nameOf(otherPlayer(winner))} got stuck — it happens to the best.</>}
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
