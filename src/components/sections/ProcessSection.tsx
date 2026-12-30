import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BRAND_CONTENT } from '../../content/brand';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { RevealHeadline } from '../motion/RevealHeadline';

gsap.registerPlugin(ScrollTrigger);

export function ProcessSection() {
  const reducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!section || !viewport || !track) return;

    // Defer refresh slightly after lazy chunk mount so ScrollTrigger measures full height
    const refreshId = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 60);

    if (reducedMotion) {
      return () => {
        window.clearTimeout(refreshId);
      };
    }

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const getScrollDistance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);

      if (getScrollDistance() <= 0) return undefined;

      const tween = gsap.to(track, {
        x: () => -getScrollDistance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${String(getScrollDistance())}`,
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${self.progress.toFixed(4)})`;
            }
          },
        },
      });

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
        gsap.set(track, { clearProps: 'transform' });
      };
    });

    return () => {
      window.clearTimeout(refreshId);
      mm.revert();
    };
  }, [reducedMotion]);

  return (
    <section
      id="process"
      ref={sectionRef}
      aria-labelledby="process-heading"
      className="relative border-t border-[#E9C79A]/15 bg-[#050302] py-24 lg:flex lg:min-h-screen lg:flex-col lg:justify-center lg:overflow-hidden lg:pt-24 lg:pb-16"
    >
      <div className="spark-container mb-12 lg:mb-14">
        <div className="spark-grid items-end">
          <div className="col-span-4 md:col-span-7">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#E9C79A]">
              {BRAND_CONTENT.process.eyebrow}
            </p>
            <RevealHeadline
              id="process-heading"
              text={BRAND_CONTENT.process.heading}
              className="font-display font-normal text-[#F6EBDD]"
              style={{ fontSize: 'var(--type-display-lg)', lineHeight: 1.06 }}
            />
          </div>
          <div className="col-span-4 hidden justify-end lg:col-span-5 lg:flex">
            <span className="text-xs uppercase tracking-[0.2em] text-[#E9C79A]/75">
              Four-stage cold bar method
            </span>
          </div>
        </div>
      </div>

      {/* Horizontal Track on >= 1024px (unless reduced motion), clean responsive grid below */}
      <div ref={viewportRef} className="spark-container overflow-visible">
        <div
          ref={trackRef}
          className={`grid grid-cols-1 gap-6 md:grid-cols-2 ${
            reducedMotion ? 'lg:grid-cols-4' : 'lg:flex lg:w-max lg:flex-nowrap lg:gap-8 lg:pr-12'
          }`}
        >
          {BRAND_CONTENT.process.steps.map((item) => (
            <article
              key={item.step}
              className={`flex flex-col justify-between gap-8 rounded-2xl border border-[#E9C79A]/15 bg-black p-8 ${
                reducedMotion ? '' : 'lg:w-[440px] lg:shrink-0 xl:w-[480px]'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <span
                  className="font-display font-light text-[#E9C79A]"
                  style={{ fontSize: 'var(--type-display-lg)', lineHeight: 0.95 }}
                >
                  {item.step}
                </span>
                <span className="rounded-full border border-[#E9C79A]/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E9C79A]/80">
                  Stage {item.step}
                </span>
              </div>

              <div className="flex flex-col gap-3">
                <h3 className="font-display text-2xl font-normal text-[#F6EBDD] md:text-3xl">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#E9C79A]/85 md:text-base">
                  {item.detail}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Desktop horizontal scrub progress line */}
        {!reducedMotion && (
          <div
            aria-hidden="true"
            className="mt-10 hidden h-px w-full overflow-hidden bg-[#E9C79A]/15 lg:block"
          >
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-[#E9C79A]"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>
        )}
      </div>
    </section>
  );
}

export default ProcessSection;
