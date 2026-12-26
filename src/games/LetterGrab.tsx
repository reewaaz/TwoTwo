import { useRef, useState, type CSSProperties } from 'react';
import { GAME_BY_ID } from '../data/games';
import {
  GRAB_BOARDS,
  GRAB_DICE,
  GRAB_MAX_WORD,
  GRAB_MIN_WORD,
  GRAB_TURNS_PER_PLAYER,
  GRAB_TURNS_TOTAL,
  GRAB_TURN_SECONDS,
  pointsForWord,
  type GrabBoard,
} from '../data/letterGrab';
import { WORD_SET } from '../data/wordList';
import { addToScore, otherPlayer, type GameComponentProps, type PlayerIndex, type Score } from '../lib/types';
import { pick, shuffle, vibrate } from '../lib/random';
import { sfx } from '../lib/audio';
import { useCountdown } from '../lib/useCountdown';
import { Button } from '../components/Button';
import { Confetti } from '../components/Confetti';
import { GameFrame, PlayerAvatar } from '../components/GameFrame';
import { IconArrowRight, IconCheck } from '../components/Icons';
import { TimerRing } from '../components/TimerRing';

const GAME = GAME_BY_ID['letter-grab'];

type Phase = 'intro' | 'play' | 'boardEnd';

interface Claim {
  word: string;
  owner: PlayerIndex;
  points: number;
  path: number[];
}

function rollBoard(index: number): GrabBoard {
  const dice = shuffle(GRAB_DICE);
  const tiles = dice.map((die) => {
    const face = die[Math.floor(Math.random() * die.length)];
    return face === 'Q' ? 'QU' : face;
  });
  return { id: `board-${index}`, tiles };
}

const pretty = (tile: string) => (tile === 'QU' ? 'Qu' : tile);

function areAdjacent(a: number, b: number): boolean {
  const ar = Math.floor(a / 4);
  const ac = a % 4;
  const br = Math.floor(b / 4);
  const bc = b % 4;
  return Math.abs(ar - br) <= 1 && Math.abs(ac - bc) <= 1 && a !== b;
}

