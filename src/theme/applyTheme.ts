import { COLORS, MOTION, SPACING, TYPOGRAPHY } from './tokens';

/**
 * Mirrors all tokens from src/theme/tokens.ts into CSS custom properties on :root
 * so TS and CSS share a single authoritative token source.
 */
export function applyThemeCssVariables(): void {
  const root = document.documentElement.style;

  root.setProperty('--color-black', COLORS.black);
  root.setProperty('--color-espresso', COLORS.espresso);
  root.setProperty('--color-caramel', COLORS.caramel);
  root.setProperty('--color-caramel-hover', COLORS.caramelHover);
  root.setProperty('--color-latte', COLORS.latte);
  root.setProperty('--color-milk', COLORS.milk);

  root.setProperty('--font-display', TYPOGRAPHY.fontDisplay);
  root.setProperty('--font-body', TYPOGRAPHY.fontBody);

  root.setProperty('--type-display-xl', TYPOGRAPHY.scale.displayXl);
  root.setProperty('--type-display-lg', TYPOGRAPHY.scale.displayLg);
  root.setProperty('--type-display-md', TYPOGRAPHY.scale.displayMd);
  root.setProperty('--type-title-sm', TYPOGRAPHY.scale.titleSm);
  root.setProperty('--type-body', TYPOGRAPHY.scale.body);
  root.setProperty('--type-caption', TYPOGRAPHY.scale.caption);
  root.setProperty('--measure-max', TYPOGRAPHY.maxMeasure);

  root.setProperty('--space-unit', `${String(SPACING.unit)}px`);
  root.setProperty('--grid-container-max', SPACING.grid.containerMax);

  root.setProperty('--motion-ease', MOTION.ease);
  root.setProperty('--motion-fast', `${String(MOTION.durationsMs.fast)}ms`);
  root.setProperty('--motion-medium', `${String(MOTION.durationsMs.medium)}ms`);
  root.setProperty('--motion-slow', `${String(MOTION.durationsMs.slow)}ms`);
}
