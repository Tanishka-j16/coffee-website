/**
 * Single source of truth for SPARK design tokens.
 * Colors, fluid type scale, 12/4-col 8px grid, and motion curve/durations.
 */

export const COLORS = {
  black: '#000000',
  espresso: '#3A1F0E',
  /** Action-only accent color (buttons, primary interactive triggers, active action indicators). */
  caramel: '#C8832F',
  caramelHover: '#D9943E',
  latte: '#E9C79A',
  milk: '#F6EBDD',
} as const;

export const TYPOGRAPHY = {
  fontDisplay: "'Fraunces Variable', 'Fraunces', Georgia, serif",
  fontBody:
    "'Manrope Variable', 'Manrope', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  scale: {
    displayXl: 'clamp(2.75rem, 6.2vw, 6.25rem)',
    displayLg: 'clamp(2rem, 4.1vw, 4rem)',
    displayMd: 'clamp(1.5rem, 2.4vw, 2.375rem)',
    titleSm: 'clamp(1.125rem, 1.4vw, 1.375rem)',
    body: 'clamp(1rem, 0.96rem + 0.22vw, 1.125rem)', // 16px -> 18px
    caption: 'clamp(0.75rem, 0.72rem + 0.14vw, 0.875rem)',
  },
  lineHeight: {
    display: 1.02,
    heading: 1.12,
    body: 1.6,
  },
  maxMeasure: '64ch',
} as const;

export const SPACING = {
  unit: 8,
  grid: {
    desktopCols: 12,
    mobileCols: 4,
    gutterDesktop: '24px',
    gutterMobile: '16px',
    containerMax: '1360px',
    marginDesktop: '48px',
    marginMobile: '16px',
  },
} as const;

export const MOTION = {
  /** Single unified easing curve across the entire site. */
  ease: 'cubic-bezier(0.22, 1, 0.36, 1)',
  gsapEase: 'power3.out',
  durationsMs: {
    fast: 200,
    medium: 500,
    slow: 900,
  },
  durationsSec: {
    fast: 0.2,
    medium: 0.5,
    slow: 0.9,
  },
} as const;

export const BREAKPOINTS = {
  mobile: 360,
  tablet: 768,
  desktop: 1280,
  wide: 1920,
} as const;

export const THEME_TOKENS = {
  colors: COLORS,
  typography: TYPOGRAPHY,
  spacing: SPACING,
  motion: MOTION,
  breakpoints: BREAKPOINTS,
} as const;
