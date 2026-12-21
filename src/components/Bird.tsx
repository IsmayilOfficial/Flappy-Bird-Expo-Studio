import React from 'react';
import {
  BIRD_HEIGHT,
  BIRD_WIDTH,
  ParrotSkinId,
  getSkinById,
} from '../types/game';

interface BirdProps {
  x: number;
  y: number;
  rotation: number;
  wingUp: boolean;
  skin?: ParrotSkinId;
  squash?: number;
  isCrashed?: boolean;
  showHitbox?: boolean;
  hitboxForgiveness?: number;
}

export const Bird: React.FC<BirdProps> = ({
  x,
  y,
  rotation,
  wingUp,
  skin = 'scarlet',
  squash = 1,
  isCrashed = false,
  showHitbox = false,
  hitboxForgiveness = 5,
}) => {
  const palette = getSkinById(skin);
  const scaleX = squash > 1 ? 1 / Math.sqrt(squash) : 1;
  const scaleY = squash;

  return (
    <div
      className="pointer-events-none absolute top-0 left-0 will-change-transform"
      style={{
        width: BIRD_WIDTH,
        height: BIRD_HEIGHT,
        transform: `translate3d(${x}px, ${y}px, 0) rotate(${rotation}deg) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`,
        transformOrigin: 'center center',
      }}
    >
      <ParrotSvg
        paletteId={palette.id}
        wingUp={wingUp}
        isCrashed={isCrashed}
        size={76}
        className="absolute -left-[18px] -top-[11px] drop-shadow-[0_4px_6px_rgba(6,32,20,0.38)]"
      />

      {showHitbox && (
        <div
          className="absolute border border-rose-500 bg-rose-500/20"
          style={{
            left: hitboxForgiveness,
            top: hitboxForgiveness,
            right: hitboxForgiveness,
            bottom: hitboxForgiveness,
          }}
        />
      )}
    </div>
  );
};

interface ParrotSvgProps {
  paletteId: ParrotSkinId;
  wingUp?: boolean;
  isCrashed?: boolean;
  size?: number;
  className?: string;
}

