import { useCallback, useEffect, useState } from 'react';
import { GameStage } from './components/GameStage';
import {
  MEDAL_TIERS,
  PHYSICS_PRESETS,
  ParrotSkinId,
  SavedProgress,
} from './types/game';
import {
  getNewlyUnlockedSkins,
  loadProgress,
  saveProgress,
} from './utils/storage';

export default function App() {
  const [progress, setProgress] = useState<SavedProgress>(() => loadProgress());

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const handleSelectSkin = useCallback((skinId: ParrotSkinId) => {
    setProgress((prev) => ({
      ...prev,
      selectedSkin: skinId,
    }));
  }, []);

  const handleRunFinished = useCallback(
    (score: number, fruitsCollected: number, runBestStreak: number) => {
      const prevBest = progress.bestScore;
      const prevFruits = progress.totalFruits;
      const nextBest = Math.max(prevBest, score);
      const nextFruits = prevFruits + fruitsCollected;
      const isNewBest = score > prevBest;
      const newlyUnlockedSkins = getNewlyUnlockedSkins(
        prevBest,
        prevFruits,
        nextBest,
        nextFruits
      );

      setProgress((prev) => {
        const mergedMedals = new Set(prev.unlockedMedals);
        for (const tier of MEDAL_TIERS) {
          if (score >= tier.minScore) {
            mergedMedals.add(tier.id);
          }
        }

        const nextScores = [
          ...prev.highScores,
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            score,
            fruits: fruitsCollected,
            skin: prev.selectedSkin,
            timestamp: Date.now(),
            bestStreak: runBestStreak,
          },
        ]
          .sort((a, b) => b.score - a.score || b.fruits - a.fruits)
          .slice(0, 5);

        return {
          ...prev,
          bestScore: Math.max(prev.bestScore, score),
          totalFruits: prev.totalFruits + fruitsCollected,
          bestStreak: Math.max(prev.bestStreak, runBestStreak),
          unlockedMedals: Array.from(mergedMedals),
          highScores: nextScores,
        };
      });

      return {
        score,
        fruits: fruitsCollected,
        bestStreak: runBestStreak,
        isNewBest,
        newlyUnlockedSkins,
      };
    },
    [progress.bestScore, progress.totalFruits]
  );

  return (
    <main className="h-dvh w-screen overflow-hidden bg-[#0f2e1f]">
      <GameStage
        physics={PHYSICS_PRESETS.classic.config}
        progress={progress}
        onSelectSkin={handleSelectSkin}
        onRunFinished={handleRunFinished}
      />
    </main>
  );
}
