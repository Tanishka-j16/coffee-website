import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CupLoader } from './components/CupLoader';
import { Navbar } from './components/Navbar';
import { NotFoundPage } from './components/NotFoundPage';
import { ScrollSequence } from './components/ScrollSequence';
import { CustomCursor } from './components/motion/CustomCursor';
import { FilmGrain } from './components/motion/FilmGrain';
import type { SelectedDrinkOrder } from './components/sections/MenuSection';
import { BRAND_CONTENT } from './content/brand';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';
import { getActiveFrameTier, startFramePreload } from './utils/frameSequence';
import { soundEngine } from './utils/soundEngine';

const TheDrinkSection = lazy(() => import('./components/sections/TheDrinkSection'));
const MenuSection = lazy(() => import('./components/sections/MenuSection'));
const ProcessSection = lazy(() => import('./components/sections/ProcessSection'));
const VisitSection = lazy(() => import('./components/sections/VisitSection'));
const ContactSection = lazy(() => import('./components/sections/ContactSection'));
const Footer = lazy(() => import('./components/Footer'));

gsap.registerPlugin(ScrollTrigger);

function SectionFallback({ minHeightClass }: { minHeightClass: string }) {
  return <div aria-hidden="true" className={`w-full bg-black ${minHeightClass}`} />;
}

function isKnownHomeRoute(): boolean {
  if (typeof window === 'undefined') return true;
  const path = window.location.pathname;
  return path === '/' || path === '/index.html';
}

export function App() {
  const isHome = useMemo(() => isKnownHomeRoute(), []);
  const reducedMotion = usePrefersReducedMotion();
  const [loadProgress, setLoadProgress] = useState(0);
  const [initialReady, setInitialReady] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [selectedDrink, setSelectedDrink] = useState<SelectedDrinkOrder | null>(null);

  const tier = useMemo(() => getActiveFrameTier(), []);
  const [frames] = useState<(HTMLImageElement | null)[]>(() =>
    new Array<HTMLImageElement | null>(tier.count).fill(null),
  );
  const frameListenersRef = useRef(new Set<(index: number) => void>());

  const registerFrameListener = useCallback((listener: (index: number) => void) => {
    frameListenersRef.current.add(listener);
    return () => {
      frameListenersRef.current.delete(listener);
    };
  }, []);

  useEffect(() => {
    if (!isHome) return;
    const controller = startFramePreload(tier, frames, {
      onProgress: (ratio) => {
        setLoadProgress(ratio);
      },
      onInitialReady: () => {
        setInitialReady(true);
      },
      onFrameLoaded: (index) => {
        frameListenersRef.current.forEach((fn) => {
          fn(index);
        });
      },
    });
    return () => {
      controller.cancel();
    };
  }, [frames, isHome, tier]);

  useEffect(() => {
    if (!isHome || reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
    });

    const handleScroll = () => {
      ScrollTrigger.update();
    };
    lenis.on('scroll', handleScroll);

    const onTick = (timeSec: number) => {
      lenis.raf(timeSec * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.off('scroll', handleScroll);
      lenis.destroy();
    };
  }, [isHome, reducedMotion]);

  useEffect(() => {
    return () => {
      soundEngine.dispose();
    };
  }, []);

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEngine.toggle(next);
      return next;
    });
  };

  if (!isHome) {
    return (
      <div className="min-h-screen bg-black text-[#F6EBDD]">
        <a
          href="#main-content"
          className="sr-only fixed left-4 top-4 z-[60] rounded-full bg-[#C8832F] px-5 py-2.5 text-sm font-semibold text-black focus:not-sr-only"
        >
          {BRAND_CONTENT.skipLinkLabel}
        </a>
        <FilmGrain />
        <CustomCursor />
        <NotFoundPage />
      </div>
    );
  }

  return (
    <div id="top" className="min-h-screen bg-black text-[#F6EBDD]">
      <a
        href="#main-content"
        className="sr-only fixed left-4 top-4 z-[60] rounded-full bg-[#C8832F] px-5 py-2.5 text-sm font-semibold text-black focus:not-sr-only"
      >
        {BRAND_CONTENT.skipLinkLabel}
      </a>

      <CupLoader progress={loadProgress} isReady={initialReady} />
      <FilmGrain />
      <CustomCursor />

      <Navbar soundEnabled={soundEnabled} onToggleSound={handleToggleSound} />

      <main id="main-content">
        <ScrollSequence
          frames={frames}
          tier={tier}
          reducedMotion={reducedMotion}
          registerFrameListener={registerFrameListener}
        />

        <Suspense fallback={<SectionFallback minHeightClass="min-h-[760px]" />}>
          <TheDrinkSection />
        </Suspense>

        <Suspense fallback={<SectionFallback minHeightClass="min-h-[760px]" />}>
          <MenuSection onSelectDrink={setSelectedDrink} />
        </Suspense>

        <Suspense fallback={<SectionFallback minHeightClass="min-h-[760px]" />}>
          <ProcessSection />
        </Suspense>

        <Suspense fallback={<SectionFallback minHeightClass="min-h-[640px]" />}>
          <VisitSection selectedDrink={selectedDrink} />
        </Suspense>

        <Suspense fallback={<SectionFallback minHeightClass="min-h-[680px]" />}>
          <ContactSection selectedDrink={selectedDrink} />
        </Suspense>
      </main>

      <Suspense fallback={<SectionFallback minHeightClass="min-h-[340px]" />}>
        <Footer />
      </Suspense>
    </div>
  );
}

export default App;
