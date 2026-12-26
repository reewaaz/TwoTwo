import { useState } from 'react';
import { GAME_BY_ID } from '../data/games';
import {
  PLOT_MISSIONS,
  PLOT_SCENES,
  PLOT_TWISTS,
  type StoryMission,
  type StoryScene,
  type StoryTwist,
} from '../data/plotTwist';
import { addToScore, otherPlayer, type GameComponentProps, type PlayerIndex, type Score } from '../lib/types';
import { sample, shuffle, vibrate } from '../lib/random';
import { sfx } from '../lib/audio';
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

const GAME = GAME_BY_ID['plot-twist'];
const STORIES = 3;
const SENTENCES_PER_PLAYER = 3;
const TOTAL_SENTENCES = SENTENCES_PER_PLAYER * 2;
const TWIST_AFTER = 4;

interface RoundData {
  scene: StoryScene;
  twist: StoryTwist;
  missions: [StoryMission, StoryMission];
  starter: PlayerIndex;
  /** Order in which players make their guesses. */
  guessOrder: [PlayerIndex, PlayerIndex];
  /** options[g] = four choices for guesser g about the OTHER player's mission. */
  options: [StoryMission[], StoryMission[]];
}

function buildRounds(): RoundData[] {
  const scenes = sample(PLOT_SCENES, STORIES);
  const twists = sample(PLOT_TWISTS, STORIES);
  const missionPool = shuffle(PLOT_MISSIONS);
  return Array.from({ length: STORIES }, (_, r) => {
    const m0 = missionPool[r * 2];
    const m1 = missionPool[r * 2 + 1];
    const taken = new Set([m0.id, m1.id]);
    const decoyPool = PLOT_MISSIONS.filter((m) => !taken.has(m.id));
    const starter = (r % 2 === 0 ? 0 : 1) as PlayerIndex;
    const guessFirst = (r % 2 === 0 ? 0 : 1) as PlayerIndex;
    return {
      scene: scenes[r],
      twist: twists[r],
      missions: [m0, m1],
      starter,
      guessOrder: [guessFirst, otherPlayer(guessFirst)],
      options: [shuffle([m1, ...sample(decoyPool, 3)]), shuffle([m0, ...sample(decoyPool, 3)])],
    };
  });
}

type Phase = 'intro' | 'missions' | 'story' | 'twist' | 'guesses' | 'reveal';

