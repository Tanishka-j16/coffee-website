/**
 * Single source of truth for all SPARK brand copy, sequence beats, and placeholders.
 * Placeholders are explicitly tagged with [PLACEHOLDER] for straightforward replacement.
 */

export interface ScrollSegment {
  readonly id: string;
  readonly scrollStart: number;
  readonly scrollEnd: number;
  readonly frameStart: number; // 0-indexed (0..167)
  readonly frameEnd: number; // 0-indexed (0..167)
}

export interface SequenceBeat {
  readonly id: 'arrival' | 'pour' | 'impact' | 'final-cup';
  readonly indexLabel: string;
  readonly eyebrow: string;
  readonly heading: string;
  readonly body: string;
  /** Scroll range [enter, peakStart, peakEnd, exit] within 0..1 */
  readonly range: readonly [number, number, number, number];
  /** Representative frame index (0-based, desktop 168-frame scale) for reduced-motion fallback */
  readonly stillFrameIndex: number;
  readonly alignment: 'left' | 'right';
}

export const BRAND_CONTENT = {
  brandName: 'SPARK',
  /** Working temporary brand name indicator */
  isWorkingBrandName: true,
  tagline: 'Flash-chilled single-origin espresso over clear hand-cut ice.',
  skipLinkLabel: 'Skip to main content',
  loader: {
    label: 'Chilling batch',
    readyLabel: 'Ready',
  },
  nav: {
    links: [
      { label: 'The Drink', href: '#the-drink' },
      { label: 'Menu', href: '#menu' },
      { label: 'Process', href: '#process' },
      { label: 'Visit', href: '#visit' },
    ],
    ctaLabel: 'Order',
    ctaHref: '#visit',
    soundLabelOn: 'Sound On',
    soundLabelOff: 'Muted',
  },
  sequence: {
    totalDesktopFrames: 168,
    scrollHeightVh: 500,
    /**
     * Non-linear piecewise scroll-to-frame map.
     * Gives extra scroll budget (46% of total scroll) to impact, shatter, and reassembly.
     */
    segments: [
      { id: 'arrival', scrollStart: 0.0, scrollEnd: 0.16, frameStart: 0, frameEnd: 23 },
      { id: 'pour', scrollStart: 0.16, scrollEnd: 0.38, frameStart: 24, frameEnd: 59 },
      { id: 'impact-shatter', scrollStart: 0.38, scrollEnd: 0.64, frameStart: 60, frameEnd: 87 },
      { id: 'reassembly', scrollStart: 0.64, scrollEnd: 0.84, frameStart: 88, frameEnd: 124 },
      { id: 'final-cup', scrollStart: 0.84, scrollEnd: 1.0, frameStart: 125, frameEnd: 167 },
    ] satisfies readonly ScrollSegment[],
    beats: [
      {
        id: 'arrival',
        indexLabel: '01 / 04',
        eyebrow: 'FIRST CONTACT',
        heading: 'Zero dilution.\nPure chill.',
        body: 'Dense crystal ice drops straight into cold-textured milk and double-ristretto crema.',
        range: [0.01, 0.05, 0.14, 0.18],
        stillFrameIndex: 0,
        alignment: 'left',
      },
      {
        id: 'pour',
        indexLabel: '02 / 04',
        eyebrow: 'THE POUR',
        heading: 'Velvet crema meets cold stone.',
        body: 'Pulled tight and poured over cubed ice so caramel oils ribbon through chilled milk before settling.',
        range: [0.2, 0.24, 0.34, 0.38],
        stillFrameIndex: 35,
        alignment: 'right',
      },
      {
        id: 'impact',
        indexLabel: '03 / 04',
        eyebrow: 'THE IMPACT',
        heading: 'Shattered stillness in mid-air.',
        body: 'High-energy kinetic chill breaks the surface tension and locks bright roast aromatics at peak suspension.',
        range: [0.42, 0.48, 0.72, 0.79],
        stillFrameIndex: 67,
        alignment: 'left',
      },
      {
        id: 'final-cup',
        indexLabel: '04 / 04',
        eyebrow: 'THE CUP',
        heading: 'SPARK.\nHeld at peak pour.',
        body: 'Crisp bitterness, toasted brown sugar, and cold micro-foam balanced in one clear glass.',
        range: [0.83, 0.88, 0.96, 1.0],
        stillFrameIndex: 155,
        alignment: 'right',
      },
    ] satisfies readonly SequenceBeat[],
    scrollCue: 'Scroll to pour',
    reducedMotionTitle: 'Four Moments of the Pour',
    reducedMotionSubtitle:
      'Reduced motion is active. Explore the four key frames of the SPARK iced coffee sequence below.',
  },
  drink: {
    eyebrow: 'ANATOMY OF THE CUP',
    heading: 'Three cold layers.\nNothing extra.',
    layers: [
      {
        id: 'espresso',
        name: 'Double Espresso',
        spec: '38g double ristretto · Washed Arabica [PLACEHOLDER ORIGIN]',
        description:
          'Extracted short at 93°C into a chilled steel carafe to preserve dark cocoa weight without astringency.',
      },
      {
        id: 'milk',
        name: 'Silky Cold Milk',
        spec: '160ml whole milk or barista oat · 3°C',
        description:
          'Textured cold for natural sweetness and clean caramel marbling as the espresso cascades through the ice.',
      },
      {
        id: 'ice',
        name: 'Clear Crystal Ice',
        spec: 'Slow-frozen tempered cubes · -6°C',
        description:
          'Dense, low-air cubes engineered to chill the cup immediately while keeping dilution minimal.',
      },
    ],
  },
  menu: {
    eyebrow: 'COLD BAR MENU',
    heading: 'Four pours.\nThree sizes.',
    note: 'Prices shown in [PLACEHOLDER CURRENCY] — replace with local menu pricing.',
    sizes: [
      { id: 's', label: 'S', volume: '240ml', delta: 0 },
      { id: 'm', label: 'M', volume: '350ml', delta: 1 },
      { id: 'l', label: 'L', volume: '450ml', delta: 2 },
    ],
    items: [
      {
        id: 'spark-latte',
        name: 'SPARK Signature Latte',
        notes: 'Toasted hazelnut, cacao nib, sweet cream finish',
        basePrice: 5.5,
      },
      {
        id: 'spark-black',
        name: 'Flash Black Over Ice',
        notes: 'Bergamot zest, dark cherry, clean honeyed acidity',
        basePrice: 4.5,
      },
      {
        id: 'salted-caramel',
        name: 'Burnt Caramel Draft',
        notes: 'House caramel reduction, sea salt flake, oat milk',
        basePrice: 6.25,
      },
      {
        id: 'espresso-tonic',
        name: 'Cold Tonic Pull',
        notes: 'Dry quinine fizz, bright citrus peel, double shot',
        basePrice: 5.75,
      },
    ],
  },
  process: {
    eyebrow: 'THE METHOD',
    heading: 'Built for cold extraction.',
    steps: [
      {
        step: '01',
        title: 'Light-Medium Roast',
        detail:
          'Roasted specifically for cold service so bright aromatics stay clear when chilled over ice.',
      },
      {
        step: '02',
        title: 'Chilled Carafe Pull',
        detail:
          'Each double shot passes straight over a frozen steel sphere to trap volatile crema aromas.',
      },
      {
        step: '03',
        title: 'Tempered Crystal Cubes',
        detail:
          'Tempered ice enters just above freezing to eliminate cracking shock and preserve clarity.',
      },
      {
        step: '04',
        title: 'Layered Pour',
        detail:
          'Milk first, espresso cascade last—creating the signature ribbon visible through the glass.',
      },
    ],
  },
  visit: {
    eyebrow: 'FLAGSHIP BAR',
    heading: 'Find SPARK in person.',
    address: '[PLACEHOLDER STREET ADDRESS, NEIGHBORHOOD, CITY]',
    hours: [
      { days: 'Mon – Fri', time: '[07:30 – 19:00 PLACEHOLDER]' },
      { days: 'Sat – Sun', time: '[08:30 – 20:00 PLACEHOLDER]' },
    ],
    ctaLabel: 'Order Pickup',
    mapNote: '[INTERACTIVE MAP PLACEHOLDER — EMBED GOOGLE MAPS OR MAPBOX TOKEN]',
  },
  contact: {
    eyebrow: 'WHOLESALE & EVENTS',
    heading: 'Write to the bar.',
    subtitle:
      'Questions about beans, events, or pickup orders—our roastery team replies within one business day.',
    emailPlaceholder: '[hello@sparkcoffee.example PLACEHOLDER]',
    submitLabel: 'Send Message',
    loadingLabel: 'Sending…',
    successMessage: 'Message received. The SPARK bar team will get back to you shortly.',
    errorMessage: 'Simulated delivery error — please try submitting again.',
  },
  footer: {
    wordmark: 'SPARK',
    copyright: '© 2026 SPARK Coffee [PLACEHOLDER LEGAL ENTITY]. Working brand preview.',
  },
  notFound: {
    code: '404',
    title: 'Cup is empty here.',
    body: 'The page you looked for is not on our bar menu.',
    ctaLabel: 'Back to SPARK',
  },
} as const;
