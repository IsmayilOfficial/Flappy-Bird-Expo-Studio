import React from 'react';
import { BIRD_HEIGHT, BIRD_WIDTH } from '../types/game';

interface BirdProps {
  x: number;
  y: number;
  rotation: number;
  wingUp: boolean;
  showHitbox?: boolean;
  hitboxForgiveness?: number;
}

export const Bird: React.FC<BirdProps> = ({
  x,
  y,
  rotation,
  wingUp,
  showHitbox = false,
  hitboxForgiveness = 5,
}) => {
  return (
    <div
      className="pointer-events-none absolute top-0 left-0 will-change-transform"
      style={{
        width: BIRD_WIDTH,
        height: BIRD_HEIGHT,
        transform: `translate3d(${x}px, ${y}px, 0) rotate(${rotation}deg)`,
        transformOrigin: 'center center',
      }}
    >
      {/* Extended SVG so long tail feathers, crest, and hooked beak never clip */}
      <svg
        width={68}
        height={48}
        viewBox="-14 -8 68 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute -left-[14px] -top-[8px]"
        aria-hidden="true"
      >
        {/* Long layered parrot tail feathers */}
        <g>
          {/* Lower blue tail feather */}
          <path
            d="M11 22L-12 31C-13 31.5 -12.5 33.5 -10.5 33L11 26Z"
            fill="#2563EB"
            stroke="#3B0F0A"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Middle green tail feather */}
          <path
            d="M10 19L-10 23C-11.5 23.4 -11.3 25.6 -9.5 25.6L11 23Z"
            fill="#16A34A"
            stroke="#3B0F0A"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Upper scarlet tail feather */}
          <path
            d="M11 16L-6 15.5C-7.5 15.5 -7.8 17.6 -6.2 18L11 20.5Z"
            fill="#EF4444"
            stroke="#3B0F0A"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </g>

        {/* Little feet tucked underneath */}
        <path
          d="M21 30L19 34M22 30L22 34.5M26 29.5L25 33.5"
          stroke="#475569"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Head crest / tuft feathers */}
        <path
          d="M22 7.5C20 2 17 -1 21 0C22.5 0.4 24 2.5 25 5.5C25.5 2 27 -2 29.5 0.5C30.8 1.8 30.2 4.8 29 7.2Z"
          fill="#EF4444"
          stroke="#3B0F0A"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M25.5 5.5C26 2.8 27.5 0.8 29 1.6"
          stroke="#FACC15"
          strokeWidth="1.4"
          strokeLinecap="round"
        />

        {/* Main scarlet parrot body & rounded head */}
        <path
          d="M7 18.5C7 10.2 16 5.2 26.2 5.2C33.8 5.2 39 9.6 39 15.8C39 23.4 31.8 30.2 21 30.2C12.8 30.2 7 25.5 7 18.5Z"
          fill="#EF4444"
          stroke="#3B0F0A"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />

        {/* Deeper crimson chest/belly shading */}
        <path
          d="M11 23C14.5 27.8 24.5 29.4 32 24.5"
          stroke="#B91C1C"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        {/* Soft highlight on crown */}
        <path
          d="M20.5 8.5C24 6.8 29.5 6.8 33 9"
          stroke="#FCA5A5"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.8"
        />

        {/* Iconic white macaw cheek patch */}
        <path
          d="M25.5 13C25.5 9.8 28.4 8.2 32 8.6C35.4 9 37.2 11.4 37 14.5C36.8 17.2 34.4 18.4 31 18C27.8 17.6 25.5 15.8 25.5 13Z"
          fill="#FFFBEB"
          stroke="#3B0F0A"
          strokeWidth="1.4"
        />
        {/* Subtle facial feather lines on cheek patch */}
        <path
          d="M27.6 15.2C29.4 16 31.6 16.2 33.4 15.8"
          stroke="#DC2626"
          strokeWidth="0.9"
          strokeLinecap="round"
          opacity="0.65"
        />

        {/* Expressive eye */}
        <circle
          cx="32"
          cy="12.2"
          r="3.2"
          fill="#FEF9C3"
          stroke="#3B0F0A"
          strokeWidth="1.3"
        />
        <circle cx="32.7" cy="12.1" r="1.85" fill="#0F172A" />
        <circle cx="33.3" cy="11.3" r="0.65" fill="#FFFFFF" />

        {/* Hooked curved macaw beak */}
        {/* Lower dark mandible */}
        <path
          d="M36.5 18.5C39.2 18.5 41.5 19.6 42.2 21.8C40 23.2 37.4 22.8 35.8 21.2Z"
          fill="#334155"
          stroke="#1E293B"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* Upper curved golden/ivory hooked mandible */}
        <path
          d="M36.8 12.2C42.8 11.8 48.2 14.8 49 20.6C49.3 22.8 48.1 24.4 46.8 24.8C46.2 22.4 44.8 20.4 42.4 19.8C40.2 19.2 38 19.2 36.2 18.8Z"
          fill="#FDE68A"
          stroke="#3B0F0A"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        {/* Beak ridge highlight & nostril */}
        <path
          d="M39 14C42.2 14 45.2 15.2 46.8 17.8"
          stroke="#FFFFFF"
          strokeWidth="1.3"
          strokeLinecap="round"
          opacity="0.85"
        />
        <circle cx="38.6" cy="15.2" r="0.9" fill="#3B0F0A" />

        {/* Layered animated tropical wing (Red -> Yellow -> Blue) */}
        <g
          style={{
            transform: wingUp
              ? 'translateY(-4px) rotate(-18deg)'
              : 'translateY(2px) rotate(12deg)',
            transformOrigin: '21px 18px',
            transition: 'transform 90ms ease-out',
          }}
        >
          {/* Outer royal blue flight feathers */}
          <path
            d="M23 18.5C18 16.5 10.5 17 6.5 21.2C8.5 22.8 11.5 23.2 13.5 22.4C10.8 24 8.8 24.8 7.5 25.4C11.8 26.8 18.8 25.8 23.5 22.5Z"
            fill="#2563EB"
            stroke="#3B0F0A"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          {/* Middle bright yellow wing band */}
          <path
            d="M24 16.8C19 14.8 12.2 15.6 9.2 19.4C13 21.2 19.5 21.2 24.2 19Z"
            fill="#FACC15"
            stroke="#3B0F0A"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Upper scarlet shoulder feather */}
          <path
            d="M24.8 16C21 13.2 15.2 13.4 12.8 16.4C15.8 18.2 21.2 18.6 24.8 16Z"
            fill="#EF4444"
            stroke="#3B0F0A"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </g>
      </svg>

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
