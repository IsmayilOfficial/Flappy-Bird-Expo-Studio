import { useCallback, useEffect, useState } from 'react';
import { GameStage } from './components/GameStage';
import { PHYSICS_PRESETS } from './types/game';

const BEST_SCORE_KEY = 'flappy_expo_best_score_v1';

export default function App() {
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(BEST_SCORE_KEY);
      return saved ? Math.max(0, parseInt(saved, 10) || 0) : 0;
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(BEST_SCORE_KEY, String(bestScore));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [bestScore]);

  const handleRunFinished = useCallback((score: number) => {
    setBestScore((prev) => Math.max(prev, score));
  }, []);

  return (
    <main className="h-dvh w-screen overflow-hidden bg-[#38BDF8]">
      <GameStage
        physics={PHYSICS_PRESETS.classic.config}
        bestScore={bestScore}
        onRunFinished={handleRunFinished}
      />
    </main>
  );
}
