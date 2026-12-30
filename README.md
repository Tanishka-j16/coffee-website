# SPARK — Flash-Chilled Iced Coffee

Award-level iced coffee landing experience built with **Vite**, **React**, **TypeScript (strict)**, **Tailwind CSS**, **GSAP ScrollTrigger**, **Lenis**, and an **HTML5 Canvas** frame sequence.

> Note: **SPARK** is a temporary working brand name. Menu prices, street address, bar hours, coordinates, and contact email are explicitly tagged `[PLACEHOLDER]` in `src/content/brand.ts` and `index.html`.

---

## Stack

- **Framework & Tooling**: Vite 8, React 19, TypeScript (`strict: true`), Tailwind CSS v4
- **Motion & Scroll**: GSAP ScrollTrigger + Lenis smooth scroll
- **Typography**: Self-hosted `@fontsource-variable/fraunces` & `@fontsource-variable/manrope`
- **Image Pipeline**: `sharp` WebP frame exporter (`scripts/build-frames.mjs`)
- **Quality**: ESLint (`strictTypeChecked`), Prettier

---

## Local Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Prepare the image sequence (if rebuilding frames from raw JPGs)**

   Place source frames in `./frames/` (or extract from `./frames.zip`), then generate desktop & mobile WebP tiers and the favicon/OG asset bundle:

   ```bash
   npm run frames:build
   npm run assets:build
   ```

3. **Run development server**

   ```bash
   npm run dev
   ```

4. **Type-check, lint, format & production build**

   ```bash
   npm run format:check
   npm run lint
   npm run build
   npm run preview
   ```

---

## Project Architecture

```text
src/
├── theme/
│   ├── tokens.ts           # Single source of truth for colors, fluid clamp() type, 8px grid & motion
│   └── applyTheme.ts       # Mirrors tokens.ts to :root CSS custom properties
├── content/
│   ├── brand.ts            # All copy, scroll segments, 4 sequence beats, and [PLACEHOLDER] markers
│   └── frameManifest.ts    # Auto-generated desktop/mobile WebP URL manifest & payload sizes
├── utils/
│   ├── frameSequence.ts    # Non-linear scroll-to-frame mapper, 20-frame preloader & nearest fallback
│   └── soundEngine.ts      # Mute-by-default procedural Web Audio soundscape (no external files)
├── hooks/
│   └── usePrefersReducedMotion.ts
├── components/
│   ├── CupLoader.tsx       # Cup SVG fill driven by real preload progress
│   ├── Navbar.tsx          # Auto-hiding header (hides on scroll down, returns on scroll up)
│   ├── ScrollSequence.tsx  # 500vh pinned HTML5 canvas + 4 non-overlapping text beats + reduced-motion fallback
│   ├── Footer.tsx          # Monumental Fraunces wordmark
│   ├── NotFoundPage.tsx    # Custom 404 page
│   ├── motion/             # RevealHeadline, MagneticButton/Link, CustomCursor, FilmGrain
│   └── sections/           # Lazy-loaded: TheDrinkSection, MenuSection, ProcessSection, VisitSection, ContactSection
scripts/
├── build-frames.mjs        # Generates 720x1280 desktop (168) & 405x720 mobile (84) WebP frames
└── generate-brand-assets.mjs # Generates favicons, PWA icons, and 1200x630 Open Graph card
```

---

## Customization

- **Brand Name, Copy & Placeholders**: Edit `src/content/brand.ts` and update meta/JSON-LD URLs in `index.html`, `public/robots.txt`, and `public/sitemap.xml`.
- **Colors, Fonts & Motion Curve**: Edit `src/theme/tokens.ts`. Caramel (`#C8832F`) is reserved exclusively for actions.

---

## Deploying to Vercel

This repository includes `vercel.json` configured with:

- SPA rewrites (`/(.*) -> /index.html`) so unknown paths serve the custom `404` experience.
- Long-lived immutable caching (`max-age=31536000, immutable`) on `/frames/*` and `/assets/*`.

Deploy with the Vercel CLI or Git integration:

```bash
npx vercel
# Production deploy:
npx vercel --prod
```

Vercel build settings (auto-detected):

- **Framework Preset**: Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
