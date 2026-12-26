import { useState } from 'react';
import { GAME_BY_ID } from '../data/games';
import { GRAB_BOARDS, type GrabCategory } from '../data/letterGrab';
import { addToScore, otherPlayer, type GameComponentProps, type PlayerIndex, type Score } from '../lib/types';
import { pick, sample, shuffle, vibrate } from '../lib/random';
import { sfx } from '../lib/audio';
import { useCountdown } from '../lib/useCountdown';
import { Button } from '../components/Button';
import { Confetti } from '../components/Confetti';
import { GameFrame, PlayerAvatar } from '../components/GameFrame';
import { IconArrowRight, IconCheck } from '../components/Icons';
import { TimerRing } from '../components/TimerRing';

const GAME = GAME_BY_ID['letter-grab'];
const BOARDS = 3;
const TURN_SECONDS = 15;

interface Tile extends GrabCategory {
  id: string;
}

interface GrabRound {
  letter: string;
  tiles: Tile[];
}

type Phase = 'intro' | 'play' | 'roundEnd';

export function LetterGrab({ players, onFinish, onQuit }: GameComponentProps) {
  const [rounds] = useState<GrabRound[]>(() =>
    sample(GRAB_BOARDS, BOARDS).map((board) => ({
      letter: board.letter,
      tiles: shuffle(board.categories).map((c, i) => ({ ...c, id: `${board.id}-tile-${i}` })),
    })),
  );
  const [firstGrabber] = useState<PlayerIndex>(() => pick([0, 1] as PlayerIndex[]));
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>('intro');
  const [turn, setTurn] = useState<PlayerIndex>(0);
  const [turnKey, setTurnKey] = useState(0);
  const [claims, setClaims] = useState<Record<string, PlayerIndex>>({});
  const [consecutivePasses, setConsecutivePasses] = useState(0);
  const [score, setScore] = useState<Score>({ p1: 0, p2: 0 });
  const [confetti, setConfetti] = useState(0);

  const rd = rounds[round];
  const starter: PlayerIndex = round % 2 === 0 ? firstGrabber : otherPlayer(firstGrabber);
  const nameOf = (i: PlayerIndex) => players[i].name;

  const closeBoard = (allClaimed = false) => {
    setPhase('roundEnd');
    setConfetti((c) => c + 1);
    vibrate(22);
    sfx(allClaimed ? 'win' : 'bell');
  };

  const passTurn = (fromTimeout = false) => {
    if (phase !== 'play') return;
    if (fromTimeout) sfx('timeup');
    else sfx('pass');
    if (consecutivePasses + 1 >= 2) {
      closeBoard();
      return;
    }
    setConsecutivePasses(1);
    setTurn((t) => otherPlayer(t));
    setTurnKey((k) => k + 1);
    vibrate(6);
  };

  const { remaining, progress } = useCountdown(
    TURN_SECONDS,
    phase === 'play',
    () => passTurn(true),
    `grab-${round}-${turnKey}`,
  );

  const startBoard = () => {
    setClaims({});
    setConsecutivePasses(0);
    setTurn(starter);
    setTurnKey((k) => k + 1);
    setPhase('play');
    vibrate(10);
    sfx('riser');
  };

  const claimTile = (tile: Tile) => {
    if (phase !== 'play' || claims[tile.id] !== undefined) return;
    const nextClaims = { ...claims, [tile.id]: turn };
    setClaims(nextClaims);
    setScore((s) => addToScore(s, turn, 1));
    setConsecutivePasses(0);
    vibrate(14);
    sfx('stamp');
    const remainingTiles = rd.tiles.filter((t) => nextClaims[t.id] === undefined).length;
    if (remainingTiles === 0) {
      closeBoard(true);
    } else {
      setTurn((t) => otherPlayer(t));
      setTurnKey((k) => k + 1);
    }
  };

  const advance = () => {
    if (round >= BOARDS - 1) {
      onFinish(score);
      return;
    }
    setRound((r) => r + 1);
    setClaims({});
    setConsecutivePasses(0);
    setPhase('intro');
  };

  const p1Grabs = rd.tiles.filter((t) => claims[t.id] === 0).length;
  const p2Grabs = rd.tiles.filter((t) => claims[t.id] === 1).length;
  const deadCount = rd.tiles.length - p1Grabs - p2Grabs;
  const meta = `Board ${round + 1} of ${BOARDS}`;

  return (
    <GameFrame game={GAME} meta={meta} players={players} p1={score.p1} p2={score.p2} onQuit={onQuit}>
      {phase === 'intro' && (
        <div className="stage-stack stage-center grab-intro">
          <div className="grab-intro__letter">
            <span className="eyebrow">This board’s letter</span>
            <strong>{rd.letter}</strong>
            <span className="grab-intro__count">6 categories</span>
          </div>

          <div className="turn-callout turn-callout--round">
            <span className="eyebrow">Board {round + 1} of {BOARDS}</span>
            <h2 className="stage-title">
              <span className={`player-text--${starter}`}>{nameOf(starter)}</span> grabs first.
            </h2>
            <p className="stage-body">
              Pick any tile, say something in that category starting with <strong>{rd.letter}</strong>, then tap the
              tile to stamp it in your colour. Every tile is worth 1 point.
            </p>
          </div>

          <Button variant="accent" size="lg" onClick={startBoard} iconRight={<IconArrowRight size={20} />}>
            Start board {round + 1}
          </Button>
          <p className="stage-footnote">15 seconds a turn · two passes in a row closes the board</p>
        </div>
      )}

      {phase === 'play' && (
        <div className="stage-stack stage-center grab-play">
          <div className="grab-top">
            <div className={`grab-letter grab-letter--${turn}`}>
              <span>Letter</span>
              <strong>{rd.letter}</strong>
            </div>
            <div className="grab-turn">
              <div className={`turn-panel turn-panel--${turn} turn-panel--compact`}>
                <div className="turn-panel__who">
                  <PlayerAvatar player={players[turn]} index={turn} size={32} />
                  <div>
                    <span className="eyebrow">Now grabbing</span>
                    <h2 className="turn-panel__name">{nameOf(turn)}’s turn</h2>
                  </div>
                </div>
              </div>
              <TimerRing remaining={remaining} total={TURN_SECONDS} size={70} stroke={7} />
            </div>
          </div>

          <div className="grab-board" role="group" aria-label={`Letter ${rd.letter} categories`}>
            {rd.tiles.map((tile, i) => {
              const owner = claims[tile.id];
              const claimed = owner !== undefined;
              const ownerName = claimed ? nameOf(owner) : '';
              return (
                <button
                  key={tile.id}
                  type="button"
                  className={`grab-tile ${claimed ? `is-claimed player--${owner}` : ''}`}
                  onClick={() => claimTile(tile)}
                  disabled={claimed}
                  aria-label={
                    claimed
                      ? `${tile.label} — claimed by ${ownerName}`
                      : `${tile.label} — tap to claim for ${nameOf(turn)}`
                  }
                >
                  <span className="grab-tile__num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="grab-tile__label">{tile.label}</span>
                  {claimed ? (
                    <span className="grab-tile__stamp">
                      <span className="grab-tile__stamp-inner">
                        <IconCheck size={13} /> {ownerName}
                      </span>
                    </span>
                  ) : (
                    <span className="grab-tile__tap" aria-hidden>
                      Tap to claim
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="grab-actions">
            <button type="button" className="grab-pass" onClick={() => passTurn(false)}>
              Can’t answer — pass <IconArrowRight size={16} />
            </button>
            <p className={`grab-hint ${consecutivePasses === 1 ? 'is-warning' : ''}`}>
              {consecutivePasses === 1
                ? 'One more pass and the rest of the board is dead.'
                : 'Say your answer out loud first, then tap its tile.'}
            </p>
          </div>
          <div className="timer-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden />
          <div className="sr-only" aria-live="polite">
            {Math.ceil(remaining)} seconds left
          </div>
        </div>
      )}

      {phase === 'roundEnd' && (
        <div className="stage-stack stage-center grab-end">
          <Confetti fire={confetti} />
          <span className="round-result__pill">Board {round + 1} wrapped</span>
          <h2 className="round-result__title">
            {p1Grabs === p2Grabs ? (
              'A split board.'
            ) : (
              <>
                <span className={`player-text--${p1Grabs > p2Grabs ? 0 : 1}`}>{nameOf(p1Grabs > p2Grabs ? 0 : 1)}</span> takes the board.
              </>
            )}
          </h2>
          <p className="stage-body stage-body--center">
            Letter <strong>{rd.letter}</strong>: {nameOf(0)} grabbed {p1Grabs}, {nameOf(1)} grabbed {p2Grabs}.
            {deadCount > 0
              ? ` ${deadCount} ${deadCount === 1 ? 'tile was' : 'tiles were'} left on the table.`
              : ' Every tile claimed — no crumbs left.'}
          </p>

          <div className="grab-end-board">
            {rd.tiles.map((tile) => {
              const owner = claims[tile.id];
              return (
                <div
                  key={tile.id}
                  className={`grab-end-tile ${owner !== undefined ? `player--${owner}` : 'is-dead'}`}
                >
                  <span className="grab-end-tile__label">{tile.label}</span>
                  <span className="grab-end-tile__owner">
                    {owner !== undefined ? (
                      <>
                        <IconCheck size={12} /> {nameOf(owner)}
                      </>
                    ) : (
                      'Unclaimed'
                    )}
                  </span>
                </div>
              );
            })}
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
            {round >= BOARDS - 1 ? 'See final score' : `Next: board ${round + 2}`}
          </Button>
        </div>
      )}
    </GameFrame>
  );
}
