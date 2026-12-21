import {
  MEDAL_TIERS,
  MedalId,
  PARROT_SKINS,
  ParrotSkinId,
  SavedProgress,
  isSkinUnlocked,
} from '../types/game';

const PROGRESS_KEY = 'flappy_papugai_progress_v1';
const LEGACY_BEST_KEY = 'flappy_expo_best_score_v1';

const DEFAULT_PROGRESS: SavedProgress = {
  bestScore: 0,
  totalFruits: 0,
  bestStreak: 0,
  selectedSkin: 'scarlet',
  equippedHat: 'none',
  equippedGlasses: 'none',
  equippedPet: 'none',
  unlockedHats: ['none'],
  unlockedGlasses: ['none'],
  unlockedPets: ['none'],
  unlockedMedals: [],
  highScores: [],
};

export function loadProgress(): SavedProgress {
  if (typeof window === 'undefined') {
    return DEFAULT_PROGRESS;
  }
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedProgress>;
      const validSkin = PARROT_SKINS.some((s) => s.id === parsed.selectedSkin)
        ? (parsed.selectedSkin as ParrotSkinId)
        : 'scarlet';
      return {
        bestScore: Math.max(0, Number(parsed.bestScore) || 0),
        totalFruits: Math.max(0, Number(parsed.totalFruits) || 0),
        bestStreak: Math.max(0, Number(parsed.bestStreak) || 0),
        selectedSkin: validSkin,
        equippedHat: (parsed.equippedHat as SavedProgress['equippedHat']) || 'none',
        equippedGlasses: (parsed.equippedGlasses as SavedProgress['equippedGlasses']) || 'none',
        equippedPet: (parsed.equippedPet as SavedProgress['equippedPet']) || 'none',
        unlockedHats: Array.isArray(parsed.unlockedHats) ? parsed.unlockedHats : ['none'],
        unlockedGlasses: Array.isArray(parsed.unlockedGlasses) ? parsed.unlockedGlasses : ['none'],
        unlockedPets: Array.isArray(parsed.unlockedPets) ? parsed.unlockedPets : ['none'],
        unlockedMedals: Array.isArray(parsed.unlockedMedals)
          ? (parsed.unlockedMedals.filter((m) =>
              MEDAL_TIERS.some((t) => t.id === m)
            ) as MedalId[])
          : [],
        highScores: Array.isArray(parsed.highScores)
          ? parsed.highScores.slice(0, 5)
          : [],
        dailyChallengeDate: parsed.dailyChallengeDate,
        dailyChallengeScore: parsed.dailyChallengeScore,
      };
    }

    const legacyBest = parseInt(localStorage.getItem(LEGACY_BEST_KEY) || '0', 10);
    if (legacyBest > 0) {
      const unlockedMedals = MEDAL_TIERS.filter((m) => legacyBest >= m.minScore).map(
        (m) => m.id
      );
      return {
        ...DEFAULT_PROGRESS,
        bestScore: legacyBest,
        unlockedMedals,
      };
    }
  } catch {
    // Ignore storage read errors in restricted environments
  }
  return DEFAULT_PROGRESS;
}

export function saveProgress(progress: SavedProgress): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage write errors
  }
}

export function getNewlyUnlockedSkins(
  prevBest: number,
  prevFruits: number,
  nextBest: number,
  nextFruits: number
): ParrotSkinId[] {
  return PARROT_SKINS.filter(
    (skin) =>
      !isSkinUnlocked(skin, prevBest, prevFruits) &&
      isSkinUnlocked(skin, nextBest, nextFruits)
  ).map((s) => s.id);
}