export const ParrotSvg: React.FC<ParrotSvgProps> = ({
  paletteId,
  wingUp = false,
  isCrashed = false,
  size = 68,
  className = '',
}) => {
  const uid = React.useId();
  const palette = getSkinById(paletteId);
  const height = Math.round((size * 48) / 68);
  const bodyGradId = `parrot-body-${uid}`;
  const beakGradId = `parrot-beak-${uid}`;
  const wingClipId = `parrot-wing-${uid}`;

  return (
    <svg
      width={size}
      height={height}
      viewBox="-14 -8 68 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bodyGradId} x1="18" y1="3" x2="26" y2="33" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={palette.crownHighlight} />
          <stop offset="32%" stopColor={palette.body} />
          <stop offset="100%" stopColor={palette.bellyShade} />
        </linearGradient>

        <linearGradient id={beakGradId} x1="36" y1="12" x2="46" y2="23" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={palette.beakTop} />
          <stop offset="100%" stopColor={palette.beakTop} stopOpacity="0.88" />
        </linearGradient>

        <clipPath id={wingClipId}>
          <path d="M26 16.2C25 12.6 18.8 11.4 13.5 13.2C8.8 14.8 5.2 19.2 6.8 22.8C7.6 24.4 9.8 24.8 12.2 24.2C11.2 25.4 12.2 26.8 14.8 26.4C19.6 25.6 25.2 22.4 26 16.2Z" />
        </clipPath>
      </defs>

      {/* Flowing streamlined tail plumes */}
      <g
        style={{
          transform: wingUp ? 'rotate(6deg)' : 'rotate(-3deg)',
          transformOrigin: '10px 21px',
          transition: 'transform 110ms ease-out',
        }}
      >
        <path
          d="M11 22.5C3.5 23.5 -5.5 27.5 -10.5 31.2C-11.6 32 -10.4 33.6 -8.4 33.1C-1.5 31.4 6 27.5 12 24.5Z"
          fill={palette.tailBottom}
          stroke={palette.outline}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M10.5 19.5C3.5 19.5 -4.5 21.5 -9.5 24C-10.8 24.6 -10.1 26.5 -8.2 26.2C-1.5 25.1 5.5 23 11.5 21.8Z"
          fill={palette.tailMid}
          stroke={palette.outline}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M11.5 16.5C5.5 15.2 -1 15.5 -5.2 16.8C-6.6 17.2 -6.4 19 -4.8 19.2C1 19.8 6.8 19.4 12 19Z"
          fill={palette.tailTop}
          stroke={palette.outline}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </g>

      {/* Swept-back tropical crest plumes */}
      <path
        d="M20.8 6.8C18.2 2.2 14.5 -0.8 11.6 -0.2C10.4 0.1 10.6 1.5 12 2.2C14.8 3.6 16.5 5.4 17.8 7.5Z"
        fill={palette.crestTip}
        stroke={palette.outline}
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path
        d="M26 6.2C23.6 0.8 19.4 -2.8 15.6 -2.4C14.2 -2.2 14.3 -0.6 15.8 0.3C18.8 2.1 21 4.4 22.4 7Z"
        fill={palette.crest}
        stroke={palette.outline}
        strokeWidth="1.55"
        strokeLinejoin="round"
      />

      {/* Plump, aerodynamic parrot body & rounded head */}
      <path
        d="M7.5 19.8C7.5 11.4 14.8 4.4 24.4 4.4C32.2 4.4 37.8 9.2 37.8 16C37.8 24.2 30.8 31.4 20.4 31.4C12.8 31.4 7.5 26.5 7.5 19.8Z"
        fill={`url(#${bodyGradId})`}
        stroke={palette.outline}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />

      {/* Soft glossy crown highlight */}
      <path
        d="M17.2 8.2C21.2 6 27.2 6 31.2 8.4"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.34"
      />

      {/* Clean, soft macaw face patch (no heavy border so the expressive eye leads) */}
      <path
        d="M24.2 13.8C24.2 10 27.2 7.8 31.4 8C35.2 8.2 37.2 10.8 37.2 14.2C37.2 17.5 34.6 19.6 30.8 19.2C26.8 18.8 24.2 16.8 24.2 13.8Z"
        fill={palette.cheek}
      />

      {/* Warm rosy cheek blush */}
      <ellipse
        cx="28.6"
        cy="17.1"
        rx="2.2"
        ry="1.15"
        fill={palette.cheekLine}
        opacity="0.32"
      />

      {/* Large expressive eye (or dizzy X on crash) */}
      <circle
        cx="31.7"
        cy="12.5"
        r="4.5"
        fill={palette.eyeRing}
        stroke={palette.outline}
        strokeWidth="1.25"
      />
      {isCrashed ? (
        <path
          d="M29.7 10.8L33.3 14.4M33.3 10.8L29.7 14.4"
          stroke="#0F172A"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      ) : (
        <>
          <circle cx="32.2" cy="12.5" r="2.75" fill="#0F172A" />
          <circle cx="33.1" cy="11.4" r="1.05" fill="#FFFFFF" />
          <circle cx="31.3" cy="13.4" r="0.45" fill="#FFFFFF" opacity="0.85" />
        </>
      )}

      {/* Sculpted curved macaw beak */}
      <path
        d="M35.6 18.2C38.4 18.2 40.6 19.1 41.2 21.1C39.2 22.6 36.4 22.2 34.8 20.5Z"
        fill={palette.beakBottom}
        stroke={palette.outline}
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path
        d="M35.8 12.6C40.8 12.2 45.4 14.6 46.2 19.8C46.5 21.7 45.6 23.1 44.5 23.4C43.9 21.2 42.6 19.5 40.5 19C38.6 18.6 36.8 18.6 35.2 18.2Z"
        fill={`url(#${beakGradId})`}
        stroke={palette.outline}
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <path
        d="M38 14.1C40.6 14.1 43 15.1 44.3 17.2"
        stroke="#FFFFFF"
        strokeWidth="1.25"
        strokeLinecap="round"
        opacity="0.68"
      />

      {/* Cohesive layered colorful wing with clipped feather bands */}
      <g
        style={{
          transform: wingUp
            ? 'translateY(-3.5px) rotate(-18deg)'
            : 'translateY(1.5px) rotate(13deg)',
          transformOrigin: '21px 20px',
          transition: 'transform 90ms ease-out',
        }}
      >
        <g clipPath={`url(#${wingClipId})`}>
          <rect x="4" y="10" width="24" height="19" fill={palette.wingBottom} />
          <path
            d="M4 10H27V19.6C21 21.8 12 22.4 4 20.2Z"
            fill={palette.wingMid}
          />
          <path
            d="M4 10H27V16.4C22 18 14 18.4 4 16.5Z"
            fill={palette.wingTop}
          />
          {/* Subtle feather sheen */}
          <path
            d="M12.5 14.8C16.8 13.6 20.8 13.8 23.6 15.4"
            stroke="#FFFFFF"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.42"
          />
        </g>
        <path
          d="M26 16.2C25 12.6 18.8 11.4 13.5 13.2C8.8 14.8 5.2 19.2 6.8 22.8C7.6 24.4 9.8 24.8 12.2 24.2C11.2 25.4 12.2 26.8 14.8 26.4C19.6 25.6 25.2 22.4 26 16.2Z"
          stroke={palette.outline}
          strokeWidth="1.65"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
};
