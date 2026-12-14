import React from 'react';

interface ObstaclesProps {
  x: number;
  width: number;
  gapTop: number;
  gap: number;
  playableHeight: number;
  showHitbox?: boolean;
}

export const Obstacles: React.FC<ObstaclesProps> = ({
  x,
  width,
  gapTop,
  gap,
  playableHeight,
  showHitbox = false,
}) => {
  const topHeight = Math.max(24, gapTop);
  const bottomTop = gapTop + gap;
  const bottomHeight = Math.max(24, playableHeight - bottomTop);
  const capOverhang = 4;
  const capHeight = 24;

  return (
    <div
      className="pointer-events-none absolute top-0 left-0 will-change-transform"
      style={{
        width,
        height: playableHeight,
        transform: `translate3d(${x}px, 0, 0)`,
      }}
    >
      {/* Top Pipe Shaft */}
      <div
        className="absolute top-0 left-0 overflow-hidden border-x-2 border-[#14532D] bg-[#22C55E]"
        style={{
          width,
          height: topHeight,
        }}
      >
        <div className="absolute inset-y-0 left-1.5 w-2 bg-[#86EFAC]/70" />
        <div className="absolute inset-y-0 right-0 w-3 bg-[#15803D]/60" />
      </div>

      {/* Top Pipe Rim Cap */}
      <div
        className="absolute overflow-hidden rounded-sm border-2 border-[#14532D] bg-[#22C55E]"
        style={{
          left: -capOverhang,
          top: topHeight - capHeight,
          width: width + capOverhang * 2,
          height: capHeight,
        }}
      >
        <div className="absolute inset-y-0 left-2 w-2.5 bg-[#86EFAC]/75" />
        <div className="absolute inset-y-0 right-0 w-3.5 bg-[#15803D]/65" />
      </div>

      {/* Bottom Pipe Shaft */}
      <div
        className="absolute bottom-0 left-0 overflow-hidden border-x-2 border-[#14532D] bg-[#22C55E]"
        style={{
          width,
          height: bottomHeight,
        }}
      >
        <div className="absolute inset-y-0 left-1.5 w-2 bg-[#86EFAC]/70" />
        <div className="absolute inset-y-0 right-0 w-3 bg-[#15803D]/60" />
      </div>

      {/* Bottom Pipe Rim Cap */}
      <div
        className="absolute overflow-hidden rounded-sm border-2 border-[#14532D] bg-[#22C55E]"
        style={{
          left: -capOverhang,
          top: bottomTop,
          width: width + capOverhang * 2,
          height: capHeight,
        }}
      >
        <div className="absolute inset-y-0 left-2 w-2.5 bg-[#86EFAC]/75" />
        <div className="absolute inset-y-0 right-0 w-3.5 bg-[#15803D]/65" />
      </div>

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
