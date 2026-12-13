import React, { useState, useRef } from 'react';

interface MaskSplitSliderProps {
  rawUrl: string;
  vesselMaskUrl: string;
  avOverlayUrl: string;
  className?: string;
}

export const MaskSplitSlider: React.FC<MaskSplitSliderProps> = ({
  rawUrl,
  vesselMaskUrl,
  avOverlayUrl,
  className = '',
}) => {
  const [sliderPos, setSliderPos] = useState(50);
  const [leftImage, setLeftImage] = useState<string>(rawUrl);
  const [rightImage, setRightImage] = useState<string>(avOverlayUrl);

  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (
    e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>
  ) => {
    if (!containerRef.current) return;
    if (e.type === 'mousemove' && (e as React.MouseEvent).buttons !== 1) return;

    const rect = containerRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const pos = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    setSliderPos(pos);
  };

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      {/* Layer Selectors */}
      <div className="flex flex-wrap items-center gap-2 justify-between text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <label className="font-mono text-[11px] uppercase tracking-wider text-[var(--ui-text-muted)]">
            Left
          </label>
          <select
            aria-label="Left fundus optical layer"
            className="bg-[var(--ui-surface)] border border-[var(--ui-hairline)] text-[var(--ui-text)] text-xs rounded-control px-2.5 py-1.5 focus:outline-none focus:border-[var(--ui-hairline-strong)]"
            value={leftImage}
            onChange={(e) => setLeftImage(e.target.value)}
          >
            <option value={rawUrl}>Raw Color Fundus</option>
            <option value={vesselMaskUrl}>Vessel Segmentation Mask</option>
            <option value={avOverlayUrl}>Artery / Vein Classification</option>
          </select>
        </div>

        <span className="font-mono text-[11px] text-[var(--ui-text-muted)]">
          Split <strong className="tabular-mono text-[var(--ui-text)]">{Math.round(sliderPos)}%</strong>
        </span>

        <div className="flex items-center gap-2 min-w-0">
          <label className="font-mono text-[11px] uppercase tracking-wider text-[var(--ui-text-muted)]">
            Right
          </label>
          <select
            aria-label="Right fundus optical layer"
            className="bg-[var(--ui-surface)] border border-[var(--ui-hairline)] text-[var(--ui-text)] text-xs rounded-control px-2.5 py-1.5 focus:outline-none focus:border-[var(--ui-hairline-strong)]"
            value={rightImage}
            onChange={(e) => setRightImage(e.target.value)}
          >
            <option value={rawUrl}>Raw Color Fundus</option>
            <option value={vesselMaskUrl}>Vessel Segmentation Mask</option>
            <option value={avOverlayUrl}>Artery / Vein Classification</option>
          </select>
        </div>
      </div>

      {/* Calibrated Optical Viewer */}
      <div
        ref={containerRef}
        className="relative w-full aspect-square md:aspect-[16/10] bg-[var(--ui-sunken)] overflow-hidden rounded-card border border-[var(--ui-hairline)] cursor-col-resize select-none touch-none max-h-[460px]"
        onMouseMove={handleMouseMove}
        onTouchMove={handleMouseMove}
      >
        {/* Right Image (Base Layer) */}
        <img
          src={rightImage}
          alt="Right optical comparison layer"
          className="absolute inset-0 w-full h-full object-contain pointer-events-none"
        />

        {/* Left Image (Clipped via CSS polygon) */}
        <img
          src={leftImage}
          alt="Left optical comparison layer"
          className="absolute inset-0 w-full h-full object-contain pointer-events-none"
          style={{ clipPath: `polygon(0 0, ${sliderPos}% 0, ${sliderPos}% 100%, 0 100%)` }}
        />

        {/* Vermilion Reticle Divider */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-[var(--ui-vermilion)] pointer-events-none transform -translate-x-1/2"
          style={{ left: `${sliderPos}%` }}
        >
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-6 h-6 bg-[var(--ui-surface)] border-[1.5px] border-[var(--ui-vermilion)] text-[var(--ui-vermilion)] rounded-pill shadow-sm flex items-center justify-center font-mono text-[10px]">
            ↔
          </div>
        </div>
      </div>

      <p className="text-[11px] text-center text-[var(--ui-text-muted)]">
        Click and drag divider across the optical frame to compare segmented vasculature against raw fundus imagery.
      </p>
    </div>
  );
};
