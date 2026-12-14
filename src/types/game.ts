export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export type PresetId = 'classic' | 'smooth' | 'hardcore';

export interface PhysicsConfig {
  presetId: PresetId;
  gravity: number;
  jumpVelocity: number;
  pipeSpeed: number;
  pipeGap: number;
  pipeWidth: number;
  hitboxForgiveness: number;
}

export interface RunRecord {
  id: string;
  score: number;
  presetLabel: string;
  timestamp: number;
  durationSec: number;
}

export interface MedalTier {
  label: string;
  minScore: number;
  ringColor: string;
  fillColor: string;
  textColor: string;
}

export const STAGE_WIDTH = 390;
export const STAGE_HEIGHT = 640;
export const GROUND_HEIGHT = 76;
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
    name: 'Kubow Classic',
    description: 'Balanced arcade pacing inspired by the original React Native tutorial.',
    config: {
      presetId: 'classic',
      gravity: 0.44,
      jumpVelocity: 8.2,
      pipeSpeed: 2.9,
      pipeGap: 176,
      pipeWidth: 64,
      hitboxForgiveness: 5,
    },
  },
  smooth: {
    name: 'Breezy Glide',
    description: 'Wider pipe openings and softer gravity for relaxed runs.',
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
    name: 'Turbo Arcade',
    description: 'Tighter gaps and brisk pipe speed for high-precision reflexes.',
    config: {
      presetId: 'hardcore',
      gravity: 0.56,
      jumpVelocity: 9.0,
      pipeSpeed: 3.7,
      pipeGap: 148,
      pipeWidth: 66,
      hitboxForgiveness: 3,
    },
  },
};

export function getMedalForScore(score: number): MedalTier | null {
  if (score >= 40) {
    return {
      label: 'Platinum',
      minScore: 40,
      ringColor: '#E2E8F0',
      fillColor: '#94A3B8',
      textColor: '#0F172A',
    };
  }
  if (score >= 25) {
    return {
      label: 'Gold',
      minScore: 25,
      ringColor: '#FEF08A',
      fillColor: '#EAB308',
      textColor: '#422006',
    };
  }
  if (score >= 12) {
    return {
      label: 'Silver',
      minScore: 12,
      ringColor: '#F1F5F9',
      fillColor: '#CBD5E1',
      textColor: '#1E293B',
    };
  }
  if (score >= 5) {
    return {
      label: 'Bronze',
      minScore: 5,
      ringColor: '#FED7AA',
      fillColor: '#D97706',
      textColor: '#451A03',
    };
  }
  return null;
}
