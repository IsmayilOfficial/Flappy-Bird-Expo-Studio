import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Award, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import {
  BIRD_HEIGHT,
  BIRD_WIDTH,
  GROUND_HEIGHT,
  GameState,
  PhysicsConfig,
  getMedalForScore,
} from '../types/game';
import { soundEngine } from '../utils/sound';
import { Bird } from './Bird';
import { Obstacles } from './Obstacles';

interface PipePair {
  id: number;
  x: number;
  gapTop: number;
  scored: boolean;
}

interface GameStageProps {
  physics: PhysicsConfig;
  bestScore: number;
  onRunFinished: (score: number) => void;
}

const PIPE_SPACING = 260;

function randomGapTop(playableHeight: number, pipeGap: number): number {
  const margin = Math.min(72, Math.max(40, Math.round(playableHeight * 0.12)));
  const minTop = margin;
  const maxTop = Math.max(minTop + 24, playableHeight - pipeGap - margin);
  return Math.round(minTop + Math.random() * (maxTop - minTop));
}

function createInitialPipes(
  stageWidth: number,
  playableHeight: number,
  pipeGap: number
): PipePair[] {
  const count = Math.max(2, Math.ceil((stageWidth + PIPE_SPACING) / PIPE_SPACING));
  const startX = Math.max(stageWidth + 40, Math.round(stageWidth * 0.65));
  return Array.from({ length: count }, (_, idx) => ({
    id: idx + 1,
    x: startX + idx * PIPE_SPACING,
    gapTop: randomGapTop(playableHeight, pipeGap),
    scored: false,
  }));
}

