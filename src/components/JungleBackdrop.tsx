import React from 'react';
import { GROUND_HEIGHT } from '../types/game';

interface JungleBackdropProps {
  stageWidth: number;
  moving: boolean;
}

export const JungleBackdrop: React.FC<JungleBackdropProps> = ({
  stageWidth,
  moving,
}) => {
  const cloudTiles = Math.max(4, Math.ceil(stageWidth / 220) + 2);

  return (
    <>
      {/* Slanted Golden Sunbeams through Canopy */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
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
        className={`pointer-events-none absolute top-14 left-0 flex opacity-85 ${
          moving ? 'animate-cloud-drift' : ''
        }`}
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
              fill="#F0FDF4"
              fillOpacity="0.92"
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

      {/* Hanging Top Jungle Canopy Framing */}
      <div
        className="pointer-events-none absolute top-0 left-0 right-0 z-10 h-14 overflow-hidden"
        aria-hidden="true"
      >
        <svg className="h-full w-full" preserveAspectRatio="none">
          <defs>
            <pattern
              id="top-canopy-vines"
              width="280"
              height="56"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M0 0H280V14C254 32 228 24 204 14C176 34 142 30 118 12C88 34 46 32 0 14V0Z"
                fill="#14532D"
                fillOpacity="0.5"
              />
              <path
                d="M64 14C62 28 66 38 62 48"
                stroke="#15803D"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.65"
              />
              <ellipse cx="58" cy="34" rx="5" ry="3" fill="#22C55E" opacity="0.7" transform="rotate(-24 58 34)" />
              <ellipse cx="67" cy="40" rx="5" ry="3" fill="#16A34A" opacity="0.7" transform="rotate(20 67 40)" />

              <path
                d="M214 14C216 26 212 36 216 44"
                stroke="#15803D"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.6"
              />
              <ellipse cx="220" cy="30" rx="5" ry="3" fill="#22C55E" opacity="0.68" transform="rotate(18 220 30)" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#top-canopy-vines)" />
        </svg>
      </div>
    </>
  );
};

export const JungleGround: React.FC<{ moving: boolean }> = ({ moving }) => {
  return (
    <div
      className="pointer-events-none absolute bottom-0 left-0 right-0 z-10 border-t-[3px] border-[#14532D] bg-[#4A2E1B]"
      style={{ height: GROUND_HEIGHT }}
      aria-hidden="true"
    >
      {/* Mossy lush grass & fern lip */}
      <div className="relative h-6 w-full overflow-hidden border-b-2 border-[#2D1A0E] bg-[#16A34A]">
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
              {/* Tiny blade highlights */}
              <path
                d="M12 0L10 9M30 0L33 8M50 0L48 10"
                stroke="#86EFAC"
                strokeWidth="1.8"
                strokeLinecap="round"
                opacity="0.7"
              />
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
    </div>
  );
};
