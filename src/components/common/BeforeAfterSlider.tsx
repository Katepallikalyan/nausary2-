import React, { useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { BotanicalPicture } from './BotanicalPicture';

interface BeforeAfterSliderProps {
  beforeBase: string;
  beforeAlt: string;
  afterBase: string;
  afterAlt: string;
  beforeLabel?: string;
  afterLabel?: string;
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  beforeBase,
  beforeAlt,
  afterBase,
  afterAlt,
  beforeLabel = 'Before · Raw Concrete',
  afterLabel = 'After · Aranya Design',
}) => {
  const [position, setPosition] = useState(52);
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(4, Math.min(96, Math.round(pct * 10) / 10)));
  };

  return (
    <div className="space-y-3">
      <div
        ref={trackRef}
        onPointerDown={(e) => {
          draggingRef.current = true;
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          updateFromClientX(e.clientX);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        className="relative aspect-[16/10] w-full cursor-ew-resize select-none overflow-hidden rounded-2xl border border-gold-champagne/30 bg-forest-deep shadow-2xl touch-none"
      >
        {/* Full After image underneath */}
        <div className="absolute inset-0">
          <BotanicalPicture
            key={afterBase}
            basePath={afterBase}
            alt={afterAlt}
            width={1440}
            height={900}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Clipped Before image on top */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <BotanicalPicture
            key={beforeBase}
            basePath={beforeBase}
            alt={beforeAlt}
            width={1440}
            height={900}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Labels */}
        <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-forest-deep/85 px-3.5 py-1 text-xs font-medium text-ivory backdrop-blur-md">
          {beforeLabel}
        </span>
        <span className="pointer-events-none absolute right-4 top-4 rounded-full bg-gold-champagne/95 px-3.5 py-1 text-xs font-semibold text-forest-deep shadow">
          {afterLabel}
        </span>

        {/* Divider line & circular brass handle */}
        <div
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-gold-bright shadow-[0_0_12px_rgba(216,183,121,0.9)]"
          style={{ left: `${position}%` }}
        >
          <div className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-ivory bg-forest-deep text-gold-bright shadow-xl">
            <MoveHorizontal className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* Keyboard / screen-reader & precision accessible range slider */}
      <div className="flex items-center gap-3 px-1">
        <label htmlFor="before-after-range" className="text-xs font-medium text-ink-muted shrink-0">
          Reveal Transformation
        </label>
        <input
          id="before-after-range"
          type="range"
          min={4}
          max={96}
          value={Math.round(position)}
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-label="Before and after landscape transformation comparison slider"
          className="h-2 w-full cursor-pointer accent-gold-champagne"
        />
        <span className="tabular-nums text-xs font-semibold text-ink-dark w-10 text-right">
          {Math.round(position)}%
        </span>
      </div>
    </div>
  );
};
