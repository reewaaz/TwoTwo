import { useEffect, useRef, useState } from 'react';
import { GAME_BY_ID, GAME_IDS } from './data/games';
import type { GameId, Score, SessionState } from './lib/types';
import { uid } from './lib/random';
import { loadSession, saveSession } from './lib/storage';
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

export default function App() {
  const [boot] = useState(initialState);
  const [session, setSession] = useState<SessionState>(boot.session);
  const [screen, setScreen] = useState<Screen>(boot.screen);
  const sessionRef = useRef(session);
  sessionRef.current = session;

  useEffect(() => {
    saveSession(session);
  }, [session]);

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

  const completeSetup = (names: [string, string]) => {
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

  if (screen.name === 'welcome') {
    return (
      <WelcomeScreen
        initialPlayers={[session.players[0].name, session.players[1].name]}
        onStart={completeSetup}
      />
    );
  }

  if (screen.name === 'home') {
    return (
      <HomeScreen
        session={session}
        onSelectGame={openBriefing}
        onSaveNames={saveNames}
        onResetTonight={resetTonight}
      />
    );
  }

  if (screen.name === 'briefing') {
    const game = GAME_BY_ID[screen.gameId] ?? GAME_BY_ID[GAME_IDS[0]];
    return (
      <BriefingScreen
        key={game.id}
        game={game}
        players={session.players}
        onBack={() => replace({ name: 'home' })}
        onStart={() => startGame(game.id)}
      />
    );
  }

  return (
    <GamePlay
      key={screen.gameId}
      gameId={screen.gameId}
      players={session.players}
      onExit={() => replace({ name: 'home' })}
      onRecord={recordScore}
    />
  );
}
