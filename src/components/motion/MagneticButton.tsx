import {
  useRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

interface MagneticBaseProps {
  children: ReactNode;
  strength?: number;
  className?: string;
}

function useMagneticHandlers(strength: number) {
  const reducedMotion = usePrefersReducedMotion();
  const ref = useRef<HTMLElement | null>(null);

  const onMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reducedMotion || typeof window === 'undefined') return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * strength;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * strength;
    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const onMouseLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = 'translate3d(0, 0, 0)';
  };

  return { ref, onMouseMove, onMouseLeave };
}

type MagneticButtonProps = MagneticBaseProps & ButtonHTMLAttributes<HTMLButtonElement>;

export function MagneticButton({
  children,
  strength = 10,
  className = '',
  disabled,
  ...rest
}: MagneticButtonProps) {
  const { ref, onMouseMove, onMouseLeave } = useMagneticHandlers(strength);

  return (
    <button
      ref={(node) => {
        ref.current = node;
      }}
      disabled={disabled}
      onMouseMove={disabled ? undefined : onMouseMove}
      onMouseLeave={onMouseLeave}
      data-cursor="action"
      className={`motion-fast transition-[transform,background-color,color,opacity] ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

type MagneticLinkProps = MagneticBaseProps & AnchorHTMLAttributes<HTMLAnchorElement>;

export function MagneticLink({
  children,
  strength = 10,
  className = '',
  ...rest
}: MagneticLinkProps) {
  const { ref, onMouseMove, onMouseLeave } = useMagneticHandlers(strength);

  return (
    <a
      ref={(node) => {
        ref.current = node;
      }}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      data-cursor="action"
      className={`motion-fast transition-[transform,background-color,color,opacity] ${className}`}
      {...rest}
    >
      {children}
    </a>
  );
}
