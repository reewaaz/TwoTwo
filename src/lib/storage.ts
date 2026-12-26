import type { SessionState } from './types';

const STORAGE_KEY = 'squabble.session.v1';

export const DEFAULT_SESSION: SessionState = {
  players: [{ name: 'Pip' }, { name: 'Lulu' }],
  total: { p1: 0, p2: 0 },
  history: [],
  setupComplete: false,
};

export function loadSession(): SessionState {
  if (typeof window === 'undefined') return DEFAULT_SESSION;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SESSION;
    const parsed = JSON.parse(raw) as Partial<SessionState>;
    const players: [Player, Player] = [
      { name: sanitizeName(parsed.players?.[0]?.name) || DEFAULT_SESSION.players[0].name },
      { name: sanitizeName(parsed.players?.[1]?.name) || DEFAULT_SESSION.players[1].name },
    ];
    return {
      players,
      total: {
        p1: Number.isFinite(parsed.total?.p1) ? Number(parsed.total?.p1) : 0,
        p2: Number.isFinite(parsed.total?.p2) ? Number(parsed.total?.p2) : 0,
      },
      history: Array.isArray(parsed.history) ? parsed.history : [],
      setupComplete: Boolean(parsed.setupComplete),
    };
  } catch {
    return DEFAULT_SESSION;
  }
}

export function saveSession(session: SessionState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Private mode / full storage: the app still works for this session.
  }
}

type Player = { name: string };

export function sanitizeName(name: unknown): string {
  if (typeof name !== 'string') return '';
  return name.replace(/\s+/g, ' ').trim().slice(0, 16);
}