export function PlotTwist({ players, onFinish, onQuit }: GameComponentProps) {
  const [rounds] = useState<RoundData[]>(buildRounds);
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>('intro');
  const [score, setScore] = useState<Score>({ p1: 0, p2: 0 });

  const [missionStep, setMissionStep] = useState<0 | 1>(0);
  const [missionOpen, setMissionOpen] = useState(false);

  const [sentenceIndex, setSentenceIndex] = useState(0);

  const [guessStep, setGuessStep] = useState<0 | 1>(0);
  const [guessOpen, setGuessOpen] = useState(false);
  const [guessPick, setGuessPick] = useState<string | null>(null);
  const [guesses, setGuesses] = useState<[string | null, string | null]>([null, null]);
  const [confetti, setConfetti] = useState(0);

  const rd = rounds[round];
  const other = otherPlayer;
  const nameOf = (i: PlayerIndex) => players[i].name;
  const missionOwnerViewer = missionStep === 0 ? rd.starter : other(rd.starter);
  const sentenceSpeaker: PlayerIndex =
    sentenceIndex % 2 === 0 ? rd.starter : other(rd.starter);
  const sentencesDoneBy = (p: PlayerIndex) => {
    // How many sentences this player has already delivered.
    let count = 0;
    for (let i = 0; i < sentenceIndex; i++) {
      const sp = i % 2 === 0 ? rd.starter : other(rd.starter);
      if (sp === p) count++;
    }
    return count;
  };

  const startMissions = () => {
    setMissionStep(0);
    setMissionOpen(false);
    setPhase('missions');
    vibrate(8);
    sfx('swoosh');
  };

  const missionContinue = () => {
    if (!missionOpen) {
      setMissionOpen(true);
      sfx('sparkle');
      return;
    }
    if (missionStep === 0) {
      setMissionStep(1);
      setMissionOpen(false);
      sfx('pass');
    } else {
      setSentenceIndex(0);
      setPhase('story');
      sfx('pop');
    }
    vibrate(8);
  };

  const sentenceDone = () => {
    vibrate(8);
    if (sentenceIndex === TWIST_AFTER - 1) {
      setPhase('twist');
      sfx('twist');
      return;
    }
    if (sentenceIndex === TOTAL_SENTENCES - 1) {
      setGuessStep(0);
      setGuessOpen(false);
      setGuessPick(null);
      setGuesses([null, null]);
      setPhase('guesses');
      sfx('riser');
      return;
    }
    setSentenceIndex((i) => i + 1);
  };

  const twistContinue = () => {
    setSentenceIndex(TWIST_AFTER);
    setPhase('story');
    vibrate(8);
    sfx('swoosh');
  };

  const guessContinue = () => {
    if (!guessOpen) {
      setGuessOpen(true);
      setGuessPick(null);
      sfx('pop');
      return;
    }
    if (guessPick === null) return;
    if (guessStep === 0) {
      setGuesses([guessPick, null]);
      setGuessStep(1);
      setGuessOpen(false);
      setGuessPick(null);
      vibrate(8);
      sfx('confirm');
      return;
    }
    // Second and final guess. Score both accusations now.
    const finalGuesses: [string, string] = [guesses[0] ?? '', guessPick];
    setGuesses(finalGuesses);
    let next = score;
    let correctCount = 0;
    ([0, 1] as PlayerIndex[]).forEach((g) => {
      const owner = other(g);
      const ownerMission = rd.missions[owner];
      if (finalGuesses[g] === ownerMission.id) {
        next = addToScore(next, g, 1);
        correctCount += 1;
      } else {
        next = addToScore(next, owner, 2);
      }
    });
    setScore(next);
    setConfetti((c) => c + 1);
    setPhase('reveal');
    vibrate(24);
    sfx(correctCount === 2 ? 'win' : correctCount === 1 ? 'correct' : 'boing');
  };

  const nextStory = () => {
    if (round >= STORIES - 1) {
      onFinish(score);
      return;
    }
    setRound((r) => r + 1);
    setPhase('intro');
    setMissionStep(0);
    setMissionOpen(false);
    setSentenceIndex(0);
    setGuessStep(0);
    setGuessOpen(false);
    setGuessPick(null);
    setGuesses([null, null]);
  };

  const meta = `Story ${round + 1} of ${STORIES}`;

  return (
    <GameFrame game={GAME} meta={meta} players={players} p1={score.p1} p2={score.p2} onQuit={onQuit}>
      {phase === 'intro' && (
        <div className="stage-stack stage-center pt-intro">
          <div className="scene-card">
            <div className="scene-card__top">
              <span className="pill pill--ink">
                <IconSparkle size={13} /> Scene {String(round + 1).padStart(2, '0')}
              </span>
              <span className="scene-card__tag">Opening scene</span>
            </div>
            <p className="scene-card__text">{rd.scene.text}</p>
            <div className="scene-card__edge" aria-hidden />
          </div>

          <div className="turn-callout turn-callout--round">
            <span className="eyebrow">Story {round + 1} of {STORIES}</span>
            <h2 className="stage-title">
              <span className={`player-text--${rd.starter}`}>{nameOf(rd.starter)}</span> opens the story.
            </h2>
            <p className="stage-body">
              Three sentences each. One twist at halfway. One secret mission per player — weave yours in
              without getting caught.
            </p>
            <div className="score-legend">
              <span className="pill pill--paper"><strong>+2</strong> hide your mission</span>
              <span className="pill pill--paper"><strong>+1</strong> crack theirs</span>
            </div>
          </div>

          <Button variant="accent" size="lg" onClick={startMissions} iconRight={<IconArrowRight size={20} />}>
            Deal secret missions
          </Button>
        </div>
      )}

      {phase === 'missions' && (
        <div className="stage-stack stage-center">
          {!missionOpen ? (
            <div className={`handoff handoff--${missionOwnerViewer}`}>
              <div className="handoff__eyebrow eyebrow">
                <IconEye size={15} /> Secret missions · {missionStep + 1} of 2
              </div>
              <div className={`handoff__avatar player--${missionOwnerViewer}`}>
                <PlayerAvatar player={players[missionOwnerViewer]} index={missionOwnerViewer} size={72} mood="happy" />
              </div>
              <h2 className="handoff__title">
                Pass the phone to <span className={`player-text--${missionOwnerViewer}`}>{nameOf(missionOwnerViewer)}</span>.
              </h2>
              <p className="handoff__body">
                {nameOf(other(missionOwnerViewer))}, no peeking. {nameOf(missionOwnerViewer)}, your mission is about to
                appear — keep it off your face.
              </p>
              <Button variant="accent" size="lg" onClick={missionContinue} icon={<IconEye size={19} />}>
                I’m {nameOf(missionOwnerViewer)} — show my mission
              </Button>
            </div>
          ) : (
            <div className={`mission-card mission-card--${missionOwnerViewer}`}>
              <div className="mission-card__top">
                <span className="mission-card__label">Your secret mission</span>
                <span className="mission-card__only">Only {nameOf(missionOwnerViewer)} should see this</span>
              </div>
              <p className="mission-card__text">{rd.missions[missionOwnerViewer].text}</p>
              <p className="mission-card__hint">
                Weave this into the story without getting caught. Blatant or subtle — both count, as long as{' '}
                {nameOf(other(missionOwnerViewer))} doesn’t guess it afterwards.
              </p>
              <Button variant="primary" size="lg" onClick={missionContinue} icon={<IconCheck size={19} />}>
                {missionStep === 0 ? `Hide it — pass to ${nameOf(other(missionOwnerViewer))}` : 'Got it — start the story'}
              </Button>
            </div>
          )}
        </div>
      )}

      {phase === 'story' && (
        <div className="stage-stack stage-center pt-story">
          <div className="pt-scene-mini">
            <span className="pt-scene-mini__label">Scene {String(round + 1).padStart(2, '0')}</span>
            <p>{rd.scene.text}</p>
          </div>

          <div className="sentence-track" aria-label={`Sentence ${sentenceIndex + 1} of ${TOTAL_SENTENCES}`}>
            {Array.from({ length: TOTAL_SENTENCES }, (_, i) => {
              const sp = i % 2 === 0 ? rd.starter : other(rd.starter);
              const state = i < sentenceIndex ? 'done' : i === sentenceIndex ? 'active' : 'todo';
              return (
                <span key={i} className={`sentence-dot sentence-dot--${sp} is-${state}`}>
                  {i === TWIST_AFTER - 1 && <i className="sentence-dot__twist" aria-hidden>✦</i>}
                </span>
              );
            })}
          </div>
          <p className="sentence-track__caption">
            Sentence {sentenceIndex + 1} of {TOTAL_SENTENCES}
            {sentenceIndex < TWIST_AFTER ? ` · twist lands after sentence ${TWIST_AFTER}` : ' · twist in play'}
          </p>

          <div className={`turn-panel turn-panel--${sentenceSpeaker}`}>
            <div className="turn-panel__who">
              <PlayerAvatar player={players[sentenceSpeaker]} index={sentenceSpeaker} size={54} />
              <div>
                <span className="eyebrow">Next sentence</span>
                <h2 className="turn-panel__name">
                  {nameOf(sentenceSpeaker)}’s turn
                  <span className="turn-panel__count">
                    {sentencesDoneBy(sentenceSpeaker) + 1} of {SENTENCES_PER_PLAYER}
                  </span>
                </h2>
              </div>
            </div>
          </div>

          <p className="stage-body stage-body--center">
            Add one sentence out loud. Keep the story moving, keep your mission hidden, and keep an ear out
            for theirs.
          </p>

          <Button variant="accent" size="lg" full onClick={sentenceDone} iconRight={<IconArrowRight size={20} />}>
            {sentenceIndex === TOTAL_SENTENCES - 1 ? 'Story finished — time to guess' : 'Sentence said — next'}
          </Button>
          <p className="stage-footnote">Phone down after tapping. The story happens out loud.</p>
        </div>
      )}

      {phase === 'twist' && (
        <div className="stage-stack stage-center pt-twist">
          <div className="twist-card">
            <div className="twist-card__burst" aria-hidden>
              <IconSparkle size={26} />
            </div>
            <span className="twist-card__label">Plot twist!</span>
            <p className="twist-card__text">{rd.twist.text}</p>
            <div className="twist-card__rule">
              <span className={`twist-card__speaker player-text--${(TWIST_AFTER % 2 === 0 ? rd.starter : other(rd.starter))}`}>
                {nameOf(TWIST_AFTER % 2 === 0 ? rd.starter : other(rd.starter))}
              </span>
              , fold this into your next sentence. No dodging.
            </div>
          </div>
          <Button variant="accent" size="lg" onClick={twistContinue} iconRight={<IconArrowRight size={20} />}>
            Got it — next sentence
          </Button>
        </div>
      )}

      {phase === 'guesses' && (() => {
        const guesser = rd.guessOrder[guessStep];
        const owner = other(guesser);
        const options = rd.options[guesser];
        return (
          <div className="stage-stack stage-center">
            {!guessOpen ? (
              <div className={`handoff handoff--${guesser}`}>
                <div className="handoff__eyebrow eyebrow">
                  <IconEye size={15} /> The accusation · {guessStep + 1} of 2
                </div>
                <div className={`handoff__avatar player--${guesser}`}>
                  <PlayerAvatar player={players[guesser]} index={guesser} size={72} mood="happy" />
                </div>
                <h2 className="handoff__title">
                  Pass the phone to <span className={`player-text--${guesser}`}>{nameOf(guesser)}</span>.
                </h2>
                <p className="handoff__body">
                  {nameOf(guesser)}, it’s time to guess what {nameOf(owner)} was hiding. {nameOf(owner)}, poker face.
                </p>
                <Button variant="accent" size="lg" onClick={guessContinue} icon={<IconEye size={19} />}>
                  I’m {nameOf(guesser)} — let me guess
                </Button>
              </div>
            ) : (
              <div className="guess-card">
                <div className="eyebrow">
                  <span className={`player-text--${guesser}`}>{nameOf(guesser)}’s guess</span> · {guessStep + 1} of 2
                </div>
                <h2 className="guess-card__title">What was {nameOf(owner)}’s secret mission?</h2>
                <p className="guess-card__sub">
                  Think back to the story. One of these four was {nameOf(owner)}’s mission — the other three are
                  decoys.
                </p>
                <div className="guess-options">
                  {options.map((opt, i) => {
                    const selected = guessPick === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        className={`guess-option ${selected ? 'is-selected' : ''}`}
                        onClick={() => {
                          setGuessPick(opt.id);
                          vibrate(6);
                          sfx('pop');
                        }}
                        aria-pressed={selected}
                      >
                        <span className="guess-option__key">{String.fromCharCode(65 + i)}</span>
                        <span className="guess-option__text">{opt.text}</span>
                        <span className="guess-option__mark" aria-hidden>
                          {selected ? <IconCheck size={17} /> : null}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <Button
                  variant="accent"
                  size="lg"
                  full
                  disabled={guessPick === null}
                  onClick={guessContinue}
                  iconRight={<IconArrowRight size={20} />}
                >
                  {guessStep === 0 ? 'Lock it in — pass the phone' : 'Lock it in — reveal the truth'}
                </Button>
              </div>
            )}
          </div>
        );
      })()}

      {phase === 'reveal' && (
        <div className="stage-stack pt-reveal">
          <Confetti fire={confetti} />
          <div className="stage-center pt-reveal__head">
            <span className="round-result__pill">Story {round + 1} revealed</span>
            <h2 className="round-result__title">The truth comes out.</h2>
          </div>

          <div className="reveal-grid">
            {([0, 1] as PlayerIndex[]).map((owner) => {
              const guesser = other(owner);
              const correct = guesses[guesser] === rd.missions[owner].id;
              const guessMission = rd.options[guesser].find((m) => m.id === guesses[guesser]);
              return (
                <article key={owner} className={`reveal-card reveal-card--${owner}`}>
                  <div className="reveal-card__top">
                    <span className="eyebrow">
                      <span className={`player-text--${owner}`}>{nameOf(owner)}’s</span> secret mission
                    </span>
                    <span className={`reveal-card__verdict ${correct ? 'is-caught' : 'is-hidden'}`}>
                      {correct ? 'Cracked!' : 'Kept hidden!'}
                    </span>
                  </div>
                  <p className="reveal-card__mission">{rd.missions[owner].text}</p>
                  <div className="reveal-card__guess">
                    <span className={`reveal-card__icon ${correct ? 'is-yes' : 'is-no'}`}>
                      {correct ? <IconCheck size={16} /> : <IconX size={16} />}
                    </span>
                    <div>
                      <span className="reveal-card__guess-who">{nameOf(guesser)} guessed</span>
                      <span className="reveal-card__guess-what">
                        {correct ? 'Spot on.' : guessMission?.text ?? '—'}
                      </span>
                    </div>
                  </div>
                  <div className="reveal-card__points">
                    {correct ? (
                      <>
                        <strong>{nameOf(guesser)} +1</strong>
                        <span>for cracking the mission</span>
                      </>
                    ) : (
                      <>
                        <strong>{nameOf(owner)} +2</strong>
                        <span>for keeping it hidden</span>
                      </>
                    )}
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

          <Button variant="accent" size="lg" onClick={nextStory} iconRight={<IconArrowRight size={20} />}>
            {round >= STORIES - 1 ? 'See final score' : `Next: story ${round + 2}`}
          </Button>
        </div>
      )}
    </GameFrame>
  );
}
