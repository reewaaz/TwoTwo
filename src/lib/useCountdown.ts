import { useEffect, useRef, useState } from 'react';

/**
 * Timestamp-based countdown. Keeps accurate time even if the tab is throttled.
 * Returns the remaining seconds as a float (updates ~10x per second).
 *
 * The timer starts whenever `running` is true and restarts whenever `running`
 * flips to true or `resetKey` changes. When `running` is false it rests at
 * `durationSeconds`.
 */
export function useCountdown(
  durationSeconds: number,
  running: boolean,
  onExpire?: () => void,
  resetKey?: string | number,
): { remaining: number; progress: number } {
  const [remaining, setRemaining] = useState(durationSeconds);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  useEffect(() => {
    if (!running) {
      setRemaining(durationSeconds);
      return;
    }
    const endAt = performance.now() + durationSeconds * 1000;
    let expired = false;
    setRemaining(durationSeconds);

    const update = () => {
      const left = Math.max(0, (endAt - performance.now()) / 1000);
      setRemaining(left);
      if (left <= 0 && !expired) {
        expired = true;
        onExpireRef.current?.();
      }
    };
    update();
    const timer = window.setInterval(update, 100);
    return () => window.clearInterval(timer);
  }, [running, durationSeconds, resetKey]);

  const progress = durationSeconds > 0 ? Math.max(0, Math.min(1, remaining / durationSeconds)) : 0;
  return { remaining, progress };
}

export function secondsLabel(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  if (s >= 60) {
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, '0')}`;
  }
  return String(s);
}