export function LetterGrab({ players, onFinish, onQuit }: GameComponentProps) {
  const [boards] = useState<GrabBoard[]>(() => Array.from({ length: GRAB_BOARDS }, (_, i) => rollBoard(i)));
  const [firstPlayer] = useState<PlayerIndex>(() => pick([0, 1] as PlayerIndex[]));
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>('intro');
  const [turnSlot, setTurnSlot] = useState(0);
  const [selection, setSelection] = useState<number[]>([]);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [consecutivePasses, setConsecutivePasses] = useState(0);
  const [error, setError] = useState('');
  const [score, setScore] = useState<Score>({ p1: 0, p2: 0 });
  const [confetti, setConfetti] = useState(0);
  const liveRef = useRef(false);

  const board = boards[round];
  const nameOf = (i: PlayerIndex) => players[i].name;
  const starter: PlayerIndex = round % 2 === 0 ? firstPlayer : otherPlayer(firstPlayer);
  const turn: PlayerIndex = turnSlot % 2 === 0 ? starter : otherPlayer(starter);
  const word = selection.map((i) => board.tiles[i]).join('').toLowerCase();
  const wordLength = word.length;
  const previewPoints = wordLength >= GRAB_MIN_WORD ? pointsForWord(word) : 0;

  const closeBoard = () => {
    if (!liveRef.current) return;
    liveRef.current = false;
    setPhase('boardEnd');
    setSelection([]);
    setError('');
    setConfetti((c) => c + 1);
    sfx('bell');
    vibrate(22);
  };

  const passTurn = (fromTimeout = false) => {
    if (phase !== 'play' || !liveRef.current) return;
    setSelection([]);
    setError('');
    const nextPasses = consecutivePasses + 1;
    if (nextPasses >= 2 || turnSlot >= GRAB_TURNS_TOTAL - 1) {
      closeBoard();
      return;
    }
    setConsecutivePasses(nextPasses);
    setTurnSlot((s) => s + 1);
    sfx(fromTimeout ? 'timeup' : 'pass');
    vibrate(fromTimeout ? 18 : 6);
  };

  const { remaining, progress } = useCountdown(
    GRAB_TURN_SECONDS,
    phase === 'play',
    () => passTurn(true),
    `lg-${round}-${turnSlot}`,
  );

  const startBoard = () => {
    liveRef.current = true;
    setTurnSlot(0);
    setSelection([]);
    setClaims([]);
    setConsecutivePasses(0);
    setError('');
    setPhase('play');
    vibrate(10);
    sfx('riser');
  };

  const toggleTile = (index: number) => {
    if (phase !== 'play' || !liveRef.current) return;
    setError('');
    const pos = selection.indexOf(index);
    if (pos !== -1) {
      if (pos === selection.length - 1) {
        setSelection((sel) => sel.slice(0, -1));
      } else {
        setSelection((sel) => sel.slice(0, pos + 1));
      }
      sfx('tap');
      vibrate(4);
      return;
    }
    if (selection.length === 0) {
      if (board.tiles[index].length > GRAB_MAX_WORD) return;
      setSelection([index]);
      sfx('pop');
      vibrate(5);
      return;
    }
    const last = selection[selection.length - 1];
    if (!areAdjacent(last, index)) {
      setError('Tiles must touch — sideways, up/down or diagonally.');
      sfx('wrong');
      vibrate(4);
      return;
    }
    if (wordLength + board.tiles[index].length > GRAB_MAX_WORD) {
      setError(`Words cap at ${GRAB_MAX_WORD} letters. Grab it!`);
      sfx('wrong');
      vibrate(4);
      return;
    }
    setSelection((sel) => [...sel, index]);
    sfx('pop');
    vibrate(5);
  };

  const clearSelection = () => {
    if (phase !== 'play') return;
    setSelection([]);
    setError('');
    sfx('tap');
    vibrate(4);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phase !== 'play' || !liveRef.current) return;
    if (wordLength < GRAB_MIN_WORD) {
      setError(`At least ${GRAB_MIN_WORD} letters. Tap a longer chain.`);
      sfx('wrong');
      vibrate(5);
      return;
    }
    if (claims.some((c) => c.word === word)) {
      setError(`${word.toUpperCase()} has already been grabbed this board.`);
      sfx('wrong');
      vibrate(5);
      return;
    }
    if (!WORD_SET.has(word)) {
      setError(`“${word.toUpperCase()}” isn’t in the word deck.`);
      sfx('wrong');
      vibrate(5);
      return;
    }

    const pts = pointsForWord(word);
    const claim: Claim = { word, owner: turn, points: pts, path: [...selection] };
    const nextClaims = [...claims, claim];
    setClaims(nextClaims);
    setScore((s) => addToScore(s, turn, pts));
    setSelection([]);
    setError('');
    setConsecutivePasses(0);
    sfx(pts >= 4 ? 'win' : 'stamp');
    vibrate(pts >= 4 ? 22 : 12);
    if (turnSlot >= GRAB_TURNS_TOTAL - 1) {
      closeBoard();
      return;
    }
    setTurnSlot((s) => s + 1);
  };

  const advance = () => {
    if (round >= GRAB_BOARDS - 1) {
      onFinish(score);
      return;
    }
    setRound((r) => r + 1);
    setSelection([]);
    setClaims([]);
    setConsecutivePasses(0);
    setError('');
    setPhase('intro');
  };

  const boardPoints = ([0, 1] as PlayerIndex[]).map((i) =>
    claims.filter((c) => c.owner === i).reduce((sum, c) => sum + c.points, 0),
  );
  const boardLeader: PlayerIndex | null =
    boardPoints[0] === boardPoints[1] ? null : boardPoints[0] > boardPoints[1] ? 0 : 1;
  const meta = `Board ${round + 1} of ${GRAB_BOARDS}`;

  return (
    <GameFrame game={GAME} meta={meta} players={players} p1={score.p1} p2={score.p2} onQuit={onQuit}>
      {phase === 'intro' && (
        <div className="stage-stack stage-center lg-intro">
          <div className="lg-intro-card">
            <span className="eyebrow">Board {round + 1} of {GRAB_BOARDS} · 16 letters</span>
            <div className="lg-grid lg-grid--preview" aria-hidden>
              {board.tiles.map((tile, i) => (
                <span key={i} className="lg-tile lg-tile--preview" style={{ '--i': i } as CSSProperties}>
                  {pretty(tile)}
                </span>
              ))}
            </div>
            <p className="stage-body">
              Trace a chain of <strong>touching tiles</strong> to spell a real word, 3–8 letters. Longer words pay far
              more. You get <strong>{GRAB_TURNS_PER_PLAYER} turns</strong> each and <strong>{GRAB_TURN_SECONDS} seconds</strong>{' '}
              a turn.
            </p>
          </div>

          <div className="lg-legend" aria-label="Word length scores">
            {[
              ['3', '1'],
              ['4', '2'],
              ['5', '3'],
              ['6', '4'],
              ['7', '6'],
              ['8', '8'],
            ].map(([len, pts]) => (
              <span key={len} className="lg-legend__item">
                <strong>{len}</strong> letters <em>+{pts}</em>
              </span>
            ))}
          </div>

          <Button variant="accent" size="lg" onClick={startBoard} iconRight={<IconArrowRight size={20} />}>
            Start board {round + 1}
          </Button>
          <p className="stage-footnote">
            {nameOf(starter)} goes first · two passes in a row end the board early · no word twice
          </p>
        </div>
      )}

      {phase === 'play' && (
        <div className="stage-stack stage-center lg-play">
          <div className={`turn-panel turn-panel--${turn} lg-turn`}>
            <div className="turn-panel__who">
              <PlayerAvatar player={players[turn]} index={turn} size={44} />
              <div>
                <span className="eyebrow">
                  Turn {Math.floor(turnSlot / 2) + 1} of {GRAB_TURNS_PER_PLAYER} · board {round + 1}
                </span>
                <h2 className="turn-panel__name">{nameOf(turn)}’s grab</h2>
              </div>
            </div>
            <TimerRing remaining={remaining} total={GRAB_TURN_SECONDS} size={76} stroke={7} />
          </div>

          <div className={`lg-wordbar ${selection.length > 0 ? 'has-word' : ''}`} aria-live="polite">
            {selection.length === 0 ? (
              <span className="lg-wordbar__hint">Tap touching letters to spell a word…</span>
            ) : (
              <>
                <span className="lg-wordbar__word">
                  {selection.map((i, n) => (
                    <b key={`${i}-${n}`}>{pretty(board.tiles[i])}</b>
                  ))}
                </span>
                <span className={`lg-wordbar__pts ${previewPoints > 0 ? 'is-on' : ''}`}>
                  {wordLength >= GRAB_MIN_WORD ? `+${previewPoints}` : `${wordLength}/${GRAB_MIN_WORD}`}
                </span>
                <button type="button" className="lg-clear" onClick={clearSelection} aria-label="Clear current word">
                  Clear
                </button>
              </>
            )}
          </div>

          <form onSubmit={submit}>
            <div className="lg-grid" role="group" aria-label="Letter board">
              {board.tiles.map((tile, i) => {
                const order = selection.indexOf(i);
                const picked = order !== -1;
                const isLast = picked && order === selection.length - 1;
                return (
                  <button
                    key={`${board.id}-${i}`}
                    type="button"
                    className={`lg-tile ${picked ? 'is-picked' : ''} ${isLast ? 'is-last' : ''}`}
                    onClick={() => toggleTile(i)}
                    aria-pressed={picked}
                    aria-label={`${pretty(tile)}, row ${Math.floor(i / 4) + 1}, column ${(i % 4) + 1}${
                      picked ? `, letter ${order + 1} in word` : ''
                    }`}
                    style={{ '--i': i } as CSSProperties}
                  >
                    {pretty(tile)}
                    {picked && <span className="lg-tile__order">{order + 1}</span>}
                  </button>
                );
              })}
            </div>

            <div className="lg-actions">
              <Button
                variant="accent"
                size="lg"
                type="submit"
                full
                disabled={selection.length === 0}
                icon={<IconCheck size={19} />}
              >
                {selection.length >= GRAB_MIN_WORD ? `Grab ${word.toUpperCase()} +${previewPoints}` : 'Grab word'}
              </Button>
              <Button variant="secondary" type="button" onClick={() => passTurn(false)}>
                Pass turn
              </Button>
            </div>
          </form>

          {error ? (
            <p className="g-feedback is-error" role="status">
              {error}
            </p>
          ) : (
            <p className="g-feedback">
              {consecutivePasses === 1
                ? 'One more pass ends this board immediately.'
                : 'Chain touching tiles · min 3 letters · no repeats'}
            </p>
          )}

          {claims.length > 0 && (
            <div className="lg-claims" aria-label="Words grabbed this board">
              {claims.map((c, i) => (
                <span key={`${c.word}-${i}`} className={`lg-claim player--${c.owner}`}>
                  {c.word.toUpperCase()} <b>+{c.points}</b>
                </span>
              ))}
            </div>
          )}
          <div className="timer-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden />
          <div className="sr-only" aria-live="polite">
            {Math.ceil(remaining)} seconds left
          </div>
        </div>
      )}

      {phase === 'boardEnd' && (
        <div className="stage-stack stage-center round-result lg-end">
          <Confetti fire={confetti} />
          <span className="round-result__pill">Board {round + 1} wrapped</span>
          {boardLeader !== null ? (
            <div className={`winner-burst winner-burst--${boardLeader}`}>
              <PlayerAvatar player={players[boardLeader]} index={boardLeader} size={78} mood="happy" />
            </div>
          ) : (
            <div className="lg-split-badge" aria-hidden>
              <span>½</span>
            </div>
          )}
          <h2 className="round-result__title">
            {boardLeader !== null ? (
              <>
                <span className={`player-text--${boardLeader}`}>{nameOf(boardLeader)}</span> takes the board.
              </>
            ) : (
              'An even tug.'
            )}
          </h2>
          <p className="stage-body stage-body--center">
            {boardPoints[0]}–{boardPoints[1]} on this board. {nameOf(0)}: {boardPoints[0]} pts · {nameOf(1)}:{' '}
            {boardPoints[1]} pts.
          </p>

          <div className="lg-board-summary">
            {([0, 1] as PlayerIndex[]).map((i) => {
              const mine = claims.filter((c) => c.owner === i);
              return (
                <div key={i} className={`lg-board-col player--${i}`}>
                  <div className="lg-board-col__head">
                    <PlayerAvatar player={players[i]} index={i} size={32} />
                    <span>{nameOf(i)}</span>
                    <strong>{boardPoints[i]}</strong>
                  </div>
                  <div className="lg-board-col__words">
                    {mine.length === 0 ? (
                      <span className="lg-board-col__empty">No words grabbed.</span>
                    ) : (
                      mine.map((c, idx) => (
                        <span key={`${c.word}-${idx}`} className="lg-board-word">
                          {c.word.toUpperCase()} <b>+{c.points}</b>
                        </span>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="round-scoreboard">
            {([0, 1] as PlayerIndex[]).map((i) => (
              <div key={i} className={`round-score-chip player--${i} ${boardLeader === i ? 'is-winner' : ''}`}>
                <span>{nameOf(i)}</span>
                <strong key={i === 0 ? score.p1 : score.p2}>{i === 0 ? score.p1 : score.p2}</strong>
              </div>
            ))}
          </div>

          <Button variant="accent" size="lg" onClick={advance} iconRight={<IconArrowRight size={20} />}>
            {round >= GRAB_BOARDS - 1 ? 'See final score' : `Next: board ${round + 2}`}
          </Button>
        </div>
      )}
    </GameFrame>
  );
}
