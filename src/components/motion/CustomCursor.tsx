import { useEffect, useRef, useSyncExternalStore } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

function subscribeDesktopPointer(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => undefined;
  }
  const media = window.matchMedia('(hover: hover) and (pointer: fine)');
  media.addEventListener('change', onStoreChange);
  window.addEventListener('resize', onStoreChange);
  return () => {
    media.removeEventListener('change', onStoreChange);
    window.removeEventListener('resize', onStoreChange);
  };
}

function getDesktopPointerSnapshot(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(hover: hover) and (pointer: fine)').matches && window.innerWidth >= 1024
  );
}

/**
 * Subtle desktop-only custom pointer ring. Disabled on touch devices and when
 * prefers-reduced-motion is active.
 */
export function CustomCursor() {
  const reducedMotion = usePrefersReducedMotion();
  const hasDesktopPointer = useSyncExternalStore(
    subscribeDesktopPointer,
    getDesktopPointerSnapshot,
    () => false,
  );
  const enabled = hasDesktopPointer && !reducedMotion;
  const ringRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const ring = ringRef.current;
    if (!ring) return;

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let isHoveringAction = false;
    let isVisible = false;
    let rafId: number | null = null;

    const tick = () => {
      currentX += (targetX - currentX) * 0.22;
      currentY += (targetY - currentY) * 0.22;

      const scale = isHoveringAction ? 1.55 : 1;
      ring.style.transform = `translate3d(${(currentX - 16).toFixed(1)}px, ${(currentY - 16).toFixed(1)}px, 0) scale(${String(scale)})`;
      ring.style.opacity = isVisible ? '1' : '0';
      ring.style.borderColor = isHoveringAction
        ? 'var(--color-caramel)'
        : 'rgba(233, 199, 154, 0.55)';

      if (Math.abs(targetX - currentX) > 0.25 || Math.abs(targetY - currentY) > 0.25) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const schedule = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      targetX = e.clientX;
      targetY = e.clientY;
      isVisible = true;
      const targetEl = e.target as HTMLElement | null;
      isHoveringAction = Boolean(
        targetEl?.closest('a, button, input, textarea, [data-cursor="action"]'),
      );
      schedule();
    };

    const onLeave = () => {
      isVisible = false;
      schedule();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[55] h-8 w-8 rounded-full border transition-[border-color,opacity] duration-200 will-change-transform"
      style={{
        opacity: 0,
        borderColor: 'rgba(233, 199, 154, 0.55)',
      }}
    />
  );
}
