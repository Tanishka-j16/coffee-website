import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

interface RevealHeadlineProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3';
  id?: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Masked line-by-line headline reveal synchronized to the unified 900ms motion curve.
 * Automatically renders statically when prefers-reduced-motion is active.
 */
export function RevealHeadline({
  text,
  as: Tag = 'h2',
  id,
  className = '',
  style,
}: RevealHeadlineProps) {
  const reducedMotion = usePrefersReducedMotion();
  const ref = useRef<HTMLHeadingElement | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (reducedMotion) return;
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setRevealed(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.15 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, [reducedMotion]);

  const visible = reducedMotion || revealed;
  const lines = text.split('\n');

  return (
    <Tag id={id} ref={ref} className={className} style={style}>
      {lines.map((line, idx) => (
        <span key={`${line}-${String(idx)}`} className="block overflow-hidden">
          <span
            className="block motion-slow transition-[transform,opacity]"
            style={{
              transitionDelay: visible && !reducedMotion ? `${String(idx * 90)}ms` : '0ms',
              transform: visible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 105%, 0)',
              opacity: visible ? 1 : 0,
            }}
          >
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
}
