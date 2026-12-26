import { useEffect, useRef, useState, type ReactElement } from 'react';
import { GAME_BY_ID } from './data/games';
import type { GameComponentProps, GameId, Player, Score } from './lib/types';
import { setMusicMode, sfx } from './lib/audio';
import { AudioSettings } from './components/AudioControls';
import { Button } from './components/Button';
import { Dialog } from './components/Dialog';
import { ResultScreen } from './components/ResultScreen';
import { MissingLink } from './games/MissingLink';
import { PlotTwist } from './games/PlotTwist';
import { Morph } from './games/Morph';
import { StraightFace } from './games/StraightFace';
import { Forbidden } from './games/Forbidden';
import { ReadMyMind } from './games/ReadMyMind';
import { LetterGrab } from './games/LetterGrab';
import { Frequency } from './games/Frequency';

interface Props {
  gameId: GameId;
  players: [Player, Player];
  onExit: () => void;
  onRecord: (gameId: GameId, score: Score) => void;
}

export function GamePlay({ gameId, players, onExit, onRecord }: Props) {
  const game = GAME_BY_ID[gameId];
  const [runId, setRunId] = useState(0);
  const [result, setResult] = useState<Score | null>(null);
  const [confirmQuit, setConfirmQuit] = useState(false);
  const recordedRef = useRef(false);

  const finish = (score: Score) => {
    if (recordedRef.current) return;
    recordedRef.current = true;
    onRecord(gameId, score);
    setResult(score);
    setMusicMode('result');
    sfx(score.p1 === score.p2 ? 'draw' : 'bigwin');
    window.scrollTo(0, 0);
  };

  const rematch = () => {
    recordedRef.current = false;
    setResult(null);
    setMusicMode('game');
    setRunId((n) => n + 1);
    window.scrollTo(0, 0);
  };

  // Swipe-back / hardware back: close the quit dialog, leave the results page,
  // or ask before abandoning an in-progress duel.
  useEffect(() => {
    const onBack = (e: Event) => {
      if (confirmQuit) {
        setConfirmQuit(false);
        e.preventDefault();
        return;
      }
      if (result) {
        e.preventDefault();
        onExit();
        return;
      }
      e.preventDefault();
      setConfirmQuit(true);
    };
    window.addEventListener('squabble:back', onBack);
    return () => window.removeEventListener('squabble:back', onBack);
  }, [confirmQuit, result, onExit]);

  if (result) {
    return (
      <ResultScreen
        game={game}
        players={players}
        result={result}
        onRematch={rematch}
        onHome={onExit}
      />
    );
  }

  const common: GameComponentProps = {
    players,
    onFinish: finish,
    onQuit: () => setConfirmQuit(true),
  };

  const renderGame = (): ReactElement => {
    switch (gameId) {
      case 'missing-link':
        return <MissingLink key={runId} {...common} />;
      case 'plot-twist':
        return <PlotTwist key={runId} {...common} />;
      case 'morph':
        return <Morph key={runId} {...common} />;
      case 'straight-face':
        return <StraightFace key={runId} {...common} />;
      case 'forbidden':
        return <Forbidden key={runId} {...common} />;
      case 'read-my-mind':
        return <ReadMyMind key={runId} {...common} />;
      case 'letter-grab':
        return <LetterGrab key={runId} {...common} />;
      case 'frequency':
        return <Frequency key={runId} {...common} />;
    }
  };

  return (
    <>
      {renderGame()}
      <Dialog
        open={confirmQuit}
        onClose={() => setConfirmQuit(false)}
        eyebrow="Running away?"
        title="Quit this squabble?"
        actions={
          <>
            <Button variant="secondary" onClick={() => setConfirmQuit(false)}>
              Keep squabbling
            </Button>
            <Button variant="accent" onClick={onExit}>
              Quit duel
            </Button>
          </>
        }
      >
        <p className="dialog-copy">
          This match won’t count toward tonight’s score. Your rival will pretend not to be delighted.
        </p>
        <div className="dialog-sound">
          <span className="dialog-sound__label">Sound &amp; feel</span>
          <AudioSettings />
        </div>
      </Dialog>
    </>
  );
}
