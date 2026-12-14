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
      <svg
        width={BIRD_WIDTH}
        height={BIRD_HEIGHT}
        viewBox="0 0 46 34"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Tail feathers */}
        <path
          d="M5 14L0 11L2 17L0 22L6 20Z"
          fill="#EAB308"
          stroke="#713F12"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Body */}
        <ellipse
          cx="22"
          cy="17"
          rx="17"
          ry="13.5"
          fill="#FACC15"
          stroke="#713F12"
          strokeWidth="2.2"
        />
        {/* Belly highlight */}
        <path
          d="M11 22C14 27 26 28 33 23"
          stroke="#FEF08A"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Eye */}
        <circle
          cx="30.5"
          cy="12"
          r="5.5"
          fill="#FFFFFF"
          stroke="#713F12"
          strokeWidth="2"
        />
        <circle cx="32.2" cy="11.8" r="2.2" fill="#0F172A" />
        <circle cx="33" cy="10.8" r="0.8" fill="#FFFFFF" />
        {/* Beak */}
        <path
          d="M36 16.5H43.5C44.3 16.5 45 17.2 45 18C45 18.8 44.3 19.5 43.5 19.5H36V16.5Z"
          fill="#F97316"
          stroke="#713F12"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M36 19.5H42C42.7 19.5 43.2 20.1 43.2 20.8C43.2 21.5 42.7 22 42 22H36V19.5Z"
          fill="#EA580C"
          stroke="#713F12"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Animated Wing */}
        <g
          style={{
            transform: wingUp ? 'translateY(-3px) rotate(-14deg)' : 'translateY(2px) rotate(10deg)',
            transformOrigin: '17px 17px',
            transition: 'transform 90ms ease-out',
          }}
        >
          <ellipse
            cx="17"
            cy="17.5"
            rx="8"
            ry="5.2"
            fill="#FEF9C3"
            stroke="#713F12"
            strokeWidth="2"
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
