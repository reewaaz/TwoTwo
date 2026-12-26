import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as NativeApp } from '@capacitor/app';
import { GAME_BY_ID, GAME_IDS } from './data/games';
import type { GameId, Score, SessionState } from './lib/types';
import { uid } from './lib/random';
import { loadSession, saveSession } from './lib/storage';
import { installGlobalAudio, setMusicMode, unlockAudio } from './lib/audio';
import { WelcomeScreen } from './screens/WelcomeScreen';
import { HomeScreen } from './screens/HomeScreen';
import { BriefingScreen } from './screens/BriefingScreen';
import { GamePlay } from './GamePlay';

type Screen =
  | { name: 'welcome' }
  | { name: 'home' }
  | { name: 'briefing'; gameId: GameId }
  | { name: 'play'; gameId: GameId };

function initialState(): { session: SessionState; screen: Screen } {
  const session = loadSession();
  return {
    session,
    screen: session.setupComplete ? { name: 'home' } : { name: 'welcome' },
  };
}

const STARS: Array<{ x: string; y: string; s: number; d: number; dur: number; c: string }> = [
  { x: '6%', y: '14%', s: 5, d: 0, dur: 3.2, c: 'var(--sun)' },
  { x: '16%', y: '72%', s: 4, d: 1.1, dur: 4.1, c: 'var(--pink)' },
  { x: '24%', y: '34%', s: 3, d: 0.6, dur: 3.6, c: 'var(--white)' },
  { x: '33%', y: '86%', s: 4, d: 1.8, dur: 4.4, c: 'var(--aqua)' },
  { x: '42%', y: '9%', s: 4, d: 0.3, dur: 3.0, c: 'var(--white)' },
  { x: '51%', y: '62%', s: 3, d: 2.4, dur: 4.8, c: 'var(--lime)' },
  { x: '59%', y: '24%', s: 5, d: 0.9, dur: 3.8, c: 'var(--sun)' },
  { x: '67%', y: '80%', s: 3, d: 1.5, dur: 4.2, c: 'var(--pink)' },
  { x: '74%', y: '12%', s: 4, d: 2.0, dur: 3.5, c: 'var(--white)' },
  { x: '82%', y: '48%', s: 5, d: 0.4, dur: 4.6, c: 'var(--aqua)' },
  { x: '89%', y: '76%', s: 4, d: 1.2, dur: 3.4, c: 'var(--sun)' },
  { x: '94%', y: '22%', s: 3, d: 2.7, dur: 4.0, c: 'var(--pink)' },
  { x: '11%', y: '44%', s: 3, d: 2.2, dur: 3.9, c: 'var(--lime)' },
  { x: '71%', y: '58%', s: 3, d: 0.8, dur: 4.3, c: 'var(--white)' },
];

