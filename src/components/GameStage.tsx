import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Award,
  Lock,
  Palette,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  BIRD_HEIGHT,
  BIRD_WIDTH,
  FRUIT_CONFIGS,
  GLASSES_CONFIGS,
  GROUND_HEIGHT,
  GameState,
  HAT_CONFIGS,
  MEDAL_TIERS,
  PARROT_SKINS,
  PET_CONFIGS,
  ChallengeModifier,
  GlassesType,
  HatType,
  ParrotSkinId,
  PetCompanionId,
  PhysicsConfig,
  SavedProgress,
  WeatherType,
  FruitKind,
  getMedalForScore,
  getSkinById,
  isGlassesUnlocked,
  isHatUnlocked,
  isPetUnlocked,
  isSkinUnlocked,
} from '../types/game';
import { soundEngine } from '../utils/sound';
import { Bird, ParrotSvg } from './Bird';
import { FRUIT_SIZE, FruitItem, FruitSvg } from './FruitItem';
import {
  AtmosphereMood,
  JungleBackdrop,
  JungleGround,
  getAtmospherePhase,
} from './JungleBackdrop';
import { Obstacles } from './Obstacles';

interface PipePair {
  id: number;
  x: number;
  gapTop: number;
  baseGapTop?: number;
  moving?: boolean;
  movePhase?: number;
  moveSpeed?: number;
  scored: boolean;
}

interface CollectibleFruit {
  id: number;
  x: number;
  y: number;
  kind: FruitKind;
  collected: boolean;
  missed?: boolean;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  shape: 'feather' | 'spark' | 'leaf';
}

interface ScorePopup {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
}

interface RunResult {
  score: number;
  fruits: number;
  bestStreak: number;
  isNewBest: boolean;
  newlyUnlockedSkins: ParrotSkinId[];
}

type OverlayModal = 'none' | 'skins' | 'medals';

interface GameStageProps {
  physics: PhysicsConfig;
  progress: SavedProgress;
  onSelectSkin: (skinId: ParrotSkinId) => void;
  onSelectHat: (hat: HatType) => void;
  onSelectGlasses: (glasses: GlassesType) => void;
  onSelectPet: (pet: PetCompanionId) => void;
  onRunFinished: (
    score: number,
    fruitsCollected: number,
    bestStreak: number
  ) => RunResult;
}

const PIPE_SPACING = 264;

function randomGapTop(
  playableHeight: number,
  pipeGap: number,
  prevGapTop?: number
): number {
  const margin = Math.min(76, Math.max(46, Math.round(playableHeight * 0.13)));
  const minTop = margin;
  const maxTop = Math.max(minTop + 26, playableHeight - pipeGap - margin);

  if (prevGapTop !== undefined) {
    const maxStep = Math.max(96, Math.round(playableHeight * 0.42));
    const low = Math.max(minTop, prevGapTop - maxStep);
    const high = Math.min(maxTop, prevGapTop + maxStep);
    return Math.round(low + Math.random() * (high - low));
  }

  return Math.round(minTop + Math.random() * (maxTop - minTop));
}

function pickFruitKind(): FruitKind {
  const r = Math.random();
  if (r < 0.16) return 'pineapple';
  if (r < 0.45) return 'berry';
  return 'mango';
}

function createInitialWorld(
  stageWidth: number,
  playableHeight: number,
  pipeGap: number,
  pipeWidth: number
): { pipes: PipePair[]; fruits: CollectibleFruit[] } {
  const count = Math.max(2, Math.ceil((stageWidth + PIPE_SPACING) / PIPE_SPACING));
  const startX = Math.max(stageWidth + 40, Math.round(stageWidth * 0.65));

  const pipes: PipePair[] = [];
  const fruits: CollectibleFruit[] = [];
  let prevGapTop: number | undefined;

  for (let idx = 0; idx < count; idx++) {
    const px = startX + idx * PIPE_SPACING;
    const gapTop = randomGapTop(playableHeight, pipeGap, prevGapTop);
    prevGapTop = gapTop;
    const isMoving = idx > 0 && Math.random() < 0.4;
    pipes.push({
      id: idx + 1,
      x: px,
      gapTop,
      baseGapTop: gapTop,
      moving: isMoving,
      movePhase: Math.random() * Math.PI * 2,
      moveSpeed: 0.03 + Math.random() * 0.02,
      scored: false,
    });

    if (idx === 0 || Math.random() < 0.72) {
      fruits.push({
        id: idx + 1,
        x: px + pipeWidth / 2,
        y: gapTop + pipeGap / 2 + (Math.random() - 0.5) * (pipeGap * 0.28),
        kind: pickFruitKind(),
        collected: false,
      });
    }
  }

  return { pipes, fruits };
}

