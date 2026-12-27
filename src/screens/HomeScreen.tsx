import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { GAMES, GAME_BY_ID } from '../data/games';
import type { GameDef } from '../data/games';
import type { GameId, Player, PlayerIndex, SessionState } from '../lib/types';
import { pick, pluralize } from '../lib/random';
import { unlockAudio, sfx, triggerHaptic } from '../lib/audio';
import { sanitizeName } from '../lib/storage';
import { AudioButton, AudioSettings } from '../components/AudioControls';
import { Blob, BlobFaceOff, type BlobMood } from '../components/Blob';
import { Button } from '../components/Button';
import { Confetti } from '../components/Confetti';
import { Dialog } from '../components/Dialog';
import { BrandMark, GameGlyph } from '../components/GameGlyph';
import {
  IconArrowRight,
  IconBolt,
  IconClock,
  IconPhone,
  IconReset,
  IconShuffle,
  IconSparkle,
  IconTrophy,
  IconUsers,
} from '../components/Icons';

interface Props {
  session: SessionState;
  onSelectGame: (id: GameId) => void;
  onSaveNames: (players: [Player, Player]) => void;
  onResetTonight: () => void;
}

function cardStyle(game: GameDef): CSSProperties {
  return {
    '--accent': game.accent,
    '--accent-2': game.accent2,
    '--glow': game.glow,
    '--on-accent': game.onAccent,
  } as CSSProperties;
}

interface RouletteState {
  open: boolean;
  phase: 'spinning' | 'done';
  index: number;
  picked: GameId | null;
}

