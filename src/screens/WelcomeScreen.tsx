import { useState, type FormEvent } from 'react';
import { Blob, BlobFaceOff } from '../components/Blob';
import { AudioButton } from '../components/AudioControls';
import { BrandMark } from '../components/GameGlyph';
import { IconArrowRight, IconBolt, IconSparkle, IconSwap } from '../components/Icons';
import { Button } from '../components/Button';
import { Ticker } from '../components/Ticker';
import { sanitizeName } from '../lib/storage';

interface Props {
  initialPlayers: [string, string];
  onStart: (players: [string, string]) => void;
}

export function WelcomeScreen({ initialPlayers, onStart }: Props) {
  const [p1, setP1] = useState(initialPlayers[0] || 'Pip');
  const [p2, setP2] = useState(initialPlayers[1] || 'Lulu');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onStart([sanitizeName(p1) || 'Pip', sanitizeName(p2) || 'Lulu']);
  };

  const swap = () => {
    setP1(p2);
    setP2(p1);
  };

  return (
    <div className="welcome">
      <div className="welcome__aurora" aria-hidden />
      <div className="welcome__bubbles" aria-hidden>
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>

      <header className="welcome__nav">
        <div className="brand">
          <BrandMark size={44} />
          <div className="brand__text">
            <span className="brand__word">SQUABBLE</span>
            <span className="brand__tag">A war of words for two</span>
          </div>
        </div>
        <div className="welcome__nav-right">
          <AudioButton />
          <span className="pill pill--glass welcome__nav-pill">
            <IconSparkle size={14} /> 8 games · 1 phone
          </span>
        </div>
      </header>

      <main className="welcome__main">
        <section className="welcome__hero">
          <div className="pill pill--sun welcome__kicker">
            <IconSparkle size={14} /> Two players. One phone. Zero chill.
          </div>
          <h1 className="welcome__title">
            Big mouths.
            <br />
            <span className="txt-pink">Bigger</span> <span className="txt-lime">egos.</span>
          </h1>
          <p className="welcome__lede">
            Eight ridiculous word duels for you and your favourite rival. The phone runs the show —
            you bring the typing, the bluffing, the banter and the sore-loser face.
          </p>
          <div className="welcome__chips">
            <span className="chip chip--glass">8 chaotic duels</span>
            <span className="chip chip--glass">~5 mins each</span>
            <span className="chip chip--glass">Typing, tapping, shouting</span>
          </div>

          <div className="welcome__mascots">
            <div className="speech-bubble speech-bubble--0">You’re going <em>down</em>.</div>
            <div className="speech-bubble speech-bubble--1">Not if I <em>word</em> you first.</div>
            <BlobFaceOff />
          </div>
        </section>

        <section className="welcome__setup">
          <form className="setup-card" onSubmit={submit}>
            <div className="setup-card__top">
              <span className="eyebrow">Tonight’s contenders</span>
              <span className="setup-card__badge">2 players · 1 phone</span>
            </div>
            <h2 className="setup-card__title">
              Who’s <span className="txt-lime">squabbling?</span>
            </h2>

            <div className="setup-players">
              <label className="setup-player setup-player--0">
                <span className="setup-player__blob">
                  <Blob index={0} mood="smug" bounce />
                </span>
                <span className="setup-player__label">Pink corner</span>
                <input
                  className="setup-input"
                  value={p1}
                  onChange={(e) => setP1(e.target.value)}
                  maxLength={14}
                  placeholder="Pip"
                  autoComplete="off"
                  spellCheck={false}
                  aria-label="Pink player name"
                />
              </label>

              <div className="setup-vs" aria-hidden>
                <IconBolt size={24} />
                <span>vs</span>
              </div>

              <label className="setup-player setup-player--1">
                <span className="setup-player__blob">
                  <Blob index={1} mood="hyped" bounce />
                </span>
                <span className="setup-player__label">Lime corner</span>
                <input
                  className="setup-input"
                  value={p2}
                  onChange={(e) => setP2(e.target.value)}
                  maxLength={14}
                  placeholder="Lulu"
                  autoComplete="off"
                  spellCheck={false}
                  aria-label="Lime player name"
                />
              </label>
            </div>

            <Button type="submit" variant="accent" size="lg" full iconRight={<IconArrowRight size={22} />}>
              Let’s squabble
            </Button>
            <div className="setup-card__foot">
              <button type="button" className="setup-swap" onClick={swap}>
                <IconSwap size={15} /> Swap corners
              </button>
              <span className="setup-card__fine">No sign-ups. No Wi-Fi. No dignity left behind.</span>
            </div>
          </form>
        </section>
      </main>

      <footer className="welcome__ribbon">
        <Ticker
          tone="sun"
          items={[
            'MISSING LINKS',
            'HIDDEN GROUPS',
            'SHAMELESS BLUFFING',
            'ONE-LETTER WARS',
            'SPECTRUM WARS',
            'NO MERCY',
          ]}
        />
      </footer>
    </div>
  );
}
