import { useRef, useState, type CSSProperties } from 'react';
import { GAME_BY_ID } from '../data/games';
import { TWIST_PUZZLES, type TwistGroup } from '../data/plotTwist';
import { addToScore, otherPlayer, type GameComponentProps, type PlayerIndex, type Score } from '../lib/types';
import { pick, sample, shuffle, vibrate } from '../lib/random';
import { sfx } from '../lib/audio';
import { useCountdown } from '../lib/useCountdown';
import { Button } from '../components/Button';
import { Confetti } from '../components/Confetti';
import { GameFrame, PlayerAvatar } from '../components/GameFrame';
import { IconArrowRight, IconCheck, IconSparkle, IconX } from '../components/Icons';
import { TimerRing } from '../components/TimerRing';

const GAME = GAME_BY_ID['plot-twist'];
const PUZZLES = 3;
const PUZZLE_SECONDS = 90;
const CORRECT_POINTS = 2;
const WRONG_PENALTY = 1;

interface Token {
  word: string;
  group: number;
}

interface TwistRound {
  id: string;
  groups: TwistGroup[];
  tokens: Token[];
}

type Phase = 'intro' | 'play' | 'end';

function buildRounds(): TwistRound[] {
  return sample(TWIST_PUZZLES, PUZZLES).map((p) => ({
    id: p.id,
    groups: p.groups,
    tokens: shuffle(
      p.groups.flatMap((g, gi) => g.words.map((w) => ({ word: w, group: gi }))),
    ),
  }));
}

