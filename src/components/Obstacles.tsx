import React from 'react';

interface ObstaclesProps {
  x: number;
  width: number;
  gapTop: number;
  gap: number;
  playableHeight: number;
  showHitbox?: boolean;
}

const NODE_INTERVAL = 78;

export const Obstacles: React.FC<ObstaclesProps> = ({
  x,
  width,
  gapTop,
  gap,
  playableHeight,
  showHitbox = false,
}) => {
  const topHeight = Math.max(28, gapTop);
  const bottomTop = gapTop + gap;
  const bottomHeight = Math.max(28, playableHeight - bottomTop);
  const capOverhang = 5;
  const capHeight = 24;

  const topNodes: number[] = [];
  for (let pos = topHeight - 68; pos > 18; pos -= NODE_INTERVAL) {
    topNodes.push(pos);
  }

  const bottomNodes: number[] = [];
  for (let pos = 68; pos < bottomHeight - 16; pos += NODE_INTERVAL) {
    bottomNodes.push(pos);
  }

  return (
    <div
      className="pointer-events-none absolute top-0 left-0 will-change-transform"
      style={{
        width,
        height: playableHeight,
        transform: `translate3d(${x}px, 0, 0)`,
      }}
    >
      {/* Top Bamboo Trunk */}
      <div
        className="absolute top-0 left-0 overflow-hidden border-x-[2.5px] border-[#293910] bg-gradient-to-r from-[#4D6B1D] via-[#84A92C] to-[#3B5315]"
        style={{
          width,
          height: topHeight,
        }}
      >
        {/* Specular bamboo vertical fiber sheen */}
        <div className="absolute inset-y-0 left-2 w-2.5 bg-[#D9F99D]/45" />
        <div className="absolute inset-y-0 left-6 w-1 bg-[#BEF264]/25" />
        <div className="absolute inset-y-0 right-1 w-3 bg-[#1A2E05]/45" />

        {/* Horizontal bamboo segment joints */}
        {topNodes.map((nodeY) => (
          <div
            key={nodeY}
            className="absolute -left-1 -right-1 h-2.5 border-y border-[#293910] bg-gradient-to-b from-[#A3E635]/80 via-[#65A30D] to-[#365314]"
            style={{ top: nodeY }}
          />
        ))}
      </div>

      {/* Top Bamboo Rim Collar */}
      <div
        className="absolute overflow-hidden rounded-sm border-[2.5px] border-[#293910] bg-gradient-to-r from-[#3F6212] via-[#84CC16] to-[#2F4510] shadow-md"
        style={{
          left: -capOverhang,
          top: topHeight - capHeight,
          width: width + capOverhang * 2,
          height: capHeight,
        }}
      >
        <div className="absolute inset-y-0 left-2.5 w-3 bg-[#ECFCCB]/50" />
        <div className="absolute inset-y-0 right-0 w-3.5 bg-[#1A2E05]/50" />
        <div className="absolute inset-x-0 top-1 h-[2px] bg-[#D9F99D]/50" />
      </div>

      {/* Sprouting vine leaf cluster hanging off top bamboo */}
      <svg
        width={width + 24}
        height="26"
        viewBox="0 0 90 26"
        fill="none"
        className="absolute -left-3"
        style={{ top: Math.max(0, topHeight - 10) }}
        aria-hidden="true"
      >
        <path
          d="M12 6C2 8 -1 18 11 20C17 14 19 10 12 6Z"
          fill="#22C55E"
          stroke="#14532D"
          strokeWidth="1.6"
        />
        <path
          d="M78 8C87 10 90 19 79 22C74 16 72 12 78 8Z"
          fill="#16A34A"
          stroke="#14532D"
          strokeWidth="1.6"
        />
        <path
          d="M16 4C26 9 48 9 74 4"
          stroke="#14532D"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      {/* Bottom Bamboo Trunk */}
      <div
        className="absolute bottom-0 left-0 overflow-hidden border-x-[2.5px] border-[#293910] bg-gradient-to-r from-[#4D6B1D] via-[#84A92C] to-[#3B5315]"
        style={{
          width,
          height: bottomHeight,
        }}
      >
        <div className="absolute inset-y-0 left-2 w-2.5 bg-[#D9F99D]/45" />
        <div className="absolute inset-y-0 left-6 w-1 bg-[#BEF264]/25" />
        <div className="absolute inset-y-0 right-1 w-3 bg-[#1A2E05]/45" />

        {bottomNodes.map((nodeY) => (
          <div
            key={nodeY}
            className="absolute -left-1 -right-1 h-2.5 border-y border-[#293910] bg-gradient-to-b from-[#A3E635]/80 via-[#65A30D] to-[#365314]"
            style={{ top: nodeY }}
          />
        ))}
      </div>

      {/* Bottom Bamboo Rim Collar */}
      <div
        className="absolute overflow-hidden rounded-sm border-[2.5px] border-[#293910] bg-gradient-to-r from-[#3F6212] via-[#84CC16] to-[#2F4510] shadow-md"
        style={{
          left: -capOverhang,
          top: bottomTop,
          width: width + capOverhang * 2,
          height: capHeight,
        }}
      >
        <div className="absolute inset-y-0 left-2.5 w-3 bg-[#ECFCCB]/50" />
        <div className="absolute inset-y-0 right-0 w-3.5 bg-[#1A2E05]/50" />
        <div className="absolute inset-x-0 bottom-1 h-[2px] bg-[#1A2E05]/35" />
      </div>

      {/* Leaf tuft on bottom bamboo cap */}
      <svg
        width={width + 24}
        height="22"
        viewBox="0 0 90 22"
        fill="none"
        className="absolute -left-3"
        style={{ top: Math.max(0, bottomTop - 12) }}
        aria-hidden="true"
      >
        <path
          d="M15 16C5 13 3 5 13 3C19 8 20 12 15 16Z"
          fill="#22C55E"
          stroke="#14532D"
          strokeWidth="1.6"
        />
        <path
          d="M74 15C83 12 87 4 76 2C71 7 70 11 74 15Z"
          fill="#4ADE80"
          stroke="#14532D"
          strokeWidth="1.6"
        />
      </svg>

      {showHitbox && (
        <>
          <div
            className="absolute left-0 top-0 border border-rose-500 bg-rose-500/15"
            style={{ width, height: topHeight }}
          />
          <div
            className="absolute left-0 bottom-0 border border-rose-500 bg-rose-500/15"
            style={{ width, height: bottomHeight }}
          />
        </>
      )}
    </div>
  );
};
