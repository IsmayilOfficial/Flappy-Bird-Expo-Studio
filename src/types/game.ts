export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export type PresetId = 'classic' | 'smooth' | 'hardcore';

export type ParrotSkinId = 'scarlet' | 'cobalt' | 'emerald' | 'sunburst' | 'midnight';

export type FruitKind = 'mango' | 'berry' | 'pineapple';

export type MedalId = 'bronze' | 'silver' | 'gold' | 'platinum';

export interface PhysicsConfig {
  presetId: PresetId;
  gravity: number;
  jumpVelocity: number;
  pipeSpeed: number;
  pipeGap: number;
  pipeWidth: number;
  hitboxForgiveness: number;
}

export interface HighScoreEntry {
  id: string;
  score: number;
  fruits: number;
  skin: ParrotSkinId;
  timestamp: number;
  bestStreak?: number;
}

export interface SavedProgress {
  bestScore: number;
  totalFruits: number;
  bestStreak: number;
  selectedSkin: ParrotSkinId;
  unlockedMedals: MedalId[];
  highScores: HighScoreEntry[];
}

export interface MedalTier {
  id: MedalId;
  label: string;
  minScore: number;
  ringColor: string;
  fillColor: string;
  textColor: string;
}

export interface ParrotSkin {
  id: ParrotSkinId;
  name: string;
  unlockHint: string;
  unlockScore?: number;
  unlockFruits?: number;
  body: string;
  bellyShade: string;
  crownHighlight: string;
  crest: string;
  crestTip: string;
  cheek: string;
  cheekLine: string;
  eyeRing: string;
  beakTop: string;
  beakBottom: string;
  tailTop: string;
  tailMid: string;
  tailBottom: string;
  wingTop: string;
  wingMid: string;
  wingBottom: string;
  outline: string;
  featherColors: string[];
}

export interface FruitConfig {
  kind: FruitKind;
  label: string;
  bonus: number;
  primary: string;
  secondary: string;
  sparkleColors: string[];
}

export const STAGE_WIDTH = 390;
export const STAGE_HEIGHT = 640;
export const GROUND_HEIGHT = 82;
export const PLAYABLE_HEIGHT = STAGE_HEIGHT - GROUND_HEIGHT;
export const BIRD_WIDTH = 46;
export const BIRD_HEIGHT = 34;
export const BIRD_LEFT = 104;

export const PHYSICS_PRESETS: Record<
  PresetId,
  {
    name: string;
    description: string;
    config: PhysicsConfig;
  }
> = {
  classic: {
    name: 'Jungle Classic',
    description: 'Balanced arcade pacing with smooth flaps through bamboo gaps.',
    config: {
      presetId: 'classic',
      gravity: 0.43,
      jumpVelocity: 8.1,
      pipeSpeed: 3.0,
      pipeGap: 180,
      pipeWidth: 66,
      hitboxForgiveness: 5,
    },
  },
  smooth: {
    name: 'Breezy Glide',
    description: 'Wider bamboo openings and softer gravity for relaxed runs.',
    config: {
      presetId: 'smooth',
      gravity: 0.34,
      jumpVelocity: 7.4,
      pipeSpeed: 2.5,
      pipeGap: 204,
      pipeWidth: 62,
      hitboxForgiveness: 7,
    },
  },
  hardcore: {
    name: 'Turbo Canopy',
    description: 'Tighter gaps and brisk pipe speed for high-precision reflexes.',
    config: {
      presetId: 'hardcore',
      gravity: 0.56,
      jumpVelocity: 9.0,
      pipeSpeed: 3.7,
      pipeGap: 150,
      pipeWidth: 68,
      hitboxForgiveness: 3,
    },
  },
};