export const GameStage: React.FC<GameStageProps> = ({
  physics,
  bestScore,
  onRunFinished,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1024,
    height: typeof window !== 'undefined' ? window.innerHeight : 768,
  }));

  const stageWidth = viewport.width;
  const stageHeight = viewport.height;
  const playableHeight = Math.max(280, stageHeight - GROUND_HEIGHT);
  const birdLeft = Math.min(200, Math.max(72, Math.round(stageWidth * 0.22)));
  const effectiveGap = Math.min(
    physics.pipeGap,
    Math.max(132, Math.round(playableHeight * 0.34))
  );

  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [score, setScore] = useState(0);
  const [muted, setMuted] = useState(false);
  const [impactFlash, setImpactFlash] = useState(false);

  const [renderState, setRenderState] = useState(() => ({
    birdY: playableHeight / 2 - BIRD_HEIGHT / 2,
    rotation: 0,
    wingUp: false,
    pipes: createInitialPipes(stageWidth, playableHeight, effectiveGap),
  }));

  const physicsRef = useRef(physics);
  physicsRef.current = physics;

  const dimsRef = useRef({
    stageWidth,
    playableHeight,
    birdLeft,
    effectiveGap,
  });
  dimsRef.current = { stageWidth, playableHeight, birdLeft, effectiveGap };

  const gameStateRef = useRef<GameState>(gameState);
  gameStateRef.current = gameState;

  const birdYRef = useRef(playableHeight / 2 - BIRD_HEIGHT / 2);
  const velocityRef = useRef(0);
  const pipesRef = useRef<PipePair[]>(
    createInitialPipes(stageWidth, playableHeight, effectiveGap)
  );
  const scoreRef = useRef(0);
  const gameOverAtRef = useRef<number>(0);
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

  const triggerWingFlap = useCallback(() => {
    wingUpRef.current = true;
    if (flapAnimTimerRef.current) {
      window.clearTimeout(flapAnimTimerRef.current);
    }
    flapAnimTimerRef.current = window.setTimeout(() => {
      wingUpRef.current = false;
    }, 130);
  }, []);

  const resetWorld = useCallback((nextState: GameState) => {
    const { stageWidth: w, playableHeight: h, effectiveGap: gap } = dimsRef.current;
    const startY = h / 2 - BIRD_HEIGHT / 2;
    const initialPipes = createInitialPipes(w, h, gap);

    birdYRef.current = startY;
    velocityRef.current = 0;
    pipesRef.current = initialPipes;
    scoreRef.current = 0;
    setScore(0);
    setImpactFlash(false);
    setGameState(nextState);
    gameStateRef.current = nextState;

    setRenderState({
      birdY: startY,
      rotation: 0,
      wingUp: false,
      pipes: initialPipes,
    });
  }, []);

  // Re-initialize pipes on resize while on title menu
  useEffect(() => {
    if (gameStateRef.current === 'TITLE_MENU') {
      resetWorld('TITLE_MENU');
    }
  }, [stageWidth, playableHeight, effectiveGap, resetWorld]);

  const endRun = useCallback(() => {
    if (gameStateRef.current === 'GAME_OVER') return;
    gameStateRef.current = 'GAME_OVER';
    setGameState('GAME_OVER');
    gameOverAtRef.current = performance.now();
    setImpactFlash(true);
    soundEngine.playHit();

    window.setTimeout(() => {
      setImpactFlash(false);
    }, 180);

    onRunFinished(scoreRef.current);
  }, [onRunFinished]);

  const flap = useCallback(() => {
    const current = gameStateRef.current;

    if (current === 'PAUSED') {
      return;
    }

    if (current === 'GAME_OVER') {
      if (performance.now() - gameOverAtRef.current < 360) {
        return;
      }
      resetWorld('PLAYING');
      velocityRef.current = -physicsRef.current.jumpVelocity;
      triggerWingFlap();
      soundEngine.playFlap();
      return;
    }

    if (current === 'TITLE_MENU') {
      resetWorld('PLAYING');
    }

    velocityRef.current = -physicsRef.current.jumpVelocity;
    triggerWingFlap();
    soundEngine.playFlap();
  }, [resetWorld, triggerWingFlap]);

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

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        flap();
      } else if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
        if (gameStateRef.current === 'PLAYING' || gameStateRef.current === 'PAUSED') {
          e.preventDefault();
          togglePause();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [flap, togglePause]);

  // Main 60fps-normalized animation loop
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

      if (current === 'TITLE_MENU') {
        const hoverY = h / 2 - BIRD_HEIGHT / 2 + Math.sin(now * 0.005) * 10;
        birdYRef.current = hoverY;
        setRenderState({
          birdY: hoverY,
          rotation: Math.sin(now * 0.005) * 6,
          wingUp: Math.floor(now / 190) % 2 === 0,
          pipes: pipesRef.current,
        });
      } else if (current === 'PLAYING') {
        const cfg = physicsRef.current;

        velocityRef.current = Math.min(12, velocityRef.current + cfg.gravity * dt);
        birdYRef.current += velocityRef.current * dt;

        if (birdYRef.current < 4) {
          birdYRef.current = 4;
          if (velocityRef.current < 0) {
            velocityRef.current = 0;
          }
        }

        const nextPipes = pipesRef.current.map((p) => ({ ...p }));
        let maxPipeX = 0;
        for (const pipe of nextPipes) {
          if (pipe.x > maxPipeX) maxPipeX = pipe.x;
        }

        for (let i = 0; i < nextPipes.length; i++) {
          const pipe = nextPipes[i];
          pipe.x -= cfg.pipeSpeed * dt;

          if (!pipe.scored && pipe.x + cfg.pipeWidth < bX) {
            pipe.scored = true;
            scoreRef.current += 1;
            setScore(scoreRef.current);
            soundEngine.playScore();
          }

          if (pipe.x + cfg.pipeWidth < -16) {
            const rightmost = Math.max(
              w,
              ...nextPipes.map((p) => p.x)
            );
            pipe.x = rightmost + PIPE_SPACING;
            pipe.gapTop = randomGapTop(h, gap);
            pipe.scored = false;
          }
        }
        pipesRef.current = nextPipes;

        let collided = false;
        if (birdYRef.current + BIRD_HEIGHT >= h) {
          birdYRef.current = h - BIRD_HEIGHT;
          collided = true;
        }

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

        const rotation = Math.max(-28, Math.min(72, velocityRef.current * 5.6));

        setRenderState({
          birdY: birdYRef.current,
          rotation,
          wingUp: wingUpRef.current || velocityRef.current < -1.5,
          pipes: nextPipes,
        });

        if (collided) {
          endRun();
        }
      }

      frameId = window.requestAnimationFrame(step);
    };

    frameId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(frameId);
      if (flapAnimTimerRef.current) {
        window.clearTimeout(flapAnimTimerRef.current);
      }
    };
  }, [endRun]);

  const medal = getMedalForScore(score);
  const isGroundMoving = gameState === 'TITLE_MENU' || gameState === 'PLAYING';
  const cloudTiles = Math.max(4, Math.ceil(stageWidth / 195) + 3);

  return (
    <div
      ref={containerRef}
      role="application"
      aria-label="Flappy Bird game. Click, tap, or press Spacebar to flap."
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        flap();
      }}
      className="relative h-dvh w-screen select-none overflow-hidden bg-gradient-to-b from-[#38BDF8] via-[#7DD3FC] to-[#BAE6FD] cursor-pointer"
      style={{ touchAction: 'manipulation' }}
    >
      {/* Top In-Game Controls & Best Score */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 z-30 flex items-center justify-between">
        <div className="text-sm font-semibold text-slate-900/80 drop-shadow-[0_1px_0_rgba(255,255,255,0.7)]">
          Best{' '}
          <span className="font-mono font-bold tabular-nums text-slate-950">
            {bestScore}
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
            <button
              type="button"
              onClick={togglePause}
              aria-label={gameState === 'PAUSED' ? 'Resume game' : 'Pause game'}
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900/80 text-white backdrop-blur-xs transition-colors hover:bg-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
            >
              {gameState === 'PAUSED' ? <Play size={18} /> : <Pause size={18} />}
            </button>
          )}
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900/80 text-white backdrop-blur-xs transition-colors hover:bg-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          >
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
        </div>
      </div>

      {/* Drifting Cloudscape */}
      <div
        className={`pointer-events-none absolute top-16 left-0 flex opacity-90 ${
          isGroundMoving ? 'animate-cloud-drift' : ''
        }`}
        aria-hidden="true"
      >
        {Array.from({ length: cloudTiles }).map((_, idx) => (
          <svg
            key={idx}
            width="195"
            height="64"
            viewBox="0 0 195 64"
            fill="none"
            className="shrink-0"
          >
            <path
              d="M24 48H154C164 48 172 40 172 30C172 21 165 14 156 13C152 5 144 0 134 0C121 0 111 9 109 21C104 18 98 16 91 16C78 16 68 25 66 37C63 35 59 34 55 34C44 34 36 41 36 48H24Z"
              fill="#F0F9FF"
            />
          </svg>
        ))}
      </div>

      {/* Distant Horizon Skyline */}
      <div
        className="pointer-events-none absolute left-0 right-0 opacity-35"
        style={{ bottom: GROUND_HEIGHT, height: 64 }}
        aria-hidden="true"
      >
        <svg className="h-full w-full" preserveAspectRatio="none">
          <defs>
            <pattern
              id="horizon-skyline"
              width="390"
              height="64"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M0 64V38H22V20H46V42H68V24H94V46H118V16H148V40H176V28H204V48H232V18H262V42H290V26H318V44H346V22H372V40H390V64H0Z"
                fill="#0284C7"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#horizon-skyline)" />
        </svg>
      </div>

      {/* Pipe Obstacles */}
      {renderState.pipes.map((pipe) => (
        <Obstacles
          key={pipe.id}
          x={pipe.x}
          width={physics.pipeWidth}
          gapTop={pipe.gapTop}
          gap={effectiveGap}
          playableHeight={playableHeight}
        />
      ))}

      {/* Bird Sprite */}
      <Bird
        x={birdLeft}
        y={renderState.birdY}
        rotation={renderState.rotation}
        wingUp={renderState.wingUp}
      />

      {/* Scrolling Ground Strip */}
      <div
        className="pointer-events-none absolute bottom-0 left-0 right-0 z-10 border-t-4 border-[#15803D] bg-[#D9B98A]"
        style={{ height: GROUND_HEIGHT }}
        aria-hidden="true"
      >
        <div className="h-4 w-full overflow-hidden border-b-2 border-[#A16207] bg-[#4ADE80]">
          <svg
            className={`h-4 w-[calc(100%+96px)] ${
              isGroundMoving ? 'animate-ground-scroll' : ''
            }`}
          >
            <defs>
              <pattern
                id="ground-turf-pattern"
                width="48"
                height="16"
                patternUnits="userSpaceOnUse"
              >
                <rect width="48" height="16" fill="#4ADE80" />
                <polygon points="10,0 28,0 18,16 0,16" fill="#22C55E" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#ground-turf-pattern)" />
          </svg>
        </div>
      </div>

      {/* Live HUD Score */}
      {gameState !== 'TITLE_MENU' && (
        <div className="pointer-events-none absolute top-10 left-0 right-0 z-20 flex justify-center">
          <span
            className="font-display text-6xl font-extrabold text-white tabular-nums drop-shadow-[0_4px_0_rgba(15,23,42,0.75)]"
            aria-live="polite"
          >
            {score}
          </span>
        </div>
      )}

      {/* Impact Flash */}
      {impactFlash && (
        <div className="pointer-events-none absolute inset-0 z-40 bg-white/60" />
      )}

      {/* Title Menu Overlay */}
      {gameState === 'TITLE_MENU' && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-between pt-20 pb-28 px-6 text-center">
          <div>
            <h1 className="font-display text-5xl font-extrabold tracking-tight text-slate-900 drop-shadow-[0_2px_0_rgba(255,255,255,0.85)] sm:text-6xl">
              Flappy Bird
            </h1>
            <p className="mt-2 text-sm font-medium text-slate-800 sm:text-base">
              Tap anywhere or press Spacebar to fly
            </p>
          </div>

          <button
            type="button"
            onClick={() => flap()}
            className="rounded-xl bg-amber-500 px-8 py-3.5 text-base font-bold text-slate-950 shadow-lg transition-colors hover:bg-amber-400 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 whitespace-nowrap"
          >
            Start Game
          </button>
        </div>
      )}

      {/* Paused Overlay */}
      {gameState === 'PAUSED' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/60 px-6 backdrop-blur-[2px]">
          <div className="w-full max-w-[280px] rounded-2xl border border-slate-700 bg-slate-900 p-6 text-center shadow-2xl">
            <h2 className="font-display text-2xl font-bold text-white">
              Game Paused
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Current score:{' '}
              <span className="font-mono tabular-nums text-white">{score}</span>
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={togglePause}
                className="w-full rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap"
              >
                Resume Game
              </button>
              <button
                type="button"
                onClick={() => resetWorld('TITLE_MENU')}
                className="w-full rounded-xl bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-700 whitespace-nowrap"
              >
                Back to Title
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Game Over Modal */}
      {gameState === 'GAME_OVER' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/55 px-6 backdrop-blur-[2px]">
          <div className="w-full max-w-[300px] rounded-2xl border border-slate-700 bg-slate-900 p-6 text-center shadow-2xl">
            <h2 className="font-display text-3xl font-extrabold text-white">
              Game Over
            </h2>

            <div className="mt-5 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-800/70 px-4 py-3.5">
              <div className="flex flex-col items-center">
                {medal ? (
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-full border-2 font-display text-xs font-bold shadow-sm"
                    style={{
                      borderColor: medal.ringColor,
                      backgroundColor: medal.fillColor,
                      color: medal.textColor,
                    }}
                  >
                    <Award size={20} />
                  </div>
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-dashed border-slate-600 text-slate-500">
                    <Award size={18} />
                  </div>
                )}
                <span className="mt-1.5 text-[11px] font-medium text-slate-400">
                  {medal ? `${medal.label} Medal` : 'No Medal'}
                </span>
              </div>

              <div className="text-right">
                <div className="text-xs text-slate-400">Score</div>
                <div className="font-mono text-2xl font-bold tabular-nums text-white">
                  {score}
                </div>
                <div className="mt-1.5 text-xs text-slate-400">
                  Best{' '}
                  <span className="font-mono font-semibold tabular-nums text-amber-400">
                    {bestScore}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  resetWorld('PLAYING');
                  velocityRef.current = -physicsRef.current.jumpVelocity;
                  triggerWingFlap();
                  soundEngine.playFlap();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 whitespace-nowrap"
              >
                <RotateCcw size={16} />
                <span>Play Again</span>
              </button>
              <button
                type="button"
                onClick={() => resetWorld('TITLE_MENU')}
                className="w-full rounded-xl bg-slate-800 px-4 py-2.5 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-700 whitespace-nowrap"
              >
                Return to Menu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
