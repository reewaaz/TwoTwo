import type { CSSProperties } from 'react';
import type { GameDef } from '../data/games';
import type { Player } from '../lib/types';
import { Blob } from '../components/Blob';
import { Button } from '../components/Button';
import { GameGlyph } from '../components/GameGlyph';
import { PlayerChip } from '../components/GameFrame';
import {
  IconArrowLeft,
  IconArrowRight,
  IconBolt,
  IconClock,
  IconPhone,
  IconSparkle,
  IconTrophy,
} from '../components/Icons';

interface Props {
  game: GameDef;
  players: [Player, Player];
  onBack: () => void;
  onStart: () => void;
}

export function BriefingScreen({ game, players, onBack, onStart }: Props) {
  const style = {
    '--accent': game.accent,
    '--accent-2': game.accent2,
    '--glow': game.glow,
    '--on-accent': game.onAccent,
  } as CSSProperties;

  return (
    <div className="briefing" style={style}>
      <div className="briefing__glow" aria-hidden />

      <header className="briefing__nav">
        <button type="button" className="back-btn" onClick={onBack}>
          <IconArrowLeft size={18} /> The lineup
        </button>
        <span className="pill pill--glass">
          Duel {game.number} <span className="briefing__nav-slash">/</span> 08
        </span>
      </header>

      <main className="briefing__main briefing__main--short">
        <section className="briefing-hero briefing-hero--short">
          <div className="briefing-hero__copy">
            <div className="briefing-hero__pills">
              <span className="pill pill--ink">
                <IconClock size={14} /> {game.minutes}
              </span>
              <span className="pill pill--ink">
                <IconPhone size={14} /> {game.phoneRole}
              </span>
              <span className="pill pill--ink">
                <IconBolt size={14} /> {game.vibe}
              </span>
            </div>
            <h1 className="briefing-title">{game.title}</h1>
            <p className="briefing-hook">{game.hook}</p>
            <div className="briefing-hero__players">
              <span className="briefing-hero__label">Tonight’s rivals</span>
              <PlayerChip player={players[0]} index={0} size="sm" />
              <span className="briefing-hero__vs">vs</span>
              <PlayerChip player={players[1]} index={1} size="sm" />
            </div>
          </div>
          <div className="briefing-art" aria-hidden>
            <span className="briefing-art__ring" />
            <span className="briefing-art__bubble briefing-art__bubble--a" />
            <span className="briefing-art__bubble briefing-art__bubble--b" />
            <GameGlyph id={game.id} size={132} />
          </div>
        </section>

        <div className="briefing-quick">
          <section className="briefing-steps">
            <div className="section-heading">
              <h2>
                How it <span className="txt-sun">plays</span>
              </h2>
              <span className="section-heading__note">Three steps</span>
            </div>
            <ol className="steps-list">
              {game.steps.map((step, i) => (
                <li className="step-item" key={i}>
                  <span className="step-item__num">{i + 1}</span>
                  <p>{step}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="win-card briefing-win">
            <span className="win-card__icon">
              <IconTrophy size={24} />
            </span>
            <div>
              <div className="eyebrow eyebrow--light">How to win</div>
              <p>{game.win}</p>
            </div>
          </section>
        </div>

        <details className="briefing-more">
          <summary className="briefing-more__summary">
            <span className="briefing-more__icon">
              <IconSparkle size={17} />
            </span>
            <span className="briefing-more__text">
              <strong>Full rules, example &amp; phone’s job</strong>
              <small>House rules · sample round · Phone-o-meter</small>
            </span>
            <span className="briefing-more__chev" aria-hidden />
          </summary>

          <div className="briefing-more__body">
            <div className="briefing-more__grid">
              <div className="briefing-more__col">
                <section className="example-card">
                  <div className="eyebrow eyebrow--light">
                    <IconSparkle size={15} /> {game.example.label}
                  </div>
                  {game.example.lines.map((line, i) => (
                    <p key={i} className={i === 0 ? 'example-card__lead' : 'example-card__body'}>
                      {line}
                    </p>
                  ))}
                </section>

                <section className="rules-card">
                  <div className="eyebrow eyebrow--light">
                    <IconBolt size={15} /> House rules
                  </div>
                  <ul className="rules-list">
                    {game.rules.map((rule, i) => (
                      <li key={i}>
                        <span className="rules-list__bullet">{String(i + 1).padStart(2, '0')}</span>
                        <p>{rule}</p>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>

              <div className="briefing-more__col">
                <section className="phone-card">
                  <div className="phone-card__head">
                    <div>
                      <div className="eyebrow eyebrow--light">The phone’s job</div>
                      <h3>{game.phoneRole}</h3>
                    </div>
                    <span className="phone-card__icon">
                      <IconPhone size={22} />
                    </span>
                  </div>

                  <div className="meter" data-level={game.phoneUse}>
                    <div className="meter__head">
                      <span className="meter__label">Phone-o-meter</span>
                      <strong>{game.phoneVerdict}</strong>
                    </div>
                    <div
                      className="meter__bars"
                      role="img"
                      aria-label={`Phone involvement ${game.phoneUse} out of 5: ${game.phoneVerdict}`}
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <span key={n} className={`meter__bar ${n <= game.phoneUse ? 'is-on' : ''}`}>
                          <IconPhone size={15} />
                        </span>
                      ))}
                    </div>
                    <div className="meter__scale">
                      <span>Mostly down</span>
                      <span>Held for clues</span>
                    </div>
                  </div>

                  <p className="phone-card__summary">{game.phoneSummary}</p>
                  <ul className="phone-card__list">
                    {game.phoneDuties.map((duty, i) => (
                      <li key={i}>
                        <span className="phone-card__tick">✓</span>
                        <span>{duty}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="phone-card__foot">
                    <Blob index={0} mood="happy" size={32} />
                    <span>
                      Everything else? <strong>You two.</strong>
                    </span>
                  </div>
                </section>
              </div>
            </div>
          </div>
        </details>
      </main>

      <div className="briefing-cta">
        <div className="briefing-cta__inner">
          <div className="briefing-cta__players" aria-hidden>
            <Blob index={0} mood="hyped" size={42} />
            <span>vs</span>
            <Blob index={1} mood="hyped" size={42} />
          </div>
          <div className="briefing-cta__copy">
            <span className="briefing-cta__title">
              <span className="briefing-cta__long">Ready to rumble?</span>
              <span className="briefing-cta__short">Let’s go.</span>
            </span>
            <span className="briefing-cta__sub">Phone in the middle. Elbows on the table.</span>
          </div>
          <Button
            variant="accent"
            size="lg"
            className="briefing-cta__btn"
            onClick={onStart}
            iconRight={<IconArrowRight size={20} />}
          >
            Start duel
          </Button>
        </div>
      </div>
    </div>
  );
}
