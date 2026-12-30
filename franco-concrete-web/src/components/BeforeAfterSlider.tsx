import { MoveHorizontal } from 'lucide-react';
import { useRef, useState } from 'react';

interface BeforeAfterSliderProps {
  beforeSrc: string;
  beforeAlt: string;
  afterSrc: string;
  afterAlt: string;
  beforeLabel?: string;
  afterLabel?: string;
}

export function BeforeAfterSlider({
  beforeSrc,
  beforeAlt,
  afterSrc,
  afterAlt,
  beforeLabel = 'Before: Sub-Base & Rebar',
  afterLabel = 'After: Finished Surface',
}: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(4, Math.min(96, pct)));
  };

  return (
    <div className="w-full">
      <div
        ref={containerRef}
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          updateFromClientX(e.clientX);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#0F3175] select-none touch-none cursor-ew-resize border border-[#CBD2DE]"
      >
        {/* After image (base layer) */}
        <img
          src={afterSrc}
          alt={afterAlt}
          referrerPolicy="no-referrer"
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* Before image (clipped left layer) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <img
            src={beforeSrc}
            alt={beforeAlt}
            referrerPolicy="no-referrer"
            draggable={false}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Contrast scrim tags at bottom corners */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0B2559]/85 to-transparent" />
        <span className="pointer-events-none absolute bottom-3 left-4 text-xs font-semibold tracking-wide uppercase text-white">
          {beforeLabel}
        </span>
        <span className="pointer-events-none absolute bottom-3 right-4 text-xs font-semibold tracking-wide uppercase text-white">
          {afterLabel}
        </span>

        {/* Divider line & handle */}
        <div
          className="pointer-events-none absolute inset-y-0 w-[2px] bg-[#1D4ED8]"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center bg-[#1D4ED8] text-white shadow-lg border-2 border-white">
            <MoveHorizontal className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Accessible range control */}
      <div className="mt-3 flex items-center justify-between gap-4">
        <label htmlFor="before-after-range" className="text-xs font-medium text-[#475569]">
          Drag image or adjust slider to compare preparation and finish
        </label>
        <input
          id="before-after-range"
          type="range"
          min={4}
          max={96}
          value={Math.round(position)}
          onChange={(e) => setPosition(Number(e.target.value))}
          className="w-36 sm:w-44 accent-[#1D4ED8] cursor-pointer"
        />
      </div>
    </div>
  );
}