export function HomeScreen({ session, onSelectGame, onSaveNames, onResetTonight }: Props) {
  const [playersOpen, setPlayersOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [editP1, setEditP1] = useState(session.players[0].name);
  const [editP2, setEditP2] = useState(session.players[1].name);
  const [roulette, setRoulette] = useState<RouletteState>({ open: false, phase: 'done', index: 0, picked: null });
  const spinTimer = useRef<number | null>(null);

  useEffect(() => {
    if (playersOpen) {
      setEditP1(session.players[0].name);
      setEditP2(session.players[1].name);
    }
  }, [playersOpen, session.players]);

  useEffect(() => {
    return () => {
      if (spinTimer.current) window.clearInterval(spinTimer.current);
    };
  }, []);

  const { p1, p2 } = session.total;
  const duelsPlayed = session.history.length;
  const leader: PlayerIndex | null = p1 === p2 ? null : p1 > p2 ? 0 : 1;
  const lastGame = session.history.length ? session.history[session.history.length - 1] : null;
  const lastDef = lastGame ? GAME_BY_ID[lastGame.gameId] : null;

  const status =
    duelsPlayed === 0
      ? 'Nobody has won anything yet. Somebody do something embarrassing.'
      : leader === null
        ? 'Dead even. One of you is going to make it weird.'
        : `${session.players[leader].name} is being unbearable about it. ${session.players[leader === 0 ? 1 : 0].name}, do something.`;

  const stopSpin = () => {
    if (spinTimer.current) {
      window.clearInterval(spinTimer.current);
      spinTimer.current = null;
    }
  };

  const runRoulette = () => {
    stopSpin();
    const recent = lastGame?.gameId;
    const pool = GAMES.filter((g) => g.id !== recent);
    const chosen = pick(pool.length ? pool : GAMES);
    const pickedIndex = GAMES.findIndex((g) => g.id === chosen.id);
    const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reduce) {
      setRoulette({ open: true, phase: 'done', index: pickedIndex, picked: chosen.id });
      sfx('sparkle');
      triggerHaptic(18);
      return;
    }

    setRoulette({
      open: true,
      phase: 'spinning',
      index: Math.floor(Math.random() * GAMES.length),
      picked: chosen.id,
    });
    unlockAudio();
    triggerHaptic(10);

    let ticks = 0;
    const totalTicks = 15;
    spinTimer.current = window.setInterval(() => {
      ticks += 1;
      if (ticks >= totalTicks) {
        stopSpin();
        setRoulette({ open: true, phase: 'done', index: pickedIndex, picked: chosen.id });
        sfx('sparkle');
        triggerHaptic(22);
      } else {
        setRoulette((r) => ({ ...r, index: (r.index + 1 + Math.floor(Math.random() * 3)) % GAMES.length }));
        sfx('dial', { pitch: 0.9 + Math.min(ticks, 12) * 0.03 });
      }
    }, 80);
  };

  const closeRoulette = () => {
    stopSpin();
    setRoulette((r) => ({ ...r, open: false }));
  };

  const savePlayers = () => {
    onSaveNames([
      { name: sanitizeName(editP1) || 'Pip' },
      { name: sanitizeName(editP2) || 'Lulu' },
    ]);
    setPlayersOpen(false);
  };

  const scrollToHow = () => {
    document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Swipe-back / hardware back closes an open overlay before leaving Home.
  useEffect(() => {
    const onBack = (e: Event) => {
      if (roulette.open) {
        if (spinTimer.current) window.clearInterval(spinTimer.current);
        spinTimer.current = null;
        setRoulette((r) => ({ ...r, open: false }));
        e.preventDefault();
        return;
      }
      if (playersOpen) {
        setPlayersOpen(false);
        e.preventDefault();
        return;
      }
      if (resetOpen) {
        setResetOpen(false);
        e.preventDefault();
      }
    };
    window.addEventListener('squabble:back', onBack);
    return () => window.removeEventListener('squabble:back', onBack);
  }, [roulette.open, playersOpen, resetOpen]);

  const rouletteDef = GAMES[roulette.index];

  return (
    <div className="home">
      <div className="home__aurora" aria-hidden />
      <div className="home__bubbles" aria-hidden>
        <i />
        <i />
        <i />
        <i />
      </div>

      <header className="home-nav">
        <div className="brand">
          <BrandMark size={42} />
          <div className="brand__text">
            <span className="brand__word">SQUABBLE</span>
            <span className="brand__tag">A war of words for two</span>
          </div>
        </div>
        <div className="home-nav__right">
          <div
            className="nav-score"
            aria-label={`Tonight's score: ${session.players[0].name} ${p1}, ${session.players[1].name} ${p2}`}
          >
            <span className="nav-score__side nav-score__side--0">
              <span className="nav-score__blob">
                <Blob index={0} />
              </span>
              <strong>{p1}</strong>
            </span>
            <span className="nav-score__vs">vs</span>
            <span className="nav-score__side nav-score__side--1">
              <strong>{p2}</strong>
              <span className="nav-score__blob">
                <Blob index={1} />
              </span>
            </span>
          </div>
          <AudioButton className="audio-btn--nav" />
          <button
            type="button"
            className="icon-btn icon-btn--glass"
            onClick={() => setPlayersOpen(true)}
            aria-label="Edit players, sound and tonight's score"
          >
            <IconUsers size={20} />
          </button>
        </div>
      </header>

      <main className="home__main">
        <section className="home-hero">
          <div className="home-hero__copy">
            <div className="home-hero__topline">
              <div className="pill pill--pink">
                <IconSparkle size={14} /> Tonight’s main event
              </div>
              <AudioButton className="audio-btn--hero" />
            </div>
            <h1 className="home-hero__title">
              Choose your <span className="txt-sun">chaos.</span>
            </h1>
            <p className="home-hero__lede">
              Eight ridiculous word duels, one long-suffering phone, and two players who really
              should know better. Pick a pod, skim the rules and start something.
            </p>
            <div className="home-hero__actions">
              <Button variant="accent" size="lg" onClick={runRoulette} icon={<IconShuffle size={20} />}>
                Surprise me
              </Button>
              <Button variant="ghost" size="lg" onClick={scrollToHow} iconRight={<IconArrowRight size={19} />}>
                How it works
              </Button>
            </div>
            <BlobFaceOff className="blob-faceoff--hero" />
          </div>

          <aside className="arena-card" aria-label="Tonight's scoreboard">
            <div className="arena-card__head">
              <span className="eyebrow eyebrow--light">
                <IconSparkle size={13} /> Tonight’s scoreboard
              </span>
              <span className="arena-card__count">
                {duelsPlayed === 0 ? 'Fresh meat' : pluralize(duelsPlayed, 'duel')}
              </span>
            </div>

            <div className="arena-card__players">
              {([0, 1] as PlayerIndex[]).map((i) => {
                const score = i === 0 ? p1 : p2;
                const name = session.players[i].name;
                const isLeader = leader === i;
                const mood: BlobMood =
                  leader === null ? (duelsPlayed > 0 ? 'smug' : 'chill') : isLeader ? 'smug' : 'sore';
                return (
                  <div key={i} className={`arena-player arena-player--${i} ${isLeader ? 'is-leading' : ''}`}>
                    {isLeader && (
                      <span className="arena-player__crown" aria-label="Current leader">
                        <IconTrophy size={17} />
                      </span>
                    )}
                    <Blob index={i} mood={mood} size={94} bounce={isLeader} />
                    <span className="arena-player__name">{name}</span>
                    <span className="arena-player__score" key={score}>
                      {score}
                    </span>
                    <span className="arena-player__tag">
                      {isLeader
                        ? 'Currently gloating'
                        : leader === null
                          ? duelsPlayed === 0
                            ? 'Ready to rumble'
                            : 'Dead even'
                          : 'Plotting revenge'}
                    </span>
                  </div>
                );
              })}
              <div className="arena-vs" aria-hidden>
                <span>vs</span>
              </div>
            </div>

            <p className="arena-card__status">{status}</p>

            {lastGame && lastDef && (
              <div className="arena-card__last">
                <span className="arena-card__last-label">Last up</span>
                <span className="arena-card__last-text">
                  {lastDef.title} · {lastGame.p1}–{lastGame.p2}
                </span>
              </div>
            )}

            <div className="arena-card__foot">
              <span className="arena-card__motto">No prizes. Just bragging rights.</span>
              {duelsPlayed > 0 && (
                <button type="button" className="text-btn" onClick={() => setResetOpen(true)}>
                  <IconReset size={14} /> Reset score
                </button>
              )}
            </div>
          </aside>
        </section>

        <section className="duels" id="duels">
          <div className="duels__head">
            <div>
              <div className="pill pill--lime">
                <IconBolt size={14} /> The lineup
              </div>
              <h2 className="section-title">
                Pick your <span className="txt-pink">poison.</span>
              </h2>
            </div>
            <p className="duels__sub">
              Each pod is a full match. Play one and call it a night, or mash them together and
              crown a champion. Tap one to see the rules.
            </p>
          </div>

          <div className="game-grid">
            {GAMES.map((game, index) => (
              <button
                key={game.id}
                type="button"
                className="game-card"
                style={{ ...cardStyle(game), '--i': index } as CSSProperties}
                onClick={() => onSelectGame(game.id)}
                aria-label={`${game.title}: ${game.hook}`}
              >
                <span className="game-card__shine" aria-hidden />
                <span className="game-card__top">
                  <span className="game-card__num">{game.number}</span>
                  <span className="game-card__glyph">
                    <GameGlyph id={game.id} size={70} />
                  </span>
                </span>
                <span className="game-card__kicker">
                  {game.kicker} · {game.vibe}
                </span>
                <span className="game-card__title">{game.title}</span>
                <span className="game-card__hook">{game.hook}</span>
                <span className="game-card__foot">
                  <span className="game-card__meta-stack">
                    <span className="game-card__meta">
                      <IconClock size={13} /> {game.minutes}
                    </span>
                    <span className="game-card__meta">
                      <IconPhone size={13} /> {game.phoneRole}
                    </span>
                  </span>
                  <span className="game-card__go" aria-hidden>
                    <IconArrowRight size={18} />
                  </span>
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="how" id="how-it-works">
          <div className="how__intro">
            <span className="pill pill--ink">
              <IconBolt size={14} /> House rules
            </span>
            <h2 className="how__title">
              The phone is the <span className="how__highlight">arena.</span>
              <br />
              The grudges are yours.
            </h2>
            <p className="how__lede">
              Squabble is built for two rivals sharing one screen. It deals the words, checks the answers,
              runs the clocks and keeps score — while you type, shout, bluff and argue over every point.
            </p>
          </div>

          <div className="how__steps">
            <article className="how-step">
              <span className="how-step__num">1</span>
              <Blob index={0} mood="smug" className="how-step__blob" />
              <h3>Pick a duel</h3>
              <p>Eight games with eight flavours of chaos. Skim the rules, agree on terms, start bragging early.</p>
            </article>
            <article className="how-step">
              <span className="how-step__num">2</span>
              <Blob index={1} mood="think" className="how-step__blob" />
              <h3>Tap, type, argue</h3>
              <p>Type missing links, trace letter chains, slide the dial or forge a believable lie. Pass the phone only when the game says so.</p>
            </article>
            <article className="how-step">
              <span className="how-step__num">3</span>
              <Blob index={0} mood="happy" className="how-step__blob" />
              <h3>Tap. Gloat. Repeat.</h3>
              <p>Tap who won, watch the scoreboard update, and prepare a victory speech that makes it worse.</p>
            </article>
          </div>

          <div className="how__promise">
            <span>No sign-ups</span>
            <span>No Wi-Fi needed</span>
            <span>No notifications</span>
            <span>No ads</span>
            <span>No mercy</span>
          </div>
        </section>
      </main>

      <footer className="home-foot">
        <div className="brand brand--small">
          <BrandMark size={30} />
          <span className="brand__word">SQUABBLE</span>
        </div>
        <span>A war of words for two · typed, tapped and shouted</span>
        <span>v1.2.2 · eight duels, one phone</span>
      </footer>

      {/* ---------- Duel-o-matic 3000 ---------- */}
      <Dialog open={roulette.open} onClose={closeRoulette} eyebrow="The Duel-o-matic 3000" title={roulette.phase === 'spinning' ? 'Consulting the chaos…' : 'Your fate is sealed.'}>
        <div className={`roulette ${roulette.phase === 'done' ? 'is-done' : 'is-spinning'}`}>
          <Confetti fire={roulette.phase === 'done' && roulette.open ? 1 : 0} pieces={26} />
          <div className="roulette__stage" style={cardStyle(rouletteDef)}>
            <span className="roulette__glyph">
              <GameGlyph id={rouletteDef.id} size={104} />
            </span>
            <span className="roulette__tag">
              {roulette.phase === 'spinning' ? 'Shuffling…' : `${rouletteDef.number} · ${rouletteDef.kicker}`}
            </span>
            <strong className="roulette__title">{rouletteDef.title}</strong>
            {roulette.phase === 'done' && <p className="roulette__hook">{rouletteDef.hook}</p>}
          </div>
          {roulette.phase === 'done' && roulette.picked ? (
            <div className="roulette__actions">
              <Button variant="secondary" onClick={runRoulette} icon={<IconShuffle size={17} />}>
                Spin again
              </Button>
              <Button
                variant="accent"
                size="lg"
                onClick={() => {
                  const id = roulette.picked;
                  if (!id) return;
                  closeRoulette();
                  onSelectGame(id);
                }}
                iconRight={<IconArrowRight size={20} />}
              >
                Let’s go
              </Button>
            </div>
          ) : (
            <p className="roulette__hint">No take-backs. Probably.</p>
          )}
        </div>
      </Dialog>

      {/* ---------- Players & score ---------- */}
      <Dialog
        open={playersOpen}
        onClose={() => setPlayersOpen(false)}
        eyebrow="The contenders"
        title="Who’s squabbling?"
        actions={
          <>
            <Button variant="secondary" onClick={() => setPlayersOpen(false)}>
              Never mind
            </Button>
            <Button variant="accent" onClick={savePlayers}>
              Save players
            </Button>
          </>
        }
      >
        <div className="dialog-players">
          <label className="dialog-player dialog-player--0">
            <span className="dialog-player__blob">
              <Blob index={0} mood="smug" />
            </span>
            <span className="setup-player__label">Pink corner</span>
            <input
              className="dialog-input"
              value={editP1}
              onChange={(e) => setEditP1(e.target.value)}
              maxLength={14}
              autoComplete="off"
              spellCheck={false}
            />
          </label>
          <label className="dialog-player dialog-player--1">
            <span className="dialog-player__blob">
              <Blob index={1} mood="hyped" />
            </span>
            <span className="setup-player__label">Lime corner</span>
            <input
              className="dialog-input"
              value={editP2}
              onChange={(e) => setEditP2(e.target.value)}
              maxLength={14}
              autoComplete="off"
              spellCheck={false}
            />
          </label>
        </div>
        <p className="dialog-hint">
          Renaming mid-argument is allowed. Scores stick to the colour corners, not the names.
        </p>
        <div className="dialog-sound">
          <span className="dialog-sound__label">Sound &amp; feel</span>
          <AudioSettings />
        </div>
      </Dialog>

      <Dialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        eyebrow="Fresh slate"
        title="Wipe tonight’s score?"
        actions={
          <>
            <Button variant="secondary" onClick={() => setResetOpen(false)}>
              Keep gloating
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                onResetTonight();
                setResetOpen(false);
              }}
            >
              Wipe it
            </Button>
          </>
        }
      >
        <p className="dialog-copy">
          Every point, every result and every shred of bragging rights disappears. Your names — and
          your rivalry — stay.
        </p>
      </Dialog>
    </div>
  );
}
