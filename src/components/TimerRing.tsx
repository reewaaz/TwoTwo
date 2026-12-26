import type { ReactNode } from 'react';

interface Props {
  remaining: number;
  total: number;
  size?: number;
  stroke?: number;
  label?: ReactNode;
  /** Show the rounded-up seconds inside the ring by default. */
  showSeconds?: boolean;
  className?: string;
}

export function TimerRing({ remaining, total, size = 92, stroke = 8, label, showSeconds = true, className = '' }: Props) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const progress = Math.max(0, Math.min(1, remaining / total));
  const urgent = remaining <= Math.min(6, total * 0.25) && remaining > 0;
  return (
    <div
      className={`timer-ring ${urgent ? 'is-urgent' : ''} ${className}`}
      style={{ width: size, height: size }}
      role="timer"
      aria-label={`${Math.ceil(remaining)} seconds remaining`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={stroke} opacity={0.14} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - progress)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="timer-ring__center">
        {label ?? (showSeconds ? <span className="timer-ring__num">{Math.ceil(remaining)}</span> : null)}
      </div>
    </div>
  );
}
