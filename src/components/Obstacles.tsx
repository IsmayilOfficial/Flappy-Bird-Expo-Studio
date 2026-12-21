import React from 'react';

interface ObstaclesProps {
  x: number;
  width: number;
  gapTop: number;
  gap: number;
  playableHeight: number;
  variant?: number;
  showHitbox?: boolean;
}

const NODE_INTERVAL = 78;

export const Obstacles: React.FC<ObstaclesProps> = ({
  x,
  width,
  gapTop,
  gap,
  playableHeight,
  variant = 0,
  showHitbox = false,
}) => {
  const topHeight = Math.max(28, gapTop);
  const bottomTop = gapTop + gap;
  const bottomHeight = Math.max(28, playableHeight - bottomTop);
  const capOverhang = 6;
  const capHeight = 26;
  const hasBlossom = variant % 3 === 0;
  const blossomColor = variant % 2 === 0 ? '#FB7185' : '#FACC15';

  const topNodes: number[] = [];
  for (let pos = topHeight - 70; pos > 18; pos -= NODE_INTERVAL) {
    topNodes.push(pos);
  }

  const bottomNodes: number[] = [];
  for (let pos = 70; pos < bottomHeight - 16; pos += NODE_INTERVAL) {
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
        className="absolute top-0 left-0 overflow-hidden border-x-[2.5px] border-[#1F3309] bg-gradient-to-r from-[#3E5C15] via-[#84B32E] to-[#2B420D]"
        style={{
          width,
          height: topHeight,
          boxShadow:
            'inset 3px 0 0 rgba(236, 252, 203, 0.28), inset -5px 0 8px rgba(15, 32, 4, 0.45)',
        }}
      >
        {/* Cylindrical specular bamboo fiber sheen */}
        <div className="absolute inset-y-0 left-2 w-2.5 bg-gradient-to-r from-[#ECFCCB]/60 to-[#D9F99D]/20" />
        <div className="absolute inset-y-0 left-6 w-1 bg-[#BEF264]/30" />
        <div className="absolute inset-y-0 right-1.5 w-3.5 bg-[#142603]/45" />

        {/* Subtle organic vertical cane striations */}
        <div className="absolute inset-y-0 left-[46%] w-[1px] bg-[#365314]/30" />
        <div className="absolute inset-y-0 left-[68%] w-[1px] bg-[#1A2E05]/25" />

        {/* Horizontal sculpted bamboo segment knuckles */}
        {topNodes.map((nodeY) => (
          <div
            key={nodeY}
            className="absolute -left-1 -right-1 h-3 rounded-full border-y border-[#1F3309] bg-gradient-to-b from-[#BEF264]/90 via-[#65A30D] to-[#2F4A0E] shadow-[0_2px_3px_rgba(12,26,4,0.4)]"
            style={{ top: nodeY }}
          >
            <div className="mx-2 mt-[1px] h-[1.5px] rounded-full bg-[#ECFCCB]/55" />
          </div>
        ))}

        {/* Deep shadow cast right under the top cap */}
        <div
          className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#112004]/60 to-transparent"
          style={{ bottom: capHeight - 2 }}
        />
      </div>

      {/* Top Bamboo Rim Collar */}
      <div
        className="absolute overflow-hidden rounded-[5px] border-[2.5px] border-[#1F3309] bg-gradient-to-r from-[#365314] via-[#84CC16] to-[#273B0B] shadow-[0_6px_12px_rgba(6,28,12,0.45)]"
        style={{
          left: -capOverhang,
          top: topHeight - capHeight,
          width: width + capOverhang * 2,
          height: capHeight,
        }}
      >
        <div className="absolute inset-y-0 left-3 w-3 bg-gradient-to-r from-[#F7FEE7]/65 to-[#ECFCCB]/25" />
        <div className="absolute inset-y-0 left-7 w-1 bg-[#D9F99D]/35" />
        <div className="absolute inset-y-0 right-0 w-4 bg-[#142603]/50" />
        <div className="absolute inset-x-0 top-[2px] h-[2px] bg-[#ECFCCB]/55" />
        <div className="absolute inset-x-0 bottom-0 h-[3px] bg-[#142603]/45" />
      </div>

      {/* Hanging vine & sprouting leaves off top bamboo collar */}
      <svg
        width={width + 32}
        height="32"
        viewBox="0 0 98 32"
        fill="none"
        className="absolute -left-4 drop-shadow-[0_2px_2px_rgba(6,24,10,0.35)]"
        style={{ top: Math.max(0, topHeight - 10) }}
        aria-hidden="true"
      >
        <path
          d="M16 4C30 12 58 11 82 4"
          stroke="#14532D"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M13 6C3 9 -1 20 12 22C19 16 20 10 13 6Z"
          fill="#22C55E"
          stroke="#14532D"
          strokeWidth="1.6"
        />
        <path d="M12 9L8 18" stroke="#86EFAC" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
        <path
          d="M84 7C94 10 97 21 85 24C79 18 78 12 84 7Z"
          fill="#16A34A"
          stroke="#14532D"
          strokeWidth="1.6"
        />
        <path d="M84 10L87 19" stroke="#86EFAC" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
        {hasBlossom && (
          <g transform="translate(47 10)">
            <circle cx="0" cy="0" r="4.2" fill={blossomColor} stroke="#14532D" strokeWidth="1.2" />
            <circle cx="0" cy="0" r="1.5" fill="#FEF9C3" />
          </g>
        )}
      </svg>

      {/* Bottom Bamboo Trunk */}
      <div
        className="absolute bottom-0 left-0 overflow-hidden border-x-[2.5px] border-[#1F3309] bg-gradient-to-r from-[#3E5C15] via-[#84B32E] to-[#2B420D]"
        style={{
          width,
          height: bottomHeight,
          boxShadow:
            'inset 3px 0 0 rgba(236, 252, 203, 0.28), inset -5px 0 8px rgba(15, 32, 4, 0.45)',
        }}
      >
        <div className="absolute inset-y-0 left-2 w-2.5 bg-gradient-to-r from-[#ECFCCB]/60 to-[#D9F99D]/20" />
        <div className="absolute inset-y-0 left-6 w-1 bg-[#BEF264]/30" />
        <div className="absolute inset-y-0 right-1.5 w-3.5 bg-[#142603]/45" />
        <div className="absolute inset-y-0 left-[46%] w-[1px] bg-[#365314]/30" />
        <div className="absolute inset-y-0 left-[68%] w-[1px] bg-[#1A2E05]/25" />

        {/* Cast shadow under the bottom bamboo collar */}
        <div
          className="absolute inset-x-0 h-5 bg-gradient-to-b from-[#112004]/65 to-transparent"
          style={{ top: capHeight - 1 }}
        />

        {bottomNodes.map((nodeY) => (
          <div
            key={nodeY}
            className="absolute -left-1 -right-1 h-3 rounded-full border-y border-[#1F3309] bg-gradient-to-b from-[#BEF264]/90 via-[#65A30D] to-[#2F4A0E] shadow-[0_2px_3px_rgba(12,26,4,0.4)]"
            style={{ top: nodeY }}
          >
            <div className="mx-2 mt-[1px] h-[1.5px] rounded-full bg-[#ECFCCB]/55" />
          </div>
        ))}
      </div>

      {/* Bottom Bamboo Rim Collar */}
      <div
        className="absolute overflow-hidden rounded-[5px] border-[2.5px] border-[#1F3309] bg-gradient-to-r from-[#365314] via-[#84CC16] to-[#273B0B] shadow-[0_6px_12px_rgba(6,28,12,0.4)]"
        style={{
          left: -capOverhang,
          top: bottomTop,
          width: width + capOverhang * 2,
          height: capHeight,
        }}
      >
        <div className="absolute inset-y-0 left-3 w-3 bg-gradient-to-r from-[#F7FEE7]/65 to-[#ECFCCB]/25" />
        <div className="absolute inset-y-0 left-7 w-1 bg-[#D9F99D]/35" />
        <div className="absolute inset-y-0 right-0 w-4 bg-[#142603]/50" />
        <div className="absolute inset-x-0 top-[2px] h-[2px] bg-[#ECFCCB]/60" />
        <div className="absolute inset-x-0 bottom-0 h-[3px] bg-[#142603]/40" />
      </div>

      {/* Leaf tuft on bottom bamboo cap */}
      <svg
        width={width + 30}
        height="26"
        viewBox="0 0 96 26"
        fill="none"
        className="absolute -left-3.5 drop-shadow-[0_2px_2px_rgba(6,24,10,0.3)]"
        style={{ top: Math.max(0, bottomTop - 14) }}
        aria-hidden="true"
      >
        <path
          d="M16 19C5 15 3 6 14 4C21 9 22 14 16 19Z"
          fill="#22C55E"
          stroke="#14532D"
          strokeWidth="1.6"
        />
        <path d="M15 16L11 8" stroke="#86EFAC" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
        <path
          d="M79 18C89 14 93 5 81 3C75 8 74 13 79 18Z"
          fill="#4ADE80"
          stroke="#14532D"
          strokeWidth="1.6"
        />
        <path d="M80 15L83 7" stroke="#DCFCE7" strokeWidth="1" strokeLinecap="round" opacity="0.75" />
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
