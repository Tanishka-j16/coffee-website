import { useEffect, useState } from 'react';
import { BRAND_CONTENT } from '../content/brand';

interface CupLoaderProps {
  /** Normalized preload progress in 0..1 */
  progress: number;
  /** True once initial preload batch is decoded and ready */
  isReady: boolean;
}

export function CupLoader({ progress, isReady }: CupLoaderProps) {
  const [mounted, setMounted] = useState(true);
  const clamped = Math.max(0, Math.min(1, progress));
  const percent = Math.round(clamped * 100);

  // Fill travels from cup bottom (y = 142) to top meniscus (y = 32)
  const fillTopY = 142 - clamped * 110;

  useEffect(() => {
    if (!isReady) return;
    const timer = window.setTimeout(() => {
      setMounted(false);
    }, 220);
    return () => {
      window.clearTimeout(timer);
    };
  }, [isReady]);

  if (!mounted) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`${BRAND_CONTENT.brandName} loading ${String(percent)} percent`}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-black px-6 motion-fast transition-opacity ${
        isReady ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center gap-6">
        <div className="relative flex items-center justify-center">
          <svg
            width="112"
            height="152"
            viewBox="0 0 120 160"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="overflow-visible"
          >
            <defs>
              <clipPath id="spark-cup-clip">
                <path d="M22 26 L98 26 L86 144 C85.5 147.5 82.5 150 79 150 L41 150 C37.5 150 34.5 147.5 34 144 Z" />
              </clipPath>
              <linearGradient
                id="spark-espresso-grad"
                x1="60"
                y1="26"
                x2="60"
                y2="150"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#E9C79A" stopOpacity="0.92" />
                <stop offset="18%" stopColor="#3A1F0E" stopOpacity="0.98" />
                <stop offset="100%" stopColor="#1B0D05" stopOpacity="1" />
              </linearGradient>
            </defs>

            {/* Inner liquid fill rising with real preload progress */}
            <g clipPath="url(#spark-cup-clip)">
              <rect
                x="18"
                y={fillTopY}
                width="84"
                height={Math.max(0, 154 - fillTopY)}
                fill="url(#spark-espresso-grad)"
                className="motion-fast transition-[y,height]"
              />
              {/* Subtle crema meniscus line */}
              <line
                x1="18"
                y1={fillTopY}
                x2="102"
                y2={fillTopY}
                stroke="#E9C79A"
                strokeOpacity={clamped > 0.04 ? 0.85 : 0}
                strokeWidth="2"
              />
              {/* Suspended ice silhouettes inside the cup */}
              <g opacity={clamped > 0.25 ? 0.26 : 0} className="motion-medium transition-opacity">
                <rect
                  x="36"
                  y={Math.max(36, fillTopY + 8)}
                  width="18"
                  height="18"
                  rx="3"
                  transform={`rotate(-10 45 ${String(Math.max(45, fillTopY + 17))})`}
                  stroke="#F6EBDD"
                  strokeWidth="1.2"
                  fill="#F6EBDD"
                  fillOpacity="0.08"
                />
                <rect
                  x="63"
                  y={Math.max(42, fillTopY + 12)}
                  width="19"
                  height="19"
                  rx="3"
                  transform={`rotate(12 72 ${String(Math.max(51, fillTopY + 21))})`}
                  stroke="#F6EBDD"
                  strokeWidth="1.2"
                  fill="#F6EBDD"
                  fillOpacity="0.08"
                />
              </g>
            </g>

            {/* Cup rim & tapered body outline */}
            <path
              d="M16 20 L104 20 C105.5 20 106.5 21 106.5 22.5 C106.5 24 105.5 25 104 25 L16 25 C14.5 25 13.5 24 13.5 22.5 C13.5 21 14.5 20 16 20 Z"
              stroke="#E9C79A"
              strokeOpacity="0.7"
              strokeWidth="1.4"
            />
            <path
              d="M22 26 L34 144 C34.5 147.5 37.5 150 41 150 L79 150 C82.5 150 85.5 147.5 86 144 L98 26"
              stroke="#E9C79A"
              strokeOpacity="0.65"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="flex flex-col items-center gap-2 text-center">
          <span
            className="font-display tracking-[0.18em] text-[#F6EBDD]"
            style={{ fontSize: 'var(--type-title-sm)' }}
          >
            {BRAND_CONTENT.brandName}
          </span>
          <div className="flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-[#E9C79A]">
            <span>{isReady ? BRAND_CONTENT.loader.readyLabel : BRAND_CONTENT.loader.label}</span>
            <span aria-hidden="true" className="text-[#E9C79A]/40">
              ·
            </span>
            <span className="tabular-nums text-[#F6EBDD]">{percent}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
