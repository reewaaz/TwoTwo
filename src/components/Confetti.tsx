import { useMemo, type CSSProperties } from 'react';

const COLORS = ['#FF4FA8', '#B8FF3D', '#FFD43B', '#2EE6D6', '#9B6CFF', '#FF8A3D', '#FFF8F2', '#FF6FA5'];

interface Props {
  /** Increment to fire a fresh burst. 0 renders nothing. */
  fire: number;
  pieces?: number;
}

/** Lightweight CSS confetti. Remounts on every `fire` change. */
export function Confetti({ fire, pieces = 28 }: Props) {
  const bits = useMemo(
    () =>
      Array.from({ length: pieces }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.25,
        duration: 1.1 + Math.random() * 0.8,
        color: COLORS[i % COLORS.length],
        width: 7 + Math.random() * 8,
        height: 10 + Math.random() * 10,
        round: i % 4 === 0,
        drift: -40 + Math.random() * 80,
      })),
    [fire, pieces],
  );

  if (!fire) return null;
  return (
    <div className="confetti" key={fire} aria-hidden>
      {bits.map((b) => (
        <span
          key={b.id}
          className="confetti__bit"
          style={
            {
              left: `${b.left}%`,
              width: b.width,
              height: b.round ? b.width : b.height,
              borderRadius: b.round ? '50%' : 2,
              background: b.color,
              animationDelay: `${b.delay}s`,
              animationDuration: `${b.duration}s`,
              '--drift': `${b.drift}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
