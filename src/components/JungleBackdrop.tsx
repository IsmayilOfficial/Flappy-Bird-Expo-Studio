import React from 'react';
import { GROUND_HEIGHT, WeatherType } from '../types/game';

export type AtmosphereMood = 'morning' | 'sunset' | 'night';

export interface AtmospherePhase {
  mood: AtmosphereMood;
  sunsetAlpha: number;
  nightAlpha: number;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

const CYCLE_LENGTH = 40;

export function getAtmospherePhase(score: number): AtmospherePhase {
  const p = ((score % CYCLE_LENGTH) + CYCLE_LENGTH) % CYCLE_LENGTH;

  // Sunset rises around score 6..13, holds through 18, fades into night by 25;
  // Dawn glow returns smoothly around 31..39 before sunlit morning.
  const dusk = smoothstep(6, 13, p) * (1 - smoothstep(18, 25, p));
  const dawn = smoothstep(31, 36, p) * (1 - smoothstep(37, 40, p));
  const sunsetAlpha = clamp01(Math.max(dusk, dawn));

  // Firefly night rises around 17..24 and fades into dawn by 37.
  const nightAlpha = clamp01(
    smoothstep(17, 24, p) * (1 - smoothstep(31, 37, p))
  );

  const mood: AtmosphereMood =
    nightAlpha >= 0.45 ? 'night' : sunsetAlpha >= 0.45 ? 'sunset' : 'morning';

  return { mood, sunsetAlpha, nightAlpha };
}

interface JungleBackdropProps {
  stageWidth: number;
  moving: boolean;
  score: number;
  weather?: WeatherType;
}

const DAY_FIREFLIES = [
  { left: '9%', bottom: '20%', size: 6, delay: '0s', duration: '4.8s', color: '#FEF08A' },
  { left: '19%', bottom: '29%', size: 5, delay: '1.1s', duration: '5.6s', color: '#D9F99D' },
  { left: '28%', bottom: '18%', size: 7, delay: '2.3s', duration: '5.1s', color: '#FEF08A' },
  { left: '39%', bottom: '26%', size: 5, delay: '0.6s', duration: '6.0s', color: '#BEF264' },
  { left: '49%', bottom: '22%', size: 6, delay: '1.8s', duration: '4.9s', color: '#FEF08A' },
  { left: '61%', bottom: '31%', size: 5, delay: '2.9s', duration: '5.4s', color: '#D9F99D' },
  { left: '72%', bottom: '19%', size: 7, delay: '0.9s', duration: '5.8s', color: '#FEF08A' },
  { left: '83%', bottom: '27%', size: 5, delay: '2.1s', duration: '4.6s', color: '#BEF264' },
  { left: '91%', bottom: '21%', size: 6, delay: '1.4s', duration: '5.3s', color: '#FEF08A' },
];

const NIGHT_FIREFLIES = [
  { left: '14%', bottom: '42%', size: 7, delay: '0.4s', duration: '4.4s', color: '#FDE047' },
  { left: '24%', bottom: '54%', size: 6, delay: '1.6s', duration: '5.2s', color: '#BEF264' },
  { left: '35%', bottom: '38%', size: 8, delay: '2.4s', duration: '4.7s', color: '#FEF08A' },
  { left: '54%', bottom: '48%', size: 7, delay: '0.8s', duration: '5.5s', color: '#FDE047' },
  { left: '67%', bottom: '40%', size: 6, delay: '1.9s', duration: '4.9s', color: '#D9F99D' },
  { left: '77%', bottom: '56%', size: 7, delay: '2.7s', duration: '5.1s', color: '#FEF08A' },
  { left: '88%', bottom: '36%', size: 6, delay: '1.2s', duration: '4.5s', color: '#BEF264' },
];

const NIGHT_STARS = [
  { left: '10%', top: '12%', size: 2.5, delay: '0s' },
  { left: '18%', top: '22%', size: 2, delay: '0.8s' },
  { left: '29%', top: '10%', size: 3, delay: '1.4s' },
  { left: '41%', top: '18%', size: 2, delay: '0.3s' },
  { left: '52%', top: '9%', size: 2.5, delay: '2.1s' },
  { left: '63%', top: '24%', size: 2, delay: '1.1s' },
  { left: '71%', top: '14%', size: 3, delay: '0.5s' },
  { left: '89%', top: '20%', size: 2.5, delay: '1.8s' },
  { left: '94%', top: '11%', size: 2, delay: '0.9s' },
];

export const JungleBackdrop: React.FC<JungleBackdropProps> = ({
  stageWidth,
  moving,
  score,
  weather = 'none',
}) => {
  const cloudTiles = Math.max(4, Math.ceil(stageWidth / 220) + 2);
  const { sunsetAlpha, nightAlpha } = getAtmospherePhase(score);

  const sunbeamOpacity = Math.max(0.08, 1 - nightAlpha * 0.88);
  const butterflyOpacity = Math.max(0.14, 1 - nightAlpha * 0.86);
  const fireflyOpacity = Math.min(1, 0.42 + sunsetAlpha * 0.34 + nightAlpha * 0.58);


  return (
    <>
      {/* Golden Sunset Sky Transition Layer */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#4C1D95] via-[#EA580C] to-[#FDE047] transition-opacity duration-1000 ease-out"
        style={{ opacity: sunsetAlpha * 0.94 }}
        aria-hidden="true"
      />

      {/* Glowing Sunset Horizon Sun */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-1000 ease-out"
        style={{ opacity: sunsetAlpha }}
        aria-hidden="true"
      >
        <div
          className="absolute left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-b from-[#FEF08A] via-[#FDBA74] to-[#F97316]/40 blur-[1px]"
          style={{
            bottom: GROUND_HEIGHT + 115,
            width: 112,
            height: 112,
            boxShadow: '0 0 60px 24px rgba(251, 146, 60, 0.48)',
          }}
        />
      </div>

      {/* Firefly Night Sky Transition Layer */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#060E22] via-[#0F2744] to-[#134E4A] transition-opacity duration-1000 ease-out"
        style={{ opacity: nightAlpha * 0.98 }}
        aria-hidden="true"
      />

      {/* Twinkling Stars & Moonlit Glow */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-1000 ease-out"
        style={{ opacity: nightAlpha }}
        aria-hidden="true"
      >
        {NIGHT_STARS.map((star, idx) => (
          <div
            key={idx}
            className="animate-star-twinkle absolute rounded-full bg-amber-100"
            style={{
              left: star.left,
              top: star.top,
              width: star.size,
              height: star.size,
              boxShadow: '0 0 6px rgba(254, 243, 199, 0.85)',
              animationDelay: star.delay,
              animationPlayState: moving ? 'running' : 'paused',
            }}
          />
        ))}

        {/* Crescent Moon */}
        <div
          className="absolute top-16 right-[14%] h-14 w-14 rounded-full bg-amber-100/95"
          style={{
            boxShadow: '0 0 38px 12px rgba(254, 243, 199, 0.28)',
          }}
        >
          <div className="absolute -top-1 -left-1.5 h-12 w-12 rounded-full bg-[#0A1931]" />
        </div>
      </div>

      {/* Slanted Golden Sunbeams through Canopy (warms at sunset, fades at night) */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-1000 ease-out"
        style={{ opacity: sunbeamOpacity }}
        aria-hidden="true"
      >
        <div
          className="absolute -top-24 left-[8%] h-[135%] w-28 rotate-[16deg] bg-gradient-to-b from-amber-100/35 via-amber-50/10 to-transparent"
        />
        <div
          className="absolute -top-24 left-[36%] h-[135%] w-40 rotate-[18deg] bg-gradient-to-b from-amber-100/25 via-emerald-50/10 to-transparent"
        />
        <div
          className="absolute -top-24 right-[14%] h-[135%] w-24 rotate-[15deg] bg-gradient-to-b from-amber-100/30 via-transparent to-transparent"
        />
      </div>

      {/* Soft Tropical Clouds */}
      <div
        className={`pointer-events-none absolute top-14 left-0 flex transition-opacity duration-1000 ease-out ${
          moving ? 'animate-cloud-drift' : ''
        }`}
        style={{ opacity: Math.max(0.28, 0.85 - nightAlpha * 0.55) }}
        aria-hidden="true"
      >
        {Array.from({ length: cloudTiles }).map((_, idx) => (
          <svg
            key={idx}
            width="220"
            height="64"
            viewBox="0 0 220 64"
            fill="none"
            className="shrink-0"
          >
            <path
              d="M28 48H166C177 48 185 40 185 30C185 21 177 14 168 13C164 5 156 0 145 0C132 0 121 9 119 20C114 17 108 15 100 15C86 15 76 24 74 36C70 34 66 33 61 33C49 33 41 40 41 48H28Z"
              fill={nightAlpha > 0.5 ? '#94A3B8' : sunsetAlpha > 0.45 ? '#FED7AA' : '#F0FDF4'}
              fillOpacity="0.9"
            />
          </svg>
        ))}
      </div>

      {/* Far Misty Rainforest Mountains & Tree Line (Slow Parallax) */}
      <div
        className="pointer-events-none absolute left-0 right-0 overflow-hidden"
        style={{ bottom: GROUND_HEIGHT - 2, height: 220 }}
        aria-hidden="true"
      >
        <svg
          className={`h-full w-[calc(100%+360px)] ${
            moving ? 'animate-canopy-slow' : ''
          }`}
          preserveAspectRatio="none"
        >
          <defs>
            <pattern
              id="jungle-far-ridge"
              width="360"
              height="220"
              patternUnits="userSpaceOnUse"
            >
              {/* Distant hazy hill */}
              <path
                d="M0 220V118C38 92 78 102 118 82C160 60 202 96 244 76C284 56 322 86 360 118V220H0Z"
                fill="#4D9A7E"
                fillOpacity="0.48"
              />
              {/* Second misty canopy silhouette */}
              <path
                d="M0 220V150C26 122 60 128 84 148C104 114 148 112 172 142C200 108 242 116 266 146C294 116 334 120 360 150V220H0Z"
                fill="#2F7D61"
                fillOpacity="0.65"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#jungle-far-ridge)" />
        </svg>
        {/* Distant rainforest valley mist glow */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 transition-colors duration-1000"
          style={{
            background:
              nightAlpha > 0.45
                ? 'linear-gradient(to top, rgba(16, 185, 129, 0.14), transparent)'
                : sunsetAlpha > 0.45
                ? 'linear-gradient(to top, rgba(253, 186, 116, 0.24), transparent)'
                : 'linear-gradient(to top, rgba(220, 252, 231, 0.24), transparent)',
          }}
        />
      </div>

      {/* Midground Palm Trees & Hanging Vines (Medium Parallax) */}
      <div
        className="pointer-events-none absolute left-0 right-0 overflow-hidden"
        style={{ bottom: GROUND_HEIGHT - 2, height: 200 }}
        aria-hidden="true"
      >
        <svg
          className={`h-full w-[calc(100%+320px)] ${
            moving ? 'animate-canopy-mid' : ''
          }`}
          preserveAspectRatio="none"
        >
          <defs>
            <pattern
              id="jungle-mid-canopy"
              width="320"
              height="200"
              patternUnits="userSpaceOnUse"
            >
              {/* Palm trunk 1 */}
              <path
                d="M44 200C46 156 54 118 68 88"
                stroke="#1E4D3B"
                strokeWidth="9"
                strokeLinecap="round"
                opacity="0.78"
              />
              {/* Palm fronds 1 */}
              <g opacity="0.82" fill="#1F6A4A">
                <path d="M68 88C46 72 22 76 10 92C28 88 48 88 68 94Z" />
                <path d="M68 88C52 60 32 52 16 56C36 62 52 72 68 90Z" />
                <path d="M68 88C84 62 110 56 128 66C106 68 86 76 68 92Z" />
                <path d="M68 88C92 80 116 88 128 106C108 98 88 94 68 95Z" />
              </g>

              {/* Palm trunk 2 */}
              <path
                d="M236 200C234 148 226 108 214 78"
                stroke="#1E4D3B"
                strokeWidth="10"
                strokeLinecap="round"
                opacity="0.72"
              />
              {/* Palm fronds 2 */}
              <g opacity="0.78" fill="#165A3D">
                <path d="M214 78C190 62 164 68 150 86C172 80 194 80 214 84Z" />
                <path d="M214 78C202 48 180 40 162 46C184 52 200 62 214 80Z" />
                <path d="M214 78C234 54 260 48 278 60C254 62 234 68 214 82Z" />
                <path d="M214 78C242 72 266 80 280 98C258 90 236 84 214 84Z" />
              </g>

              {/* Lush foreground bushes */}
              <path
                d="M0 200V162C18 144 46 146 62 166C78 138 118 136 138 164C158 142 192 146 210 170C226 138 264 134 286 162C300 148 312 152 320 162V200H0Z"
                fill="#166534"
                fillOpacity="0.88"
              />
              {/* Monstera leaf highlights */}
              <ellipse cx="38" cy="176" rx="18" ry="12" fill="#22C55E" fillOpacity="0.24" />
              <ellipse cx="144" cy="178" rx="22" ry="14" fill="#22C55E" fillOpacity="0.2" />
              <ellipse cx="268" cy="174" rx="20" ry="13" fill="#22C55E" fillOpacity="0.22" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#jungle-mid-canopy)" />
        </svg>
      </div>

      {/* Dusk & Night Atmospheric Mist Tint Over Background Scenery */}
      <div
        className="pointer-events-none absolute inset-0 bg-[#EA580C] transition-opacity duration-1000 ease-out"
        style={{ opacity: sunsetAlpha * 0.14 }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[#041022] transition-opacity duration-1000 ease-out"
        style={{ opacity: nightAlpha * 0.44 }}
        aria-hidden="true"
      />

      {/* Ambient Rainforest Fireflies (brighten and multiply in dusk & night) */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-1000 ease-out"
        style={{ opacity: fireflyOpacity }}
        aria-hidden="true"
      >
        {DAY_FIREFLIES.map((fly, idx) => (
          <div
            key={`day-${idx}`}
            className="animate-firefly absolute rounded-full"
            style={{
              left: fly.left,
              bottom: fly.bottom,
              width: fly.size + nightAlpha * 2,
              height: fly.size + nightAlpha * 2,
              backgroundColor: fly.color,
              boxShadow: `0 0 ${10 + nightAlpha * 8}px ${2 + nightAlpha * 2}px ${fly.color}`,
              animationDelay: fly.delay,
              animationDuration: fly.duration,
              animationPlayState: moving ? 'running' : 'paused',
            }}
          />
        ))}
      </div>

      {/* Nocturnal Canopy Fireflies */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-1000 ease-out"
        style={{ opacity: nightAlpha }}
        aria-hidden="true"
      >
        {NIGHT_FIREFLIES.map((fly, idx) => (
          <div
            key={`night-${idx}`}
            className="animate-firefly absolute rounded-full"
            style={{
              left: fly.left,
              bottom: fly.bottom,
              width: fly.size,
              height: fly.size,
              backgroundColor: fly.color,
              boxShadow: `0 0 16px 4px ${fly.color}`,
              animationDelay: fly.delay,
              animationDuration: fly.duration,
              animationPlayState: moving ? 'running' : 'paused',
            }}
          />
        ))}
      </div>

      {/* Fluttering Tropical Butterflies (active in sunlight & golden sunset) */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-1000 ease-out"
        style={{ opacity: butterflyOpacity }}
        aria-hidden="true"
      >
        {[
          {
            top: '27%',
            duration: '21s',
            delay: '-4s',
            wingTop: '#38BDF8',
            wingBottom: '#0284C7',
            trim: '#0F172A',
            scale: 1,
          },
          {
            top: '44%',
            duration: '26s',
            delay: '-14s',
            wingTop: '#FBBF24',
            wingBottom: '#F97316',
            trim: '#431407',
            scale: 0.85,
          },
          {
            top: '62%',
            duration: '18s',
            delay: '-9s',
            wingTop: '#FB7185',
            wingBottom: '#E11D48',
            trim: '#4C0519',
            scale: 0.92,
          },
        ].map((bf, idx) => (
          <div
            key={idx}
            className="animate-butterfly-glide absolute left-0"
            style={{
              top: bf.top,
              animationDuration: bf.duration,
              animationDelay: bf.delay,
              animationPlayState: moving ? 'running' : 'paused',
            }}
          >
            <div
              style={{
                transform: `scale(${bf.scale})`,
              }}
            >
              <svg
                width="24"
                height="20"
                viewBox="0 0 24 20"
                fill="none"
                className="animate-butterfly-wing origin-center"
                style={{
                  animationPlayState: moving ? 'running' : 'paused',
                }}
              >
                <path
                  d="M12 10C9 4 3 2 2 7C1 11 6 12 12 11Z"
                  fill={bf.wingTop}
                  stroke={bf.trim}
                  strokeWidth="1.2"
                />
                <path
                  d="M12 11C7 11 4 14 6 17C8 19 11 16 12 12Z"
                  fill={bf.wingBottom}
                  stroke={bf.trim}
                  strokeWidth="1.1"
                />
                <path
                  d="M12 10C15 4 21 2 22 7C23 11 18 12 12 11Z"
                  fill={bf.wingTop}
                  stroke={bf.trim}
                  strokeWidth="1.2"
                />
                <path
                  d="M12 11C17 11 20 14 18 17C16 19 13 16 12 12Z"
                  fill={bf.wingBottom}
                  stroke={bf.trim}
                  strokeWidth="1.1"
                />
                <rect x="11.2" y="6" width="1.6" height="9" rx="0.8" fill={bf.trim} />
              </svg>
            </div>
          </div>
        ))}
      </div>

      {/* Hanging Top Jungle Canopy Framing */}
      <div
        className="pointer-events-none absolute top-0 left-0 right-0 z-10 h-16 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-[#052E16]/35 to-transparent" />
        <svg className="h-full w-full" preserveAspectRatio="none">
          <defs>
            <pattern
              id="top-canopy-vines"
              width="280"
              height="64"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M0 0H280V16C254 34 228 26 204 16C176 36 142 32 118 14C88 36 46 34 0 16V0Z"
                fill="#14532D"
                fillOpacity="0.58"
              />
              <path
                d="M0 0H280V8C250 20 218 16 190 8C160 22 124 20 96 6C64 22 30 20 0 8V0Z"
                fill="#166534"
                fillOpacity="0.45"
              />
              <path
                d="M64 14C62 28 66 40 62 52"
                stroke="#15803D"
                strokeWidth="2.2"
                strokeLinecap="round"
                opacity="0.72"
              />
              <ellipse cx="58" cy="34" rx="5.5" ry="3.2" fill="#22C55E" opacity="0.78" transform="rotate(-24 58 34)" />
              <ellipse cx="67" cy="42" rx="5.5" ry="3.2" fill="#16A34A" opacity="0.76" transform="rotate(20 67 42)" />

              <path
                d="M214 14C216 26 212 38 216 48"
                stroke="#15803D"
                strokeWidth="2.2"
                strokeLinecap="round"
                opacity="0.68"
              />
              <ellipse cx="220" cy="31" rx="5.5" ry="3.2" fill="#22C55E" opacity="0.74" transform="rotate(18 220 31)" />
              <ellipse cx="211" cy="40" rx="4.5" ry="2.8" fill="#4ADE80" opacity="0.68" transform="rotate(-22 211 40)" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#top-canopy-vines)" />
        </svg>
      </div>

      {/* Tropical Rain & Storm Overlays */}
      {(weather === 'rain' || weather === 'storm') && (
        <div className="pointer-events-none absolute inset-0 z-12 overflow-hidden" aria-hidden="true">
          <div className="absolute inset-0 bg-blue-950/25" />
          <div
            className={`absolute inset-0 ${moving ? 'animate-rain-fall' : ''}`}
            style={{
              backgroundImage:
                'linear-gradient(to bottom, transparent, rgba(147, 197, 253, 0.5)), linear-gradient(to bottom, transparent, rgba(224, 242, 254, 0.4))',
              backgroundSize: '2px 40px',
              opacity: 0.8,
            }}
          />
        </div>
      )}

      {/* Atmospheric Wind Gust Streams */}
      <div className="pointer-events-none absolute inset-0 z-12 overflow-hidden" aria-hidden="true">
        <div className="animate-wind-gust absolute top-[28%] left-0 h-0.5 w-48 bg-gradient-to-r from-transparent via-white/40 to-transparent" />
        <div className="animate-wind-gust absolute top-[52%] left-0 h-0.5 w-64 bg-gradient-to-r from-transparent via-white/30 to-transparent [animation-delay:1.4s]" />
        <div className="animate-wind-gust absolute top-[72%] left-0 h-0.5 w-56 bg-gradient-to-r from-transparent via-white/35 to-transparent [animation-delay:2.2s]" />
      </div>
    </>
  );
};

export const JungleGround: React.FC<{ moving: boolean; nightAlpha?: number }> = ({
  moving,
  nightAlpha = 0,
}) => {
  return (
    <div
      className="pointer-events-none absolute bottom-0 left-0 right-0 z-10 border-t-[3px] border-[#14532D] bg-[#4A2E1B]"
      style={{ height: GROUND_HEIGHT }}
      aria-hidden="true"
    >
      {/* Mossy lush grass & fern lip */}
      <div className="relative h-6 w-full overflow-hidden border-b-2 border-[#2D1A0E] bg-[#16A34A] shadow-[inset_0_2px_0_rgba(187,247,208,0.45)]">
        <svg
          className={`h-6 w-[calc(100%+128px)] ${
            moving ? 'animate-ground-scroll' : ''
          }`}
        >
          <defs>
            <pattern
              id="jungle-turf-pattern"
              width="64"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <rect width="64" height="24" fill="#16A34A" />
              <polygon points="8,0 28,0 16,24 0,24" fill="#22C55E" />
              <polygon points="40,0 56,0 48,24 32,24" fill="#15803D" fillOpacity="0.6" />
              {/* Tiny blade highlights & sunlit moss lip */}
              <path
                d="M12 0L10 9M30 0L33 8M50 0L48 10"
                stroke="#86EFAC"
                strokeWidth="1.8"
                strokeLinecap="round"
                opacity="0.75"
              />
              <circle cx="20" cy="6" r="1.4" fill="#FEF08A" opacity="0.65" />
              <circle cx="54" cy="11" r="1.2" fill="#BBF7D0" opacity="0.55" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#jungle-turf-pattern)" />
        </svg>
      </div>

      {/* Layered rainforest soil & pebble stripe */}
      <div className="relative h-full w-full overflow-hidden bg-gradient-to-b from-[#5C3A21] via-[#4A2E1B] to-[#321E11]">
        <svg
          className={`h-14 w-[calc(100%+128px)] ${
            moving ? 'animate-ground-scroll' : ''
          }`}
        >
          <defs>
            <pattern
              id="jungle-soil-pattern"
              width="64"
              height="56"
              patternUnits="userSpaceOnUse"
            >
              <ellipse cx="14" cy="18" rx="6" ry="3.5" fill="#3B2313" />
              <ellipse cx="44" cy="30" rx="8" ry="4" fill="#3B2313" />
              <ellipse cx="26" cy="40" rx="5" ry="3" fill="#6E472B" fillOpacity="0.65" />
              <ellipse cx="56" cy="14" rx="4" ry="2.5" fill="#6E472B" fillOpacity="0.55" />
              {/* Tiny fern root */}
              <path
                d="M32 0C30 8 36 12 34 20"
                stroke="#2E1A0E"
                strokeWidth="1.8"
                fill="none"
                strokeLinecap="round"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#jungle-soil-pattern)" />
        </svg>
      </div>

      {/* Subtle night shadow veil on ground turf */}
      <div
        className="pointer-events-none absolute inset-0 bg-[#041022] transition-opacity duration-1000 ease-out"
        style={{ opacity: nightAlpha * 0.34 }}
      />
    </div>
  );
};