export default function App() {
  const [boot] = useState(initialState);
  const [session, setSession] = useState<SessionState>(boot.session);
  const [screen, setScreen] = useState<Screen>(boot.screen);
  const sessionRef = useRef(session);
  sessionRef.current = session;
  const screenRef = useRef(screen);
  screenRef.current = screen;
  const goHomeRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    saveSession(session);
  }, [session]);

  useEffect(() => {
    installGlobalAudio();
  }, []);

  useEffect(() => {
    setMusicMode(screen.name === 'play' ? 'game' : 'menu');
  }, [screen.name]);

  const scrollTop = () => window.scrollTo(0, 0);

  const push = (next: Screen) => {
    window.history.pushState({ squabble: true, screen: next }, '');
    setScreen(next);
    scrollTop();
  };

  const replace = (next: Screen) => {
    window.history.replaceState({ squabble: true, screen: next }, '');
    setScreen(next);
    scrollTop();
  };
  goHomeRef.current = () => replace({ name: 'home' });

  useEffect(() => {
    window.history.replaceState({ squabble: true, screen: boot.screen }, '');
    const onPop = (e: PopStateEvent) => {
      const state = e.state as { squabble?: boolean; screen?: Screen } | null;
      let next: Screen = state?.squabble && state.screen ? state.screen : { name: 'home' };
      if (!sessionRef.current.setupComplete) next = { name: 'welcome' };
      else if (next.name === 'welcome') next = { name: 'home' };
      setScreen(next);
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Android hardware/gesture back (edge swipes).
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let disposed = false;
    let handle: { remove: () => Promise<void> } | undefined;

    NativeApp.addListener('backButton', () => {
      unlockAudio();
      // Let an open dialog, game or settings sheet consume the back gesture first.
      const ev = new CustomEvent('squabble:back', { cancelable: true });
      const consumed = !window.dispatchEvent(ev);
      if (consumed) return;

      const current = screenRef.current;
      if (current.name === 'briefing') {
        goHomeRef.current();
        return;
      }
      if (current.name === 'play') {
        goHomeRef.current();
        return;
      }
      // Home / welcome: tuck the app away like a home button press.
      NativeApp.minimizeApp().catch(() => undefined);
    })
      .then((h) => {
        if (disposed) h.remove().catch(() => undefined);
        else handle = h;
      })
      .catch(() => undefined);

    return () => {
      disposed = true;
      handle?.remove().catch(() => undefined);
    };
  }, []);

  const completeSetup = (names: [string, string]) => {
    unlockAudio();
    setSession({
      players: [{ name: names[0] }, { name: names[1] }],
      total: { p1: 0, p2: 0 },
      history: [],
      setupComplete: true,
    });
    replace({ name: 'home' });
  };

  const openBriefing = (gameId: GameId) => {
    push({ name: 'briefing', gameId });
  };

  const startGame = (gameId: GameId) => {
    push({ name: 'play', gameId });
  };

  const recordScore = (gameId: GameId, score: Score) => {
    setSession((prev) => ({
      ...prev,
      total: {
        p1: prev.total.p1 + score.p1,
        p2: prev.total.p2 + score.p2,
      },
      history: [
        ...prev.history,
        {
          id: uid(),
          gameId,
          p1: score.p1,
          p2: score.p2,
          at: Date.now(),
        },
      ],
    }));
  };

  const saveNames = (players: SessionState['players']) => {
    setSession((prev) => ({ ...prev, players }));
  };

  const resetTonight = () => {
    setSession((prev) => ({ ...prev, total: { p1: 0, p2: 0 }, history: [] }));
  };

  let content: ReactNode;
  let screenKey: string;

  if (screen.name === 'welcome') {
    screenKey = 'welcome';
    content = (
      <WelcomeScreen
        initialPlayers={[session.players[0].name, session.players[1].name]}
        onStart={completeSetup}
      />
    );
  } else if (screen.name === 'home') {
    screenKey = 'home';
    content = (
      <HomeScreen
        session={session}
        onSelectGame={openBriefing}
        onSaveNames={saveNames}
        onResetTonight={resetTonight}
      />
    );
  } else if (screen.name === 'briefing') {
    const game = GAME_BY_ID[screen.gameId] ?? GAME_BY_ID[GAME_IDS[0]];
    screenKey = `briefing-${game.id}`;
    content = (
      <BriefingScreen
        key={game.id}
        game={game}
        players={session.players}
        onBack={() => replace({ name: 'home' })}
        onStart={() => startGame(game.id)}
      />
    );
  } else {
    screenKey = `play-${screen.gameId}`;
    content = (
      <GamePlay
        key={screen.gameId}
        gameId={screen.gameId}
        players={session.players}
        onExit={() => replace({ name: 'home' })}
        onRecord={recordScore}
      />
    );
  }

  return (
    <div className="app-root">
      <div className="app-stars" aria-hidden>
        {STARS.map((s, i) => (
          <i
            key={i}
            style={
              {
                left: s.x,
                top: s.y,
                width: s.s,
                height: s.s,
                background: s.c,
                color: s.c,
                animationDelay: `${s.d}s`,
                animationDuration: `${s.dur}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div className="app-screen" key={screenKey}>
        {content}
      </div>
    </div>
  );
}