export function PlotTwist({ players, onFinish, onQuit }: GameComponentProps) {
  const [rounds] = useState<TwistRound[]>(buildRounds);
  const [firstStarter] = useState<PlayerIndex>(() => pick([0, 1] as PlayerIndex[]));
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>('intro');
  const [turn, setTurn] = useState<PlayerIndex>(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [solved, setSolved] = useState<Record<number, PlayerIndex>>({});
  const [feedback, setFeedback] = useState('');
  const [score, setScore] = useState<Score>({ p1: 0, p2: 0 });
  const [confetti, setConfetti] = useState(0);
  const liveRef = useRef(false);

  const rd = rounds[round];
  const nameOf = (i: PlayerIndex) => players[i].name;
  const starter: PlayerIndex = round % 2 === 0 ? firstStarter : otherPlayer(firstStarter);
  const solvedCount = Object.keys(solved).length;
  const remaining = rd.tokens.filter((t) => solved[t.group] === undefined);

  const { remaining: secondsLeft, progress } = useCountdown(
    PUZZLE_SECONDS,
    phase === 'play',
    () => {
      if (!liveRef.current) return;
      liveRef.current = false;
      setPhase('end');
      setFeedback('');
      setSelected([]);
      sfx('timeup');
      vibrate(10);
    },
    `twist-${round}`,
  );

  const startPuzzle = () => {
    liveRef.current = true;
    setTurn(starter);
    setSelected([]);
    setSolved({});
    setFeedback('');
    setPhase('play');
    vibrate(10);
    sfx('riser');
  };

  const toggleWord = (word: string) => {
    if (phase !== 'play') return;
    setFeedback('');
    if (selected.includes(word)) {
      setSelected((s) => s.filter((w) => w !== word));
      sfx('tap');
      vibrate(4);
      return;
    }
    if (selected.length >= 4) {
      setFeedback('Four words picked — lock the group or tap one to remove it.');
      sfx('wrong');
      vibrate(4);
      return;
    }
    setSelected((s) => [...s, word]);
    sfx('pop');
    vibrate(5);
  };

  const lockGroup = () => {
    if (phase !== 'play' || !liveRef.current || selected.length !== 4) return;
    const picked = rd.tokens.filter((t) => selected.includes(t.word));
    const groupIdx = picked[0]?.group;
    const isGroup =
      groupIdx !== undefined &&
      solved[groupIdx] === undefined &&
      picked.length === 4 &&
      picked.every((t) => t.group === groupIdx);

    if (isGroup) {
      const nextSolved = { ...solved, [groupIdx]: turn };
      setSolved(nextSolved);
      setScore((s) => addToScore(s, turn, CORRECT_POINTS));
      setConfetti((c) => c + 1);
      sfx('correct');
      vibrate(16);
      setSelected([]);
      if (Object.keys(nextSolved).length >= rd.groups.length) {
        liveRef.current = false;
        setPhase('end');
        setFeedback('');
        sfx('win');
        vibrate(24);
        return;
      }
      setFeedback(`${nameOf(turn)} locked a group! +${CORRECT_POINTS} — turn passes.`);
      setTurn((t) => otherPlayer(t));
      return;
    }

    const rival = otherPlayer(turn);
    setScore((s) => addToScore(s, rival, WRONG_PENALTY));
    setSelected([]);
    setFeedback(`Not a group. ${nameOf(rival)} banks +${WRONG_PENALTY} — turn passes.`);
    sfx('boing');
    vibrate(9);
    setTurn(rival);
  };

  const advance = () => {
    if (round >= PUZZLES - 1) {
      onFinish(score);
      return;
    }
    setRound((r) => r + 1);
    setSelected([]);
    setSolved({});
    setFeedback('');
    setPhase('intro');
  };

  const meta = `Puzzle ${round + 1} of ${PUZZLES}`;
  const gameOver = solvedCount >= rd.groups.length;

  return (
    <GameFrame game={GAME} meta={meta} players={players} p1={score.p1} p2={score.p2} onQuit={onQuit}>
      {phase === 'intro' && (
        <div className="stage-stack stage-center twist-intro">
          <div className="twist-intro-card">
            <span className="eyebrow">
              <IconSparkle size={14} /> Puzzle {round + 1} · 16 words · 4 secret groups
            </span>
            <h2 className="stage-title">Find the plot.</h2>
            <p className="stage-body">
              Pick four words that share a hidden connection and lock them in. Get it right for <strong>+2</strong> and
              keep the board moving. Get it wrong and your rival banks <strong>+1</strong>.
            </p>
            <div className="twist-intro-rules">
              <span className="pill pill--glass">Turn always passes</span>
              <span className="pill pill--glass">{PUZZLE_SECONDS}s on the clock</span>
              <span className="pill pill--glass">{nameOf(starter)} starts</span>
            </div>
          </div>
          <Button variant="accent" size="lg" onClick={startPuzzle} iconRight={<IconArrowRight size={20} />}>
            Start puzzle {round + 1}
          </Button>
          <p className="stage-footnote">3 puzzles · every correct group +2 · every wrong guess hands over +1</p>
        </div>
      )}

      {phase === 'play' && (
        <div className="stage-stack stage-center twist-play">
          <div className={`turn-panel turn-panel--${turn} twist-turn`}>
            <div className="turn-panel__who">
              <PlayerAvatar player={players[turn]} index={turn} size={44} />
              <div>
                <span className="eyebrow">Pick four · lock a group</span>
                <h2 className="turn-panel__name">{nameOf(turn)}’s turn</h2>
              </div>
            </div>
            <TimerRing remaining={secondsLeft} total={PUZZLE_SECONDS} size={76} stroke={7} />
          </div>

          <div className="twist-grid" role="group" aria-label="Sixteen words">
            {remaining.map((token, i) => {
              const order = selected.indexOf(token.word);
              const isPicked = order !== -1;
              return (
                <button
                  key={token.word}
                  type="button"
                  className={`twist-tile ${isPicked ? 'is-picked' : ''}`}
                  onClick={() => toggleWord(token.word)}
                  aria-pressed={isPicked}
                  style={{ '--i': i } as CSSProperties}
                >
                  {isPicked && <span className="twist-tile__order">{order + 1}</span>}
                  <span className="twist-tile__word">{token.word}</span>
                </button>
              );
            })}
          </div>

          <div className="twist-selection" aria-live="polite">
            {selected.length === 0 ? (
              <span className="twist-selection__hint">Tap four words to build a group.</span>
            ) : (
              selected.map((w, i) => (
                <span key={w} className="twist-selection__chip">
                  <i>{i + 1}</i>
                  {w}
                </span>
              ))
            )}
          </div>

          <Button
            variant="accent"
            size="lg"
            full
            onClick={lockGroup}
            disabled={selected.length !== 4}
            icon={<IconCheck size={19} />}
          >
            {selected.length === 4 ? 'Lock this group' : `Lock group · ${selected.length}/4 selected`}
          </Button>

          {feedback ? (
            <p
              className={`g-feedback ${feedback.startsWith('Not a group') ? 'is-error' : 'is-good'}`}
              role="status"
            >
              {feedback.startsWith('Not a group') ? <IconX size={15} /> : <IconCheck size={15} />}
              {feedback}
            </p>
          ) : (
            <p className="stage-footnote">
              Right group +{CORRECT_POINTS} · wrong guess hands rival +{WRONG_PENALTY} · turn passes after every lock
            </p>
          )}

          {Object.keys(solved).length > 0 && (
            <div className="twist-solved" aria-label="Solved groups">
              {Object.entries(solved).map(([gi, owner]) => {
                const g = rd.groups[Number(gi)];
                return (
                  <div key={gi} className={`twist-solved__row player--${owner}`}>
                    <span className="twist-solved__owner">
                      <IconCheck size={13} /> {nameOf(owner)} +{CORRECT_POINTS}
                    </span>
                    <strong>{g.label}</strong>
                    <span className="twist-solved__words">{g.words.join(' · ')}</span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="timer-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden />
          <div className="sr-only" aria-live="polite">
            {Math.ceil(secondsLeft)} seconds left
          </div>
        </div>
      )}

      {phase === 'end' && (
        <div className="stage-stack stage-center twist-end">
          <Confetti fire={confetti} />
          <span className="round-result__pill">
            Puzzle {round + 1} {gameOver ? 'solved' : 'time!'}
          </span>
          <h2 className="round-result__title">
            {gameOver ? (
              <>
                The plot is <span className="txt-sun">unravelled.</span>
              </>
            ) : (
              'Time’s up — here’s the twist.'
            )}
          </h2>

          <div className="twist-reveal-list">
            {rd.groups.map((g, gi) => {
              const owner = solved[gi];
              return (
                <article key={gi} className={`twist-reveal ${owner !== undefined ? `player--${owner}` : 'is-unclaimed'}`}>
                  <div className="twist-reveal__head">
                    <strong>{g.label}</strong>
                    <span className="twist-reveal__tag">
                      {owner !== undefined ? `${nameOf(owner)} +${CORRECT_POINTS}` : 'No one cracked it'}
                    </span>
                  </div>
                  <div className="twist-reveal__words">
                    {g.words.map((w) => (
                      <span key={w}>{w}</span>
                    ))}
                  </div>
                </article>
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
            {round >= PUZZLES - 1 ? 'See final score' : `Next: puzzle ${round + 2}`}
          </Button>
        </div>
      )}
    </GameFrame>
  );
}