export const PARROT_SKINS: ParrotSkin[] = [
  {
    id: 'scarlet',
    name: 'Scarlet Macaw',
    unlockHint: 'Default',
    body: '#EF4444',
    bellyShade: '#B91C1C',
    crownHighlight: '#FCA5A5',
    crest: '#EF4444',
    crestTip: '#FACC15',
    cheek: '#FFFBEB',
    cheekLine: '#DC2626',
    eyeRing: '#FEF9C3',
    beakTop: '#FDE68A',
    beakBottom: '#334155',
    tailTop: '#EF4444',
    tailMid: '#16A34A',
    tailBottom: '#2563EB',
    wingTop: '#EF4444',
    wingMid: '#FACC15',
    wingBottom: '#2563EB',
    outline: '#3B0F0A',
    featherColors: ['#EF4444', '#FACC15', '#2563EB', '#16A34A'],
  },
  {
    id: 'cobalt',
    name: 'Blue & Gold',
    unlockHint: 'Collect 10 fruit',
    unlockFruits: 10,
    body: '#F59E0B',
    bellyShade: '#D97706',
    crownHighlight: '#FDE68A',
    crest: '#10B981',
    crestTip: '#22D3EE',
    cheek: '#FFFFFF',
    cheekLine: '#0F172A',
    eyeRing: '#E0F2FE',
    beakTop: '#334155',
    beakBottom: '#0F172A',
    tailTop: '#2563EB',
    tailMid: '#0EA5E9',
    tailBottom: '#FACC15',
    wingTop: '#2563EB',
    wingMid: '#38BDF8',
    wingBottom: '#FACC15',
    outline: '#0F172A',
    featherColors: ['#2563EB', '#F59E0B', '#38BDF8', '#10B981'],
  },
  {
    id: 'emerald',
    name: 'Emerald Amazon',
    unlockHint: 'Score 10',
    unlockScore: 10,
    body: '#22C55E',
    bellyShade: '#15803D',
    crownHighlight: '#BBF7D0',
    crest: '#FACC15',
    crestTip: '#EF4444',
    cheek: '#FEF08A',
    cheekLine: '#15803D',
    eyeRing: '#FFEDD5',
    beakTop: '#FDBA74',
    beakBottom: '#9A3412',
    tailTop: '#16A34A',
    tailMid: '#FACC15',
    tailBottom: '#EF4444',
    wingTop: '#16A34A',
    wingMid: '#EF4444',
    wingBottom: '#1D4ED8',
    outline: '#14532D',
    featherColors: ['#22C55E', '#FACC15', '#EF4444', '#16A34A'],
  },
  {
    id: 'sunburst',
    name: 'Sun Conure',
    unlockHint: 'Collect 30 fruit',
    unlockFruits: 30,
    body: '#FB923C',
    bellyShade: '#EA580C',
    crownHighlight: '#FEF08A',
    crest: '#FACC15',
    crestTip: '#FB7185',
    cheek: '#FEF3C7',
    cheekLine: '#EA580C',
    eyeRing: '#FFFFFF',
    beakTop: '#475569',
    beakBottom: '#1E293B',
    tailTop: '#F97316',
    tailMid: '#22C55E',
    tailBottom: '#0EA5E9',
    wingTop: '#FACC15',
    wingMid: '#22C55E',
    wingBottom: '#0284C7',
    outline: '#431407',
    featherColors: ['#FB923C', '#FACC15', '#22C55E', '#0EA5E9'],
  },
  {
    id: 'midnight',
    name: 'Hyacinth Royal',
    unlockHint: 'Score 25',
    unlockScore: 25,
    body: '#4F46E5',
    bellyShade: '#312E81',
    crownHighlight: '#A5B4FC',
    crest: '#6366F1',
    crestTip: '#FACC15',
    cheek: '#3730A3',
    cheekLine: '#FACC15',
    eyeRing: '#FACC15',
    beakTop: '#1E293B',
    beakBottom: '#020617',
    tailTop: '#6366F1',
    tailMid: '#3B82F6',
    tailBottom: '#FACC15',
    wingTop: '#4338CA',
    wingMid: '#6366F1',
    wingBottom: '#FACC15',
    outline: '#0F172A',
    featherColors: ['#4F46E5', '#818CF8', '#FACC15', '#3B82F6'],
  },
];

export const FRUIT_CONFIGS: Record<FruitKind, FruitConfig> = {
  mango: {
    kind: 'mango',
    label: 'Mango',
    bonus: 1,
    primary: '#FB923C',
    secondary: '#FACC15',
    sparkleColors: ['#FDE047', '#FB923C', '#FFFFFF'],
  },
  berry: {
    kind: 'berry',
    label: 'Passion Berry',
    bonus: 2,
    primary: '#E11D48',
    secondary: '#FB7185',
    sparkleColors: ['#FDA4AF', '#E11D48', '#FEF08A'],
  },
  pineapple: {
    kind: 'pineapple',
    label: 'Golden Pineapple',
    bonus: 3,
    primary: '#EAB308',
    secondary: '#FEF08A',
    sparkleColors: ['#FEF08A', '#FACC15', '#4ADE80', '#FFFFFF'],
  },
};

export const MEDAL_TIERS: MedalTier[] = [
  {
    id: 'bronze',
    label: 'Bronze',
    minScore: 5,
    ringColor: '#FED7AA',
    fillColor: '#D97706',
    textColor: '#451A03',
  },
  {
    id: 'silver',
    label: 'Silver',
    minScore: 12,
    ringColor: '#F1F5F9',
    fillColor: '#CBD5E1',
    textColor: '#1E293B',
  },
  {
    id: 'gold',
    label: 'Gold',
    minScore: 25,
    ringColor: '#FEF08A',
    fillColor: '#EAB308',
    textColor: '#422006',
  },
  {
    id: 'platinum',
    label: 'Platinum',
    minScore: 40,
    ringColor: '#E2E8F0',
    fillColor: '#94A3B8',
    textColor: '#0F172A',
  },
];

export function getSkinById(id: ParrotSkinId): ParrotSkin {
  return PARROT_SKINS.find((s) => s.id === id) ?? PARROT_SKINS[0];
}

export function isSkinUnlocked(
  skin: ParrotSkin,
  bestScore: number,
  totalFruits: number
): boolean {
  if (skin.unlockScore !== undefined && bestScore < skin.unlockScore) {
    return false;
  }
  if (skin.unlockFruits !== undefined && totalFruits < skin.unlockFruits) {
    return false;
  }
  return true;
}

export function getMedalForScore(score: number): MedalTier | null {
  for (let i = MEDAL_TIERS.length - 1; i >= 0; i--) {
    if (score >= MEDAL_TIERS[i].minScore) {
      return MEDAL_TIERS[i];
    }
  }
  return null;
}
