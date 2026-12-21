import React from 'react';
import { FruitKind } from '../types/game';

interface FruitItemProps {
  x: number;
  y: number;
  kind: FruitKind;
}

export const FRUIT_SIZE = 34;

export const FruitItem: React.FC<FruitItemProps> = ({ x, y, kind }) => {
  return (
    <div
      className="pointer-events-none absolute top-0 left-0 will-change-transform"
      style={{
        width: FRUIT_SIZE,
        height: FRUIT_SIZE,
        transform: `translate3d(${x - FRUIT_SIZE / 2}px, ${y - FRUIT_SIZE / 2}px, 0)`,
      }}
      aria-hidden="true"
    >
      <div className="animate-fruit-bob relative flex h-full w-full items-center justify-center">
        {/* Luminous tropical aura so fruit pops cleanly across day, sunset, and night */}
        <div
          className="absolute -inset-1 rounded-full opacity-55 blur-[6px]"
          style={{
            backgroundColor:
              kind === 'pineapple'
                ? '#FEF08A'
                : kind === 'berry'
                ? '#FDA4AF'
                : '#FDE68A',
          }}
        />
        <FruitSvg
          kind={kind}
          size={33}
          className="drop-shadow-[0_3px_4px_rgba(12,32,18,0.42)]"
        />
        {/* Tiny orbiting sparkle glint */}
        <svg
          width="10"
          height="10"
          viewBox="0 0 12 12"
          className="animate-fruit-glint absolute -top-0.5 -right-0.5"
        >
          <path
            d="M6 0L7.4 4.6L12 6L7.4 7.4L6 12L4.6 7.4L0 6L4.6 4.6Z"
            fill={kind === 'berry' ? '#FFE4E6' : '#FEF9C3'}
          />
        </svg>
      </div>
    </div>
  );
};

export const FruitSvg: React.FC<{
  kind: FruitKind;
  size?: number;
  className?: string;
}> = ({ kind, size = 24, className = '' }) => {
  if (kind === 'mango') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        className={`relative ${className}`}
      >
        {/* Leaf */}
        <path
          d="M17 8C20 3 25 3 27 6C23 8 20 9 17 8Z"
          fill="#22C55E"
          stroke="#14532D"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* Stem */}
        <path d="M16 9V5" stroke="#713F12" strokeWidth="2" strokeLinecap="round" />
        {/* Mango body */}
        <path
          d="M16 8.5C9.5 8.5 6 14 7 20C8 25.5 13 28 18.5 26C24 24 26 17.5 23 12.2C21.2 9.5 18.8 8.5 16 8.5Z"
          fill="url(#mango-grad)"
          stroke="#7C2D12"
          strokeWidth="1.9"
        />
        {/* Gloss */}
        <path
          d="M11.5 14C10.8 16.5 11.2 19.5 12.8 21.5"
          stroke="#FEF9C3"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.8"
        />
        <defs>
          <linearGradient id="mango-grad" x1="8" y1="9" x2="24" y2="26">
            <stop stopColor="#FACC15" />
            <stop offset="0.55" stopColor="#FB923C" />
            <stop offset="1" stopColor="#EA580C" />
          </linearGradient>
        </defs>
      </svg>
    );
  }

  if (kind === 'berry') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        className="relative"
      >
        <path
          d="M16 9C13 4 9 4 7 7C10 9 13 9.5 16 9Z"
          fill="#22C55E"
          stroke="#14532D"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M16 9C19 4 23 4 25 7C22 9 19 9.5 16 9Z"
          fill="#4ADE80"
          stroke="#14532D"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle
          cx="16"
          cy="18"
          r="9.5"
          fill="url(#berry-grad)"
          stroke="#4C0519"
          strokeWidth="1.9"
        />
        <circle cx="12.6" cy="14.5" r="2.1" fill="#FFE4E6" opacity="0.85" />
        <circle cx="19" cy="20.5" r="1.2" fill="#9F1239" opacity="0.7" />
        <circle cx="14.5" cy="22" r="1.1" fill="#9F1239" opacity="0.7" />
        <defs>
          <linearGradient id="berry-grad" x1="8" y1="10" x2="24" y2="26">
            <stop stopColor="#FB7185" />
            <stop offset="0.6" stopColor="#E11D48" />
            <stop offset="1" stopColor="#9F1239" />
          </linearGradient>
        </defs>
      </svg>
    );
  }

  // Golden Pineapple (+3)
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className="relative"
    >
      {/* Spiky green crown */}
      <path
        d="M16 11L11 4L14.5 7L16 2L17.5 7L21 4L16 11Z"
        fill="#22C55E"
        stroke="#14532D"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Body */}
      <ellipse
        cx="16"
        cy="19.5"
        rx="7.8"
        ry="9.2"
        fill="url(#pineapple-grad)"
        stroke="#713F12"
        strokeWidth="1.9"
      />
      {/* Diamond crosshatch */}
      <path
        d="M10.5 15L21 24.5M10.5 23.5L21.5 14.5M15.5 10.5L22.8 18M9.5 19.5L16.5 28"
        stroke="#A16207"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* Specular shine */}
      <ellipse cx="13" cy="16" rx="1.6" ry="3" fill="#FEF9C3" opacity="0.75" />
      <defs>
        <linearGradient id="pineapple-grad" x1="10" y1="11" x2="22" y2="28">
          <stop stopColor="#FEF08A" />
          <stop offset="0.5" stopColor="#FACC15" />
          <stop offset="1" stopColor="#CA8A04" />
        </linearGradient>
      </defs>
    </svg>
  );
};