export const GameStage: React.FC<GameStageProps> = ({
  physics,
  progress,
  onSelectSkin,
  onSelectHat,
  onSelectGlasses,
  onSelectPet,
  onRunFinished,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1024,
    height: typeof window !== 'undefined' ? window.innerHeight : 768,
  }));

  const [activeModifier, setActiveModifier] = useState<ChallengeModifier>('standard');
  const [skinsTab, setSkinsTab] = useState<'skins' | 'hats' | 'glasses' | 'pets'>('skins');
  const [copiedCard, setCopiedCard] = useState(false);

  const handleShareCard = () => {
    const text = `🦜 Flappy Papugai Run Scorecard 🦜\nScore: ${score} | Fruit: ${runFruits} | Best: ${progress.bestScore} | Medal: ${medal?.label || 'None'}\nCan you beat my tropical canopy run?`;
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedCard(true);
      setTimeout(() => setCopiedCard(false), 2000);
    }).catch(() => {});
  };

  const effectivePhysics = React.useMemo(() => {
    let cfg = { ...physics };
    if (activeModifier === 'turbo') {
      cfg.pipeSpeed *= 1.22;
      cfg.gravity *= 1.08;
    } else if (activeModifier === 'breezy') {
      cfg.pipeGap += 24;
      cfg.gravity *= 0.92;
    } else if (activeModifier === 'stormy') {
      cfg.gravity *= 1.06;
      cfg.pipeSpeed *= 1.08;
    }
    return cfg;
  }, [physics, activeModifier]);

  const activeWeather: WeatherType = activeModifier === 'stormy' ? 'storm' : 'none';

  const stageWidth = viewport.width;
  const stageHeight = viewport.height;
  const playableHeight = Math.max(300, stageHeight - GROUND_HEIGHT);
  const birdLeft = Math.min(210, Math.max(72, Math.round(stageWidth * 0.22)));
  const effectiveGap = Math.min(
    effectivePhysics.pipeGap,
    Math.max(138, Math.round(playableHeight * 0.35))
  );

  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [activeModal, setActiveModal] = useState<OverlayModal>('none');
  const [score, setScore] = useState(0);
  const [runFruits, setRunFruits] = useState(0);
  const [fruitStreak, setFruitStreak] = useState(0);
  const [muted, setMuted] = useState(false);
  const [impactFlash, setImpactFlash] = useState(false);
  const [showGameOverCard, setShowGameOverCard] = useState(false);
  const [shakeClass, setShakeClass] = useState<'' | 'animate-shake-impact' | 'animate-shake-micro'>('');
  const [lastRunResult, setLastRunResult] = useState<RunResult | null>(null);
  const [popups, setPopups] = useState<ScorePopup[]>([]);

  const [renderState, setRenderState] = useState(() => {
    const initial = createInitialWorld(
      stageWidth,
      playableHeight,
      effectiveGap,
      effectivePhysics.pipeWidth
    );
    return {
      birdY: playableHeight / 2 - BIRD_HEIGHT / 2,
      rotation: 0,
      wingUp: false,
      squash: 1,
      pipes: initial.pipes,
      fruits: initial.fruits,
      particles: [] as Particle[],
    };
  });

  const physicsRef = useRef(effectivePhysics);
  physicsRef.current = effectivePhysics;

  const skinRef = useRef(getSkinById(progress.selectedSkin));
  skinRef.current = getSkinById(progress.selectedSkin);

  const dimsRef = useRef({
    stageWidth,
    playableHeight,
    birdLeft,
    effectiveGap,
  });
  dimsRef.current = { stageWidth, playableHeight, birdLeft, effectiveGap };

  const gameStateRef = useRef<GameState>(gameState);
  gameStateRef.current = gameState;

  const activeModalRef = useRef<OverlayModal>(activeModal);
  activeModalRef.current = activeModal;

  const bestAtRunStartRef = useRef(progress.bestScore);
  const newBestShownRef = useRef(false);

  const birdYRef = useRef(playableHeight / 2 - BIRD_HEIGHT / 2);
  const velocityRef = useRef(0);
  const rotationRef = useRef(0);
  const squashRef = useRef(1);
  const pipesRef = useRef<PipePair[]>(renderState.pipes);
  const fruitsRef = useRef<CollectibleFruit[]>(renderState.fruits);
  const particlesRef = useRef<Particle[]>([]);
  const particleIdRef = useRef(1);
  const fruitIdRef = useRef(1000);
  const popupIdRef = useRef(1);
  const scoreRef = useRef(0);
  const runFruitsRef = useRef(0);
  const fruitStreakRef = useRef(0);
  const maxRunStreakRef = useRef(0);
  const gameOverAtRef = useRef<number>(0);
  const gameOverCardTimerRef = useRef<number | null>(null);
  const crashedRef = useRef(false);
  const crashSpinRef = useRef(0);
  const crashGroundHitRef = useRef(false);
  const crashBouncedRef = useRef(false);
  const lastMoodRef = useRef<AtmosphereMood>('morning');
  const lastAmbientCallAtRef = useRef<number>(0);
  const flapAnimTimerRef = useRef<number | null>(null);
  const wingUpRef = useRef(false);

  // Track viewport size cleanly
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setViewport({
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        });
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const triggerShake = useCallback((type: 'impact' | 'micro') => {
    setShakeClass('');
    window.requestAnimationFrame(() => {
      setShakeClass(type === 'impact' ? 'animate-shake-impact' : 'animate-shake-micro');
      window.setTimeout(
        () => setShakeClass(''),
        type === 'impact' ? 280 : 160
      );
    });
  }, []);

  const spawnPopup = useCallback((x: number, y: number, text: string, color: string) => {
    const id = popupIdRef.current++;
    setPopups((prev) => [...prev.slice(-6), { id, x, y, text, color }]);
    window.setTimeout(() => {
      setPopups((prev) => prev.filter((p) => p.id !== id));
    }, 820);
  }, []);

  const spawnFeathers = useCallback((x: number, y: number, count: number, burst: boolean) => {
    const colors = skinRef.current.featherColors;
    for (let i = 0; i < count; i++) {
      const angle = burst
        ? (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5
        : Math.PI * 0.72 + (Math.random() - 0.5) * 0.95;
      const speed = burst ? 2.4 + Math.random() * 4.5 : 1.1 + Math.random() * 2.1;
      particlesRef.current.push({
        id: particleIdRef.current++,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (burst ? 2.2 : 0.8),
        rot: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 14,
        life: 0,
        maxLife: burst ? 52 + Math.random() * 24 : 26 + Math.random() * 14,
        color: colors[i % colors.length],
        size: burst ? 10 + Math.random() * 5 : 7 + Math.random() * 3,
        shape: 'feather',
      });
    }
  }, []);

  const spawnFruitSparkles = useCallback((x: number, y: number, kind: FruitKind) => {
    const colors = FRUIT_CONFIGS[kind].sparkleColors;
    const count = kind === 'pineapple' ? 14 : 9;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
      const speed = 1.6 + Math.random() * 3.1;
      particlesRef.current.push({
        id: particleIdRef.current++,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.5,
        rot: Math.random() * 180,
        vRot: (Math.random() - 0.5) * 10,
        life: 0,
        maxLife: 24 + Math.random() * 12,
        color: colors[i % colors.length],
        size: 6 + Math.random() * 4,
        shape: 'spark',
      });
    }
  }, []);

  const spawnLeafRustle = useCallback((x: number, y: number) => {
    const leafColors = ['#22C55E', '#4ADE80', '#84CC16'];
    for (let i = 0; i < 4; i++) {
      particlesRef.current.push({
        id: particleIdRef.current++,
        x,
        y,
        vx: -1.4 - Math.random() * 1.8,
        vy: -0.6 + Math.random() * 1.6,
        rot: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 12,
        life: 0,
        maxLife: 26 + Math.random() * 10,
        color: leafColors[i % leafColors.length],
        size: 8 + Math.random() * 4,
        shape: 'leaf',
      });
    }
  }, []);

  const triggerWingFlap = useCallback(() => {
    wingUpRef.current = true;
    squashRef.current = 1.16;
    if (flapAnimTimerRef.current) {
      window.clearTimeout(flapAnimTimerRef.current);
    }
    flapAnimTimerRef.current = window.setTimeout(() => {
      wingUpRef.current = false;
    }, 130);
  }, []);

  const resetWorld = useCallback(
    (nextState: GameState, preserveBirdPose = false) => {
      const { stageWidth: w, playableHeight: h, effectiveGap: gap } = dimsRef.current;
      const startY = preserveBirdPose
        ? birdYRef.current
        : h / 2 - BIRD_HEIGHT / 2;
      const startRot = preserveBirdPose ? rotationRef.current : 0;
      const initial = createInitialWorld(w, h, gap, physicsRef.current.pipeWidth);

      birdYRef.current = startY;
      velocityRef.current = 0;
      rotationRef.current = startRot;
      squashRef.current = 1;
      pipesRef.current = initial.pipes;
      fruitsRef.current = initial.fruits;
      particlesRef.current = [];
      crashedRef.current = false;
      crashSpinRef.current = 0;
      crashGroundHitRef.current = false;
      crashBouncedRef.current = false;
      lastMoodRef.current = 'morning';
      lastAmbientCallAtRef.current = performance.now();
      if (gameOverCardTimerRef.current) {
        window.clearTimeout(gameOverCardTimerRef.current);
        gameOverCardTimerRef.current = null;
      }
      scoreRef.current = 0;
      runFruitsRef.current = 0;
      fruitStreakRef.current = 0;
      maxRunStreakRef.current = 0;
      newBestShownRef.current = false;
      bestAtRunStartRef.current = progress.bestScore;

      setScore(0);
      setRunFruits(0);
      setFruitStreak(0);
      setPopups([]);
      setImpactFlash(false);
      setShowGameOverCard(false);
      setLastRunResult(null);
      setGameState(nextState);
      gameStateRef.current = nextState;

      setRenderState({
        birdY: startY,
        rotation: startRot,
        wingUp: false,
        squash: 1,
        pipes: initial.pipes,
        fruits: initial.fruits,
        particles: [],
      });
    },
    [progress.bestScore]
  );

  // Re-initialize world on viewport resize while on title menu
  useEffect(() => {
    if (gameStateRef.current === 'TITLE_MENU') {
      resetWorld('TITLE_MENU');
    }
  }, [stageWidth, playableHeight, effectiveGap, resetWorld]);

  const endRun = useCallback(() => {
    if (crashedRef.current) return;
    crashedRef.current = true;
    gameStateRef.current = 'GAME_OVER';
    setGameState('GAME_OVER');
    setShowGameOverCard(false);
    gameOverAtRef.current = performance.now();

    const hitFloorDirectly =
      birdYRef.current + BIRD_HEIGHT >= dimsRef.current.playableHeight - 4;
    velocityRef.current = hitFloorDirectly ? -2.4 : -5.1;
    crashSpinRef.current = hitFloorDirectly ? 7.5 : 11.5;
    crashGroundHitRef.current = hitFloorDirectly;
    crashBouncedRef.current = false;

    setImpactFlash(true);
    triggerShake('impact');
    soundEngine.playHit();
    spawnFeathers(
      dimsRef.current.birdLeft + BIRD_WIDTH / 2,
      birdYRef.current + BIRD_HEIGHT / 2,
      18,
      true
    );

    window.setTimeout(() => {
      setImpactFlash(false);
    }, 170);

    if (gameOverCardTimerRef.current) {
      window.clearTimeout(gameOverCardTimerRef.current);
    }
    gameOverCardTimerRef.current = window.setTimeout(() => {
      if (gameStateRef.current === 'GAME_OVER') {
        setShowGameOverCard(true);
      }
    }, 340);

    const result = onRunFinished(
      scoreRef.current,
      runFruitsRef.current,
      maxRunStreakRef.current
    );
    setLastRunResult(result);

    if (result.newlyUnlockedSkins.length > 0 || (result.isNewBest && scoreRef.current >= 5)) {
      window.setTimeout(() => {
        soundEngine.playUnlock();
      }, 360);
    }
  }, [onRunFinished, spawnFeathers, triggerShake]);

  const flap = useCallback(() => {
    if (activeModalRef.current !== 'none') return;
    const current = gameStateRef.current;

    if (current === 'PAUSED') {
      return;
    }

    if (current === 'GAME_OVER') {
      if (performance.now() - gameOverAtRef.current < 460) {
        return;
      }
      resetWorld('PLAYING');
      velocityRef.current = -physicsRef.current.jumpVelocity;
      triggerWingFlap();
      spawnFeathers(dimsRef.current.birdLeft + 10, birdYRef.current + 18, 3, false);
      soundEngine.playFlap();
      return;
    }

    if (current === 'TITLE_MENU') {
      resetWorld('PLAYING', true);
      window.setTimeout(() => {
        if (gameStateRef.current === 'PLAYING') {
          soundEngine.playTropicalBirdCall('morning');
        }
      }, 130);
    }

    velocityRef.current = -physicsRef.current.jumpVelocity;
    triggerWingFlap();
    spawnFeathers(dimsRef.current.birdLeft + 10, birdYRef.current + 18, 3, false);
    soundEngine.playFlap();
  }, [resetWorld, spawnFeathers, triggerWingFlap]);

  const togglePause = useCallback(() => {
    if (gameStateRef.current === 'PLAYING') {
      gameStateRef.current = 'PAUSED';
      setGameState('PAUSED');
    } else if (gameStateRef.current === 'PAUSED') {
      gameStateRef.current = 'PLAYING';
      setGameState('PLAYING');
    }
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  }, []);

  // Background marimba melody & dynamic jungle percussion loop
  useEffect(() => {
    if (gameState !== 'PLAYING' || muted) return;
    const interval = window.setInterval(() => {
      if (gameStateRef.current === 'PLAYING') {
        soundEngine.playMarimbaLoop();
      }
    }, 7800);
    const percInterval = window.setInterval(() => {
      if (gameStateRef.current === 'PLAYING') {
        soundEngine.playJunglePercussion();
      }
    }, 11600);
    return () => {
      window.clearInterval(interval);
      window.clearInterval(percInterval);
    };
  }, [gameState, muted]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeModalRef.current !== 'none') {
        e.preventDefault();
        setActiveModal('none');
        return;
      }

      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        toggleMute();
        return;
      }

      if (activeModalRef.current !== 'none') return;

      if (e.code === 'Space' || e.code === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        flap();
      } else if (e.key === 'r' || e.key === 'R') {
        if (gameStateRef.current === 'GAME_OVER' || gameStateRef.current === 'PLAYING') {
          e.preventDefault();
          resetWorld('PLAYING');
          velocityRef.current = -physicsRef.current.jumpVelocity;
          triggerWingFlap();
          spawnFeathers(dimsRef.current.birdLeft + 10, birdYRef.current + 18, 3, false);
          soundEngine.playFlap();
        }
      } else if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
        if (gameStateRef.current === 'PLAYING' || gameStateRef.current === 'PAUSED') {
          e.preventDefault();
          togglePause();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [flap, resetWorld, spawnFeathers, togglePause, toggleMute, triggerWingFlap]);

  // Main 60fps-normalized loop with particles & post-crash tumble
  useEffect(() => {
    let frameId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const rawDtMs = Math.min(40, now - lastTime);
      lastTime = now;
      const dt = rawDtMs / 16.6667;

      const current = gameStateRef.current;
      const {
        stageWidth: w,
        playableHeight: h,
        birdLeft: bX,
        effectiveGap: gap,
      } = dimsRef.current;

      // Update particles in PLAYING and GAME_OVER
      if (current === 'PLAYING' || current === 'GAME_OVER') {
        const nextParticles: Particle[] = [];
        for (const pt of particlesRef.current) {
          pt.life += dt;
          if (pt.life < pt.maxLife) {
            pt.x += pt.vx * dt;
            pt.y += pt.vy * dt;
            if (pt.shape === 'feather' || pt.shape === 'leaf') {
              pt.vy += (pt.shape === 'leaf' ? 0.08 : 0.14) * dt;
              pt.vx *= 0.985;
              pt.x += Math.sin(pt.life * 0.25) * 0.45;
            } else {
              pt.vx *= 0.94;
              pt.vy *= 0.94;
            }
            pt.rot += pt.vRot * dt;
            nextParticles.push(pt);
          }
        }
        particlesRef.current = nextParticles;
      }

      if (current === 'TITLE_MENU') {
        const hoverY = h / 2 - BIRD_HEIGHT / 2 + Math.sin(now * 0.0048) * 11;
        const hoverRot = Math.sin(now * 0.0048) * 5.5;
        birdYRef.current = hoverY;
        rotationRef.current = hoverRot;
        setRenderState({
          birdY: hoverY,
          rotation: hoverRot,
          wingUp: Math.floor(now / 185) % 2 === 0,
          squash: 1,
          pipes: pipesRef.current,
          fruits: fruitsRef.current,
          particles: [],
        });
      } else if (current === 'PLAYING') {
        const cfg = physicsRef.current;

        velocityRef.current = Math.min(12.2, velocityRef.current + cfg.gravity * dt);
        birdYRef.current += velocityRef.current * dt;
        squashRef.current += (1 - squashRef.current) * 0.22 * dt;

        if (birdYRef.current < 4) {
          birdYRef.current = 4;
          if (velocityRef.current < 0) {
            velocityRef.current = 0;
          }
        }

        const nextPipes = pipesRef.current.map((p) => ({ ...p }));
        const nextFruits = fruitsRef.current.map((f) => ({ ...f }));

        for (let i = 0; i < nextPipes.length; i++) {
          const pipe = nextPipes[i];
          pipe.x -= cfg.pipeSpeed * dt;

          if (pipe.moving && pipe.baseGapTop !== undefined) {
            pipe.movePhase = (pipe.movePhase || 0) + (pipe.moveSpeed || 0.035) * dt;
            const amp = Math.min(34, Math.round(h * 0.07));
            pipe.gapTop = Math.max(46, Math.min(h - gap - 46, pipe.baseGapTop + Math.sin(pipe.movePhase) * amp));
          }

          if (!pipe.scored && pipe.x + cfg.pipeWidth < bX) {
            pipe.scored = true;
            scoreRef.current += 1;
            setScore(scoreRef.current);
            soundEngine.playScore();

            const nextMood = getAtmospherePhase(scoreRef.current).mood;
            if (nextMood !== lastMoodRef.current) {
              lastMoodRef.current = nextMood;
              lastAmbientCallAtRef.current = now;
              window.setTimeout(() => {
                if (gameStateRef.current === 'PLAYING') {
                  soundEngine.playTropicalBirdCall(nextMood);
                }
              }, 140);
            }

            // Subtle bamboo leaf rustle when grazing close to a cap
            if (birdYRef.current - pipe.gapTop < 26) {
              spawnLeafRustle(bX + 12, pipe.gapTop + 6);
            } else if (pipe.gapTop + gap - (birdYRef.current + BIRD_HEIGHT) < 26) {
              spawnLeafRustle(bX + 12, pipe.gapTop + gap - 6);
            }

            if (
              bestAtRunStartRef.current > 0 &&
              scoreRef.current > bestAtRunStartRef.current &&
              !newBestShownRef.current
            ) {
              newBestShownRef.current = true;
              spawnPopup(bX + BIRD_WIDTH / 2, birdYRef.current - 16, 'New Best!', '#FEF08A');
            }
          }

          if (pipe.x + cfg.pipeWidth < -44) {
            let rightmostPipe = nextPipes[0];
            for (const p of nextPipes) {
              if (p.x > rightmostPipe.x) rightmostPipe = p;
            }
            const rightmostX = Math.max(w, rightmostPipe.x);
            pipe.x = rightmostX + PIPE_SPACING;
            pipe.gapTop = randomGapTop(h, gap, rightmostPipe.gapTop);
            pipe.baseGapTop = pipe.gapTop;
            pipe.moving =
              (scoreRef.current >= 6 || activeModifier === 'turbo' || activeModifier === 'stormy') &&
              Math.random() < 0.55;
            pipe.movePhase = Math.random() * Math.PI * 2;
            pipe.moveSpeed = 0.035 + Math.random() * 0.025;
            pipe.scored = false;

            if (Math.random() < 0.74) {
              nextFruits.push({
                id: fruitIdRef.current++,
                x: pipe.x + cfg.pipeWidth / 2,
                y: pipe.gapTop + gap / 2 + (Math.random() - 0.5) * (gap * 0.34),
                kind: pickFruitKind(),
                collected: false,
              });
            }
          }
        }

        // Scroll & collect fruits with streak combo multipliers
        const bCenterX = bX + BIRD_WIDTH / 2;
        const bCenterY = birdYRef.current + BIRD_HEIGHT / 2;
        const activeFruits: CollectibleFruit[] = [];

        for (const fruit of nextFruits) {
          fruit.x -= cfg.pipeSpeed * dt;
          if (!fruit.collected) {
            const dx = fruit.x - bCenterX;
            const dy = fruit.y - bCenterY;
            const dist = Math.hypot(dx, dy);
            if (dist < FRUIT_SIZE * 0.92 + 12) {
              fruit.collected = true;
              fruitStreakRef.current += 1;
              if (fruitStreakRef.current > maxRunStreakRef.current) {
                maxRunStreakRef.current = fruitStreakRef.current;
              }
              const multiplier = Math.min(4, fruitStreakRef.current);
              const fCfg = FRUIT_CONFIGS[fruit.kind];
              const pointsAwarded = fCfg.bonus * multiplier;

              scoreRef.current += pointsAwarded;
              runFruitsRef.current += 1;
              setScore(scoreRef.current);
              setRunFruits(runFruitsRef.current);
              setFruitStreak(fruitStreakRef.current);
              soundEngine.playFruit(fCfg.bonus, multiplier);
              soundEngine.playInteractiveMarimbaNote(fruitStreakRef.current);
              spawnFruitSparkles(fruit.x, fruit.y, fruit.kind);

              const nextMood = getAtmospherePhase(scoreRef.current).mood;
              if (nextMood !== lastMoodRef.current) {
                lastMoodRef.current = nextMood;
                lastAmbientCallAtRef.current = now;
                window.setTimeout(() => {
                  if (gameStateRef.current === 'PLAYING') {
                    soundEngine.playTropicalBirdCall(nextMood);
                  }
                }, 160);
              }
              spawnPopup(
                fruit.x,
                fruit.y - 12,
                multiplier >= 2 ? `+${pointsAwarded} · ${multiplier}x` : `+${pointsAwarded}`,
                multiplier >= 3
                  ? '#FEF08A'
                  : fruit.kind === 'pineapple'
                  ? '#FEF08A'
                  : fruit.kind === 'berry'
                  ? '#FDA4AF'
                  : '#FDE68A'
              );
              if (fruit.kind === 'pineapple' || multiplier >= 3) {
                triggerShake('micro');
              }

              if (
                bestAtRunStartRef.current > 0 &&
                scoreRef.current > bestAtRunStartRef.current &&
                !newBestShownRef.current
              ) {
                newBestShownRef.current = true;
                spawnPopup(bCenterX, birdYRef.current - 28, 'New Best!', '#FEF08A');
              }
              continue;
            }

            if (!fruit.missed && fruit.x < bX - 36) {
              fruit.missed = true;
              if (fruitStreakRef.current > 0) {
                fruitStreakRef.current = 0;
                setFruitStreak(0);
              }
            }
          }

          if (fruit.x > -48 && !fruit.collected) {
            activeFruits.push(fruit);
          }
        }

        pipesRef.current = nextPipes;
        fruitsRef.current = activeFruits;

        // Ground collision
        let collided = false;
        if (birdYRef.current + BIRD_HEIGHT >= h) {
          birdYRef.current = h - BIRD_HEIGHT;
          collided = true;
        }

        // Pipe collision
        if (!collided) {
          const pad = cfg.hitboxForgiveness;
          const bLeft = bX + pad;
          const bRight = bX + BIRD_WIDTH - pad;
          const bTop = birdYRef.current + pad;
          const bBottom = birdYRef.current + BIRD_HEIGHT - pad;

          for (const pipe of nextPipes) {
            const overlapsX = bRight > pipe.x && bLeft < pipe.x + cfg.pipeWidth;
            if (overlapsX) {
              if (bTop < pipe.gapTop || bBottom > pipe.gapTop + gap) {
                collided = true;
                break;
              }
            }
          }
        }

        const targetRot = Math.max(-28, Math.min(72, velocityRef.current * 5.6));
        const pitchRate = velocityRef.current < 0 ? 0.42 : 0.2;
        rotationRef.current +=
          (targetRot - rotationRef.current) * Math.min(1, pitchRate * dt);

        setRenderState({
          birdY: birdYRef.current,
          rotation: rotationRef.current,
          wingUp: wingUpRef.current || velocityRef.current < -1.4,
          squash: squashRef.current,
          pipes: nextPipes,
          fruits: activeFruits,
          particles: particlesRef.current.slice(),
        });

        // Periodic gentle rainforest bird call during long flights
        if (now - lastAmbientCallAtRef.current > 14500) {
          lastAmbientCallAtRef.current = now;
          soundEngine.playTropicalBirdCall(lastMoodRef.current);
        }

        if (collided) {
          endRun();
        }
      } else if (current === 'GAME_OVER') {
        // Knockback hop + spinning tumble fall onto the mossy jungle turf
        const onFloor = birdYRef.current + BIRD_HEIGHT >= h;
        if (!onFloor || velocityRef.current < 0) {
          velocityRef.current = Math.min(13.5, velocityRef.current + 0.56 * dt);
          const nextY = birdYRef.current + velocityRef.current * dt;
          if (nextY >= h - BIRD_HEIGHT) {
            birdYRef.current = h - BIRD_HEIGHT;
            if (!crashGroundHitRef.current) {
              crashGroundHitRef.current = true;
              soundEngine.playGroundThud();
              spawnLeafRustle(bX + BIRD_WIDTH / 2, h - 4);
              spawnFeathers(bX + BIRD_WIDTH / 2, h - 10, 5, false);
            }
            if (!crashBouncedRef.current && velocityRef.current > 3.2) {
              crashBouncedRef.current = true;
              velocityRef.current = -2.2;
              crashSpinRef.current = 3.2;
            } else {
              velocityRef.current = 0;
              crashSpinRef.current = 0;
            }
          } else {
            birdYRef.current = nextY;
          }
        }

        setRenderState((prev) => ({
          ...prev,
          birdY: birdYRef.current,
          rotation: prev.rotation + crashSpinRef.current * dt,
          wingUp: false,
          squash: 1,
          particles: particlesRef.current.slice(),
        }));
      }

      frameId = window.requestAnimationFrame(step);
    };

    frameId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(frameId);
      if (flapAnimTimerRef.current) {
        window.clearTimeout(flapAnimTimerRef.current);
      }
      if (gameOverCardTimerRef.current) {
        window.clearTimeout(gameOverCardTimerRef.current);
      }
    };
  }, [endRun, spawnFeathers, spawnFruitSparkles, spawnLeafRustle, spawnPopup, triggerShake]);

  const medal = getMedalForScore(score);
  const isWorldMoving = gameState === 'TITLE_MENU' || gameState === 'PLAYING';
  const activeSkin = getSkinById(progress.selectedSkin);
  const cycleScore = gameState === 'TITLE_MENU' ? 0 : score;
  const atmosphere = getAtmospherePhase(cycleScore);

  return (
    <div
      ref={containerRef}
      role="application"
      aria-label="Flappy Papugai game. Click, tap, or press Spacebar to flap."
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button, [role="dialog"]')) return;
        flap();
      }}
      className={`relative h-dvh w-screen select-none overflow-hidden bg-gradient-to-b from-[#29B6F6] via-[#7DD3FC] to-[#D9F99D] cursor-pointer ${shakeClass}`}
      style={{ touchAction: 'manipulation' }}
    >
      {/* Layered Rainforest Backdrop (Sunlit -> Sunset -> Firefly Night) */}
      <JungleBackdrop
        stageWidth={stageWidth}
        moving={isWorldMoving}
        score={cycleScore}
        weather={activeWeather}
      />

      {/* Top In-Game HUD */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 z-30 flex items-center justify-between">
        <div className="flex items-center gap-3 rounded-xl border border-emerald-400/25 bg-emerald-950/85 px-3.5 py-2 text-xs font-semibold text-emerald-50 shadow-lg ring-1 ring-inset ring-white/10 backdrop-blur-xs">
          <span className="flex items-center gap-1.5">
            <Trophy size={14} className="text-amber-300" />
            <span className="font-mono font-bold tabular-nums text-white">
              {progress.bestScore}
            </span>
          </span>
          <span aria-hidden="true" className="text-emerald-300/60">·</span>
          <span className="flex items-center gap-1.5">
            <FruitSvg kind="mango" size={16} />
            <span className="font-mono font-bold tabular-nums text-amber-200">
              {gameState === 'PLAYING' || gameState === 'PAUSED'
                ? runFruits
                : progress.totalFruits}
            </span>
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
            <button
              type="button"
              onClick={togglePause}
              aria-label={gameState === 'PAUSED' ? 'Resume game' : 'Pause game'}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-400/25 bg-emerald-950/85 text-emerald-50 shadow-lg ring-1 ring-inset ring-white/10 backdrop-blur-xs transition-colors hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
            >
              {gameState === 'PAUSED' ? <Play size={18} /> : <Pause size={18} />}
            </button>
          )}
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-400/25 bg-emerald-950/85 text-emerald-50 shadow-lg ring-1 ring-inset ring-white/10 backdrop-blur-xs transition-colors hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          >
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
        </div>
      </div>

      {/* Bamboo Obstacles */}
      {renderState.pipes.map((pipe) => (
        <Obstacles
          key={pipe.id}
          x={pipe.x}
          width={physics.pipeWidth}
          gapTop={pipe.gapTop}
          gap={effectiveGap}
          playableHeight={playableHeight}
          variant={pipe.id}
        />
      ))}

      {/* Collectible Tropical Fruits */}
      {renderState.fruits.map((fruit) => (
        <FruitItem key={fruit.id} x={fruit.x} y={fruit.y} kind={fruit.kind} />
      ))}

      {/* Feather & Sparkle Particles */}
      <div className="pointer-events-none absolute inset-0 z-[15] overflow-hidden" aria-hidden="true">
        {renderState.particles.map((pt) => {
          const progressRatio = pt.life / pt.maxLife;
          const opacity = Math.max(0, 1 - progressRatio * progressRatio);
          return (
            <div
              key={pt.id}
              className="absolute top-0 left-0 will-change-transform"
              style={{
                width: pt.size,
                height: pt.shape === 'feather' ? pt.size * 0.55 : pt.size,
                opacity,
                transform: `translate3d(${pt.x}px, ${pt.y}px, 0) rotate(${pt.rot}deg)`,
              }}
            >
              {pt.shape === 'feather' || pt.shape === 'leaf' ? (
                <svg viewBox="0 0 18 10" className="h-full w-full">
                  <path
                    d="M1 5C4 1 12 1 17 5C12 9 4 9 1 5Z"
                    fill={pt.color}
                    stroke="#0F172A"
                    strokeWidth="0.9"
                  />
                </svg>
              ) : (
                <svg viewBox="0 0 12 12" className="h-full w-full">
                  <path
                    d="M6 0L7.5 4.5L12 6L7.5 7.5L6 12L4.5 7.5L0 6L4.5 4.5Z"
                    fill={pt.color}
                  />
                </svg>
              )}
            </div>
          );
        })}
      </div>

      {/* Parrot Hero */}
      <Bird
        x={birdLeft}
        y={renderState.birdY}
        rotation={renderState.rotation}
        wingUp={renderState.wingUp}
        skin={progress.selectedSkin}
        hat={progress.equippedHat}
        glasses={progress.equippedGlasses}
        pet={progress.equippedPet}
        squash={renderState.squash}
        isCrashed={gameState === 'GAME_OVER'}
      />

      {/* Floating Bonus Popups */}
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden" aria-hidden="true">
        {popups.map((popup) => (
          <div
            key={popup.id}
            className="animate-popup-float absolute font-display text-2xl font-extrabold tracking-tight drop-shadow-[0_3px_0_rgba(15,23,42,0.85)]"
            style={{
              left: popup.x,
              top: popup.y,
              color: popup.color,
            }}
          >
            {popup.text}
          </div>
        ))}
      </div>

      {/* Scrolling Rainforest Floor */}
      <JungleGround moving={isWorldMoving} nightAlpha={atmosphere.nightAlpha} />

      {/* Live HUD Score + Active Streak */}
      {gameState !== 'TITLE_MENU' && (
        <div className="pointer-events-none absolute top-16 left-0 right-0 z-20 flex flex-col items-center">
          <span
            key={score}
            className="animate-score-pop font-display text-6xl font-extrabold text-white tabular-nums drop-shadow-[0_5px_0_rgba(12,48,30,0.95)]"
            aria-live="polite"
          >
            {score}
          </span>
          {fruitStreak >= 2 && (
            <span className="mt-1 font-display text-xs font-extrabold tracking-wide text-amber-200 drop-shadow-[0_2px_0_rgba(15,23,42,0.9)]">
              {Math.min(4, fruitStreak)}x Fruit Streak
            </span>
          )}
        </div>
      )}

      {/* Brief White Impact Flash */}
      {impactFlash && (
        <div className="pointer-events-none absolute inset-0 z-40 bg-white/55" />
      )}

      {/* Title Menu Overlay */}
      {gameState === 'TITLE_MENU' && activeModal === 'none' && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-between pt-20 pb-26 px-6 text-center">
          <div>
            <h1 className="font-display text-5xl font-extrabold tracking-tight text-amber-50 [text-shadow:0_4px_0_#14532D,0_8px_22px_rgba(4,32,18,0.45)] sm:text-6xl text-balance">
              Flappy Papugai
            </h1>
            <p className="mt-2.5 text-sm font-bold text-emerald-950/90 drop-shadow-[0_1px_0_rgba(255,255,255,0.72)] sm:text-base">
              Dodge bamboo, grab tropical fruit, unlock parrots
            </p>
          </div>

          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center gap-1 rounded-xl border border-emerald-400/25 bg-emerald-950/85 p-1 backdrop-blur-xs">
              {(['standard', 'stormy', 'turbo', 'breezy'] as ChallengeModifier[]).map((mod) => (
                <button
                  key={mod}
                  type="button"
                  onClick={() => setActiveModifier(mod)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold capitalize transition-colors ${
                    activeModifier === mod
                      ? 'bg-amber-400 text-emerald-950 shadow-sm'
                      : 'text-emerald-200 hover:text-white'
                  }`}
                >
                  {mod}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => flap()}
              className="flex items-center gap-2 rounded-xl border-t border-amber-200/80 bg-amber-400 px-11 py-3.5 text-base font-extrabold text-emerald-950 shadow-[0_5px_0_#B45309,0_14px_28px_rgba(6,44,28,0.38)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-amber-300 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap"
            >
              <Play size={17} className="fill-emerald-950" />
              <span>Start Game</span>
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setActiveModal('skins')}
                className="flex min-h-[44px] items-center gap-2 rounded-xl border border-emerald-400/25 bg-emerald-950/85 px-4.5 py-2.5 text-xs font-bold text-emerald-50 shadow-lg ring-1 ring-inset ring-white/10 backdrop-blur-xs transition-colors hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 whitespace-nowrap"
              >
                <Palette size={15} className="text-amber-300" />
                <span>Skins</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveModal('medals')}
                className="flex min-h-[44px] items-center gap-2 rounded-xl border border-emerald-400/25 bg-emerald-950/85 px-4.5 py-2.5 text-xs font-bold text-emerald-50 shadow-lg ring-1 ring-inset ring-white/10 backdrop-blur-xs transition-colors hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 whitespace-nowrap"
              >
                <Award size={15} className="text-amber-300" />
                <span>Medals &amp; Scores</span>
              </button>
            </div>

            <p className="mt-0.5 text-xs font-medium text-emerald-50/90 drop-shadow-[0_1px_2px_rgba(6,78,59,0.9)]">
              Tap anywhere or press Spacebar to fly
            </p>
          </div>
        </div>
      )}

      {/* Paused Overlay */}
      {gameState === 'PAUSED' && activeModal === 'none' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-emerald-950/65 px-6 backdrop-blur-[2px]">
          <div
            role="dialog"
            aria-label="Game Paused"
            className="animate-modal-in w-full max-w-[290px] rounded-2xl border border-emerald-500/25 bg-emerald-950/95 p-6 text-center shadow-[0_24px_60px_rgba(2,24,14,0.75)]"
          >
            <h2 className="font-display text-2xl font-bold text-white">
              Game Paused
            </h2>
            <p className="mt-1.5 text-xs text-emerald-200/85">
              Score <span className="font-mono font-bold tabular-nums text-white">{score}</span>
              <span aria-hidden="true"> · </span>
              Fruit <span className="font-mono font-bold tabular-nums text-amber-300">{runFruits}</span>
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={togglePause}
                className="w-full rounded-xl bg-amber-400 px-4 py-3 text-sm font-extrabold text-emerald-950 shadow-[0_3px_0_#B45309] transition-colors hover:bg-amber-300 whitespace-nowrap"
              >
                Resume Game
              </button>
              <button
                type="button"
                onClick={() => resetWorld('TITLE_MENU')}
                className="w-full rounded-xl border border-emerald-700/60 bg-emerald-900/90 px-4 py-2.5 text-sm font-semibold text-emerald-100 transition-colors hover:bg-emerald-800 whitespace-nowrap"
              >
                Back to Title
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Game Over Scorecard (appears right after crash tumble) */}
      {gameState === 'GAME_OVER' && showGameOverCard && activeModal === 'none' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-emerald-950/65 px-6 backdrop-blur-[2px]">
          <div
            role="dialog"
            aria-label="Game Over"
            className="animate-modal-in w-full max-w-[336px] rounded-2xl border border-emerald-500/25 bg-emerald-950/95 p-6 text-center shadow-[0_24px_60px_rgba(2,24,14,0.75)]"
          >
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-white">
              Game Over
            </h2>

            {lastRunResult?.isNewBest && score > 0 && (
              <p className="mt-1 text-xs font-bold tracking-wide text-amber-300">
                New Personal Best
              </p>
            )}

            <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-700/60 bg-emerald-900/60 px-4 py-3.5">
              <div className="flex flex-col items-center">
                {medal ? (
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-full border-2 ring-2 ring-inset ring-white/35 shadow-[0_0_18px_rgba(250,204,21,0.34)]"
                    style={{
                      borderColor: medal.ringColor,
                      backgroundColor: medal.fillColor,
                      color: medal.textColor,
                    }}
                  >
                    <Award size={22} />
                  </div>
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-dashed border-emerald-600/80 text-emerald-400">
                    <Award size={18} />
                  </div>
                )}
                <span className="mt-1.5 text-[11px] font-semibold text-emerald-100">
                  {medal ? `${medal.label} Medal` : 'No Medal'}
                </span>
              </div>

              <div className="text-right">
                <div className="text-[11px] font-medium text-emerald-300/85">Score</div>
                <div className="font-mono text-3xl font-extrabold leading-tight tabular-nums text-white">
                  {score}
                </div>
                <div className="mt-1 flex items-center justify-end gap-2 text-[11px] text-emerald-200/85">
                  <span>
                    Fruit{' '}
                    <span className="font-mono font-semibold tabular-nums text-amber-300">
                      {runFruits}
                    </span>
                  </span>
                  {lastRunResult && lastRunResult.bestStreak >= 2 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        Streak{' '}
                        <span className="font-mono font-semibold tabular-nums text-amber-300">
                          {Math.min(4, lastRunResult.bestStreak)}x
                        </span>
                      </span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span>
                    Best{' '}
                    <span className="font-mono font-semibold tabular-nums text-amber-300">
                      {progress.bestScore}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            {lastRunResult && lastRunResult.newlyUnlockedSkins.length > 0 && (
              <div className="mt-3 flex items-center justify-between rounded-xl border border-amber-400/50 bg-amber-400/15 px-3.5 py-2.5 text-left">
                <div className="flex items-center gap-2.5">
                  <ParrotSvg
                    paletteId={lastRunResult.newlyUnlockedSkins[0]}
                    size={42}
                    wingUp
                  />
                  <div>
                    <div className="text-[11px] font-bold text-amber-300">
                      New Parrot Unlocked
                    </div>
                    <div className="text-xs font-semibold text-white">
                      {getSkinById(lastRunResult.newlyUnlockedSkins[0]).name}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSelectSkin(lastRunResult.newlyUnlockedSkins[0]);
                  }}
                  className="rounded-lg bg-amber-400 px-3 py-1.5 text-[11px] font-extrabold text-emerald-950 hover:bg-amber-300 whitespace-nowrap"
                >
                  Equip
                </button>
              </div>
            )}

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleShareCard}
                className="w-full rounded-xl border border-emerald-700/60 bg-emerald-900/90 px-4 py-2.5 text-xs font-bold text-emerald-100 transition-colors hover:bg-emerald-800 whitespace-nowrap"
              >
                {copiedCard ? 'Scorecard Copied to Clipboard!' : 'Share Run Scorecard'}
              </button>

              <button
                type="button"
                onClick={() => {
                  resetWorld('PLAYING');
                  velocityRef.current = -physicsRef.current.jumpVelocity;
                  triggerWingFlap();
                  spawnFeathers(dimsRef.current.birdLeft + 10, birdYRef.current + 18, 3, false);
                  soundEngine.playFlap();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-extrabold text-emerald-950 shadow-[0_3px_0_#B45309] transition-colors hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap"
              >
                <RotateCcw size={16} />
                <span>Play Again</span>
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveModal('skins')}
                  className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-emerald-700/60 bg-emerald-900/90 px-3 py-2 text-xs font-semibold text-emerald-100 transition-colors hover:bg-emerald-800 whitespace-nowrap"
                >
                  <Palette size={14} className="text-amber-300" />
                  <span>Skins</span>
                </button>
                <button
                  type="button"
                  onClick={() => resetWorld('TITLE_MENU')}
                  className="min-h-[42px] rounded-xl border border-emerald-700/60 bg-emerald-900/90 px-3 py-2 text-xs font-semibold text-emerald-100 transition-colors hover:bg-emerald-800 whitespace-nowrap"
                >
                  Main Menu
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Parrot Customisation Modal */}
      {activeModal === 'skins' && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-emerald-950/70 px-4 backdrop-blur-[2px]">
          <div
            role="dialog"
            aria-label="Parrot Customisation"
            className="animate-modal-in w-full max-w-[390px] rounded-2xl border border-emerald-500/25 bg-emerald-950/95 p-6 shadow-[0_24px_60px_rgba(2,24,14,0.75)]"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  Parrot Customisation
                </h2>
                <p className="mt-0.5 text-xs text-emerald-300/85">
                  {activeSkin.name} · {progress.totalFruits} fruit collected
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal('none')}
                aria-label="Close customisation"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-700/60 bg-emerald-900/90 text-emerald-100 transition-colors hover:bg-emerald-800"
              >
                <X size={17} />
              </button>
            </div>

            {/* Tab Navigation */}
            <div className="mt-3.5 grid grid-cols-4 gap-1 rounded-xl bg-emerald-900/80 p-1">
              {(['skins', 'hats', 'glasses', 'pets'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setSkinsTab(tab)}
                  className={`rounded-lg py-1.5 text-xs font-bold capitalize transition-colors ${
                    skinsTab === tab
                      ? 'bg-amber-400 text-emerald-950 shadow-sm'
                      : 'text-emerald-200 hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 max-h-[58vh] overflow-y-auto pr-0.5">
              {skinsTab === 'skins' &&
                PARROT_SKINS.map((skin, idx) => {
                  const unlocked = isSkinUnlocked(
                    skin,
                    progress.bestScore,
                    progress.totalFruits
                  );
                  const selected = progress.selectedSkin === skin.id;
                  const isLastOdd =
                    idx === PARROT_SKINS.length - 1 && PARROT_SKINS.length % 2 === 1;

                  return (
                    <button
                      key={skin.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => {
                        if (unlocked) {
                          onSelectSkin(skin.id);
                          soundEngine.playFruit(1);
                        }
                      }}
                      className={`relative flex rounded-xl border p-3.5 transition-all duration-150 ${
                        isLastOdd
                          ? 'col-span-2 flex-row items-center justify-between px-4 text-left'
                          : 'flex-col items-center text-center'
                      } ${
                        selected
                          ? 'border-amber-400 bg-emerald-800/85 ring-2 ring-amber-400/25'
                          : unlocked
                          ? 'border-emerald-700/70 bg-emerald-900/55 hover:border-emerald-500 hover:bg-emerald-900/80'
                          : 'border-emerald-800/60 bg-emerald-950/80 opacity-75 cursor-not-allowed'
                      }`}
                    >
                      <div
                        className={`flex items-center justify-center ${
                          isLastOdd ? 'h-12 w-16' : 'h-12'
                        }`}
                      >
                        <ParrotSvg
                          paletteId={skin.id}
                          size={56}
                          wingUp={selected}
                          className={unlocked ? '' : 'grayscale opacity-75'}
                        />
                      </div>
                      <div className={isLastOdd ? 'flex-1 pl-3' : 'mt-1.5'}>
                        <div className="text-xs font-bold text-white">
                          {skin.name}
                        </div>
                        <div
                          className={`mt-0.5 flex items-center gap-1 text-[11px] ${
                            isLastOdd ? 'justify-start' : 'justify-center'
                          } ${selected ? 'font-semibold text-amber-300' : 'text-emerald-300/85'}`}
                        >
                          {!unlocked && <Lock size={10} />}
                          <span>
                            {selected
                              ? 'Equipped'
                              : unlocked
                              ? 'Tap to equip'
                              : skin.unlockHint}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}

              {skinsTab === 'hats' &&
                HAT_CONFIGS.map((hat) => {
                  const unlocked = isHatUnlocked(
                    hat,
                    progress.bestScore,
                    progress.totalFruits
                  );
                  const selected = progress.equippedHat === hat.id;

                  return (
                    <button
                      key={hat.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => {
                        if (unlocked) {
                          onSelectHat(hat.id);
                          soundEngine.playFruit(1);
                        }
                      }}
                      className={`relative flex flex-col items-center rounded-xl border p-3.5 text-center transition-all duration-150 ${
                        selected
                          ? 'border-amber-400 bg-emerald-800/85 ring-2 ring-amber-400/25'
                          : unlocked
                          ? 'border-emerald-700/70 bg-emerald-900/55 hover:border-emerald-500 hover:bg-emerald-900/80'
                          : 'border-emerald-800/60 bg-emerald-950/80 opacity-75 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex h-12 items-center justify-center">
                        <ParrotSvg
                          paletteId={progress.selectedSkin}
                          hat={hat.id}
                          size={52}
                        />
                      </div>
                      <div className="mt-1.5">
                        <div className="text-xs font-bold text-white">
                          {hat.name}
                        </div>
                        <div
                          className={`mt-0.5 flex items-center justify-center gap-1 text-[11px] ${
                            selected ? 'font-semibold text-amber-300' : 'text-emerald-300/85'
                          }`}
                        >
                          {!unlocked && <Lock size={10} />}
                          <span>
                            {selected
                              ? 'Equipped'
                              : unlocked
                              ? 'Tap to equip'
                              : hat.unlockHint}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}

              {skinsTab === 'glasses' &&
                GLASSES_CONFIGS.map((glasses) => {
                  const unlocked = isGlassesUnlocked(
                    glasses,
                    progress.bestScore,
                    progress.totalFruits
                  );
                  const selected = progress.equippedGlasses === glasses.id;

                  return (
                    <button
                      key={glasses.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => {
                        if (unlocked) {
                          onSelectGlasses(glasses.id);
                          soundEngine.playFruit(1);
                        }
                      }}
                      className={`relative flex flex-col items-center rounded-xl border p-3.5 text-center transition-all duration-150 ${
                        selected
                          ? 'border-amber-400 bg-emerald-800/85 ring-2 ring-amber-400/25'
                          : unlocked
                          ? 'border-emerald-700/70 bg-emerald-900/55 hover:border-emerald-500 hover:bg-emerald-900/80'
                          : 'border-emerald-800/60 bg-emerald-950/80 opacity-75 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex h-12 items-center justify-center">
                        <ParrotSvg
                          paletteId={progress.selectedSkin}
                          glasses={glasses.id}
                          size={52}
                        />
                      </div>
                      <div className="mt-1.5">
                        <div className="text-xs font-bold text-white">
                          {glasses.name}
                        </div>
                        <div
                          className={`mt-0.5 flex items-center justify-center gap-1 text-[11px] ${
                            selected ? 'font-semibold text-amber-300' : 'text-emerald-300/85'
                          }`}
                        >
                          {!unlocked && <Lock size={10} />}
                          <span>
                            {selected
                              ? 'Equipped'
                              : unlocked
                              ? 'Tap to equip'
                              : glasses.unlockHint}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}

              {skinsTab === 'pets' &&
                PET_CONFIGS.map((pet) => {
                  const unlocked = isPetUnlocked(
                    pet,
                    progress.bestScore,
                    progress.totalFruits
                  );
                  const selected = progress.equippedPet === pet.id;

                  return (
                    <button
                      key={pet.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => {
                        if (unlocked) {
                          onSelectPet(pet.id);
                          soundEngine.playFruit(1);
                        }
                      }}
                      className={`relative flex flex-col items-center rounded-xl border p-3.5 text-center transition-all duration-150 ${
                        selected
                          ? 'border-amber-400 bg-emerald-800/85 ring-2 ring-amber-400/25'
                          : unlocked
                          ? 'border-emerald-700/70 bg-emerald-900/55 hover:border-emerald-500 hover:bg-emerald-900/80'
                          : 'border-emerald-800/60 bg-emerald-950/80 opacity-75 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex h-12 items-center justify-center">
                        {pet.id === 'none' ? (
                          <div className="text-xs text-emerald-300/80">No Pet</div>
                        ) : (
                          <svg width="40" height="30" viewBox="0 0 36 28" fill="none" className="drop-shadow-sm">
                            {pet.id === 'parakeet' && (
                              <>
                                <ellipse cx="18" cy="14" rx="10" ry="8" fill="#38BDF8" stroke="#0F172A" strokeWidth="1.2" />
                                <circle cx="23" cy="11" r="2" fill="#FFFFFF" /><circle cx="23.5" cy="11" r="1" fill="#0F172A" />
                                <path d="M26 13L32 12L27 15Z" fill="#FACC15" stroke="#0F172A" strokeWidth="1" />
                              </>
                            )}
                            {pet.id === 'toucan' && (
                              <>
                                <ellipse cx="18" cy="14" rx="11" ry="8.5" fill="#1E293B" stroke="#0F172A" strokeWidth="1.2" />
                                <circle cx="23" cy="11" r="2" fill="#FDE68A" /><circle cx="23.5" cy="11" r="1" fill="#0F172A" />
                                <path d="M26 12C31 10 35 13 35 15C35 17 31 16 26 15Z" fill="#FB923C" stroke="#0F172A" strokeWidth="1" />
                              </>
                            )}
                            {pet.id === 'frog' && (
                              <>
                                <ellipse cx="18" cy="15" rx="10" ry="7" fill="#22C55E" stroke="#14532D" strokeWidth="1.2" />
                                <circle cx="14" cy="9" r="3" fill="#4ADE80" stroke="#14532D" strokeWidth="1" /><circle cx="14" cy="9" r="1.2" fill="#0F172A" />
                                <circle cx="22" cy="9" r="3" fill="#4ADE80" stroke="#14532D" strokeWidth="1" /><circle cx="22" cy="9" r="1.2" fill="#0F172A" />
                                <path d="M14 17H22" stroke="#14532D" strokeWidth="1.2" strokeLinecap="round" />
                              </>
                            )}
                          </svg>
                        )}
                      </div>
                      <div className="mt-1.5">
                        <div className="text-xs font-bold text-white">
                          {pet.name}
                        </div>
                        <div
                          className={`mt-0.5 flex items-center justify-center gap-1 text-[11px] ${
                            selected ? 'font-semibold text-amber-300' : 'text-emerald-300/85'
                          }`}
                        >
                          {!unlocked && <Lock size={10} />}
                          <span>
                            {selected
                              ? 'Equipped'
                              : unlocked
                              ? 'Tap to equip'
                              : pet.unlockHint}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* Medals & High Scores Modal */}
      {activeModal === 'medals' && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-emerald-950/70 px-4 backdrop-blur-[2px]">
          <div
            role="dialog"
            aria-label="Medals and High Scores"
            className="animate-modal-in w-full max-w-[376px] rounded-2xl border border-emerald-500/25 bg-emerald-950/95 p-6 shadow-[0_24px_60px_rgba(2,24,14,0.75)]"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  Medals &amp; Top Runs
                </h2>
                <p className="mt-0.5 text-xs text-emerald-300/85">
                  Best {progress.bestScore} · Fruit {progress.totalFruits}
                  {progress.bestStreak >= 2
                    ? ` · Streak ${Math.min(4, progress.bestStreak)}x`
                    : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal('none')}
                aria-label="Close medals"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-700/60 bg-emerald-900/90 text-emerald-100 transition-colors hover:bg-emerald-800"
              >
                <X size={17} />
              </button>
            </div>

            {/* Medal Cabinet */}
            <div className="mt-4 grid grid-cols-4 gap-2.5">
              {MEDAL_TIERS.map((tier) => {
                const earned =
                  progress.unlockedMedals.includes(tier.id) ||
                  progress.bestScore >= tier.minScore;
                return (
                  <div
                    key={tier.id}
                    className={`flex flex-col items-center rounded-xl border p-2.5 text-center ${
                      earned
                        ? 'border-emerald-600/80 bg-emerald-900/65'
                        : 'border-emerald-900 bg-emerald-950/70 opacity-55'
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-full border-2 ${
                        earned ? 'shadow-[0_0_12px_rgba(250,204,21,0.22)]' : ''
                      }`}
                      style={
                        earned
                          ? {
                              borderColor: tier.ringColor,
                              backgroundColor: tier.fillColor,
                              color: tier.textColor,
                            }
                          : {
                              borderColor: '#334155',
                              backgroundColor: 'transparent',
                              color: '#64748B',
                            }
                      }
                    >
                      <Award size={16} />
                    </div>
                    <span className="mt-1.5 text-[11px] font-bold text-white">
                      {tier.label}
                    </span>
                    <span className="font-mono text-[10px] tabular-nums text-emerald-300/85">
                      {tier.minScore}+
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Top 5 Runs */}
            <div className="mt-4 border-t border-emerald-800/80 pt-3.5">
              <div className="mb-2.5 text-xs font-semibold text-emerald-200">
                Top Local Scores
              </div>
              {progress.highScores.length === 0 ? (
                <p className="rounded-xl border border-dashed border-emerald-800 py-6 text-center text-xs text-emerald-300/80">
                  Finish a run to record your first high score.
                </p>
              ) : (
                <div className="divide-y divide-emerald-800/60 rounded-xl border border-emerald-800/80 bg-emerald-900/45">
                  {progress.highScores.map((entry, idx) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between px-4 py-2.5 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-4 font-mono font-bold tabular-nums ${
                            idx === 0 ? 'text-amber-300' : 'text-emerald-300/80'
                          }`}
                        >
                          {idx + 1}.
                        </span>
                        <ParrotSvg paletteId={entry.skin} size={28} />
                        <span className="font-mono font-bold tabular-nums text-white">
                          {entry.score}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] tabular-nums text-amber-300">
                        {entry.fruits} fruit
                        {entry.bestStreak && entry.bestStreak >= 2
                          ? ` · ${Math.min(4, entry.bestStreak)}x`
                          : ''}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
