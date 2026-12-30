import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BRAND_CONTENT } from '../content/brand';
import { FRAME_MANIFEST } from '../content/frameManifest';
import {
  computeBeatOpacity,
  desktopToTierIndex,
  findNearestLoadedFrame,
  mapScrollProgressToDesktopFrame,
  type FrameTierConfig,
} from '../utils/frameSequence';
import { soundEngine } from '../utils/soundEngine';

gsap.registerPlugin(ScrollTrigger);

interface ScrollSequenceProps {
  frames: readonly (HTMLImageElement | null)[];
  tier: FrameTierConfig;
  reducedMotion: boolean;
  registerFrameListener: (listener: (index: number) => void) => () => void;
}

export function ScrollSequence({
  frames,
  tier,
  reducedMotion,
  registerFrameListener,
}: ScrollSequenceProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scrollCueRef = useRef<HTMLDivElement | null>(null);
  const beatRefs = useRef<(HTMLDivElement | null)[]>([]);

  const progressRef = useRef(0);
  const targetFrameRef = useRef(0);
  const lastDrawnFrameRef = useRef(-1);
  const lastDrawnSourceIdxRef = useRef(-1);
  const needsRedrawRef = useRef(true);
  const rafIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (reducedMotion) return;

    const section = sectionRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!section || !stage || !canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const drawFrame = () => {
      rafIdRef.current = null;
      const targetIdx = targetFrameRef.current;

      if (!needsRedrawRef.current && targetIdx === lastDrawnFrameRef.current) {
        return;
      }

      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelW = Math.round(rect.width * dpr);
      const pixelH = Math.round(rect.height * dpr);

      if (canvas.width !== pixelW || canvas.height !== pixelH) {
        canvas.width = pixelW;
        canvas.height = pixelH;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, rect.width, rect.height);

      const found = findNearestLoadedFrame(frames, targetIdx);
      if (found) {
        const { img, index: sourceIdx } = found;
        const isStackedLayout = rect.width < 1024;
        const topSafe = isStackedLayout ? 64 : 0;
        const bottomSafe = isStackedLayout ? Math.max(188, rect.height * 0.27) : 0;
        const availW = rect.width;
        const availH = Math.max(220, rect.height - topSafe - bottomSafe);

        const imgAspect = img.naturalWidth / img.naturalHeight;
        const boxAspect = availW / availH;

        let drawW: number;
        let drawH: number;
        if (boxAspect > imgAspect) {
          drawH = availH;
          drawW = drawH * imgAspect;
        } else {
          drawW = availW;
          drawH = drawW / imgAspect;
        }

        const drawX = (availW - drawW) / 2;
        const drawY = topSafe + (availH - drawH) / 2;

        ctx.drawImage(img, drawX, drawY, drawW, drawH);
        lastDrawnSourceIdxRef.current = sourceIdx;
      }

      lastDrawnFrameRef.current = targetIdx;
      needsRedrawRef.current = false;
    };

    const scheduleDraw = () => {
      if (rafIdRef.current !== null) return;
      rafIdRef.current = window.requestAnimationFrame(drawFrame);
    };

    const updateBeatOverlays = (progress: number) => {
      BRAND_CONTENT.sequence.beats.forEach((beat, idx) => {
        const el = beatRefs.current[idx];
        if (!el) return;
        const opacity = computeBeatOpacity(progress, beat.range);
        const shift = (1 - opacity) * 14;
        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
        el.style.visibility = opacity > 0.01 ? 'visible' : 'hidden';
      });

      if (scrollCueRef.current) {
        const cueOpacity = Math.max(0, 1 - progress / 0.06);
        scrollCueRef.current.style.opacity = cueOpacity.toFixed(3);
      }
    };

    const applyProgress = (progress: number) => {
      progressRef.current = progress;
      const desktopIdx = mapScrollProgressToDesktopFrame(progress);
      const tierIdx = desktopToTierIndex(desktopIdx, tier.count);
      if (tierIdx !== targetFrameRef.current) {
        targetFrameRef.current = tierIdx;
        scheduleDraw();
      }
      // Peak acoustic response during pour and shatter segments (0.20..0.78)
      const activity =
        progress > 0.16 && progress < 0.84 ? Math.sin(((progress - 0.16) / 0.68) * Math.PI) : 0;
      soundEngine.setPourActivity(activity);
      updateBeatOverlays(progress);
    };

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      pin: stage,
      pinSpacing: false,
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        applyProgress(self.progress);
      },
    });

    const resizeObserver = new ResizeObserver(() => {
      needsRedrawRef.current = true;
      scheduleDraw();
      ScrollTrigger.refresh();
    });
    resizeObserver.observe(stage);

    const onOrientationChange = () => {
      needsRedrawRef.current = true;
      scheduleDraw();
      ScrollTrigger.refresh();
    };
    window.addEventListener('orientationchange', onOrientationChange);

    const unregisterFrameListener = registerFrameListener((loadedIndex) => {
      const target = targetFrameRef.current;
      const drawnSource = lastDrawnSourceIdxRef.current;
      const currentDist =
        drawnSource < 0 ? Number.POSITIVE_INFINITY : Math.abs(drawnSource - target);
      if (Math.abs(loadedIndex - target) <= currentDist) {
        needsRedrawRef.current = true;
        scheduleDraw();
      }
    });

    // Initial render
    applyProgress(0);
    needsRedrawRef.current = true;
    scheduleDraw();

    return () => {
      unregisterFrameListener();
      window.removeEventListener('orientationchange', onOrientationChange);
      resizeObserver.disconnect();
      trigger.kill();
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, [frames, registerFrameListener, reducedMotion, tier.count]);

  if (reducedMotion) {
    return (
      <section
        id="sequence"
        aria-label="SPARK Iced Coffee Pour Sequence"
        className="bg-black pb-20 pt-28"
      >
        <div className="spark-container">
          <div className="mb-12 max-w-2xl">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#E9C79A]">
              {BRAND_CONTENT.brandName}
            </p>
            <h1
              className="font-display font-normal text-[#F6EBDD]"
              style={{
                fontSize: 'var(--type-display-lg)',
                lineHeight: 1.08,
              }}
            >
              {BRAND_CONTENT.sequence.reducedMotionTitle}
            </h1>
            <p className="mt-4 text-[#E9C79A]/90">{BRAND_CONTENT.sequence.reducedMotionSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
            {BRAND_CONTENT.sequence.beats.map((beat) => {
              const tierIndex = desktopToTierIndex(beat.stillFrameIndex, tier.count);
              const stillUrl =
                tier.urls[tierIndex] ??
                FRAME_MANIFEST.desktop.urls[beat.stillFrameIndex] ??
                FRAME_MANIFEST.desktop.urls[0];
              return (
                <article
                  key={beat.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#E9C79A]/15 bg-[#080503]"
                >
                  <div className="aspect-[9/16] w-full overflow-hidden bg-black">
                    <img
                      src={stillUrl}
                      alt={`${beat.eyebrow}: ${beat.heading.replace('\n', ' ')}`}
                      className="h-full w-full object-contain"
                      loading="eager"
                    />
                  </div>
                  <div className="flex flex-1 flex-col gap-2 p-6">
                    <span className="text-xs font-semibold tracking-[0.2em] text-[#E9C79A]">
                      {beat.indexLabel} · {beat.eyebrow}
                    </span>
                    <h2 className="font-display text-2xl leading-tight text-[#F6EBDD]">
                      {beat.heading}
                    </h2>
                    <p className="text-sm text-[#E9C79A]/85">{beat.body}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="sequence"
      ref={sectionRef}
      aria-label="SPARK iced coffee pour scroll story"
      className="relative w-full bg-black"
      style={{ height: `${String(BRAND_CONTENT.sequence.scrollHeightVh)}vh` }}
    >
      <div ref={stageRef} className="relative h-svh w-full overflow-hidden bg-black">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 block h-full w-full"
        />

        {/* Editorial text moments positioned clear of the central 9:16 product frame at all desktop widths */}
        <div className="pointer-events-none relative z-10 h-full w-full">
          <div className="relative h-full w-full">
            {BRAND_CONTENT.sequence.beats.map((beat, idx) => {
              const isRight = beat.alignment === 'right';
              const HeadingTag = idx === 0 ? 'h1' : 'h2';
              return (
                <div
                  key={beat.id}
                  ref={(el) => {
                    beatRefs.current[idx] = el;
                  }}
                  style={{
                    opacity: idx === 0 ? 0.92 : 0,
                    visibility: idx === 0 ? 'visible' : 'hidden',
                  }}
                  className={`absolute inset-x-0 bottom-5 top-auto flex flex-col justify-end px-4 will-change-[opacity,transform] lg:top-0 lg:bottom-0 lg:w-[min(360px,calc(50vw-28.125svh-48px))] lg:justify-center lg:px-0 lg:pt-12 ${
                    isRight
                      ? 'lg:left-auto lg:right-[clamp(24px,4vw,64px)]'
                      : 'lg:left-[clamp(24px,4vw,64px)] lg:right-auto'
                  }`}
                >
                  <div className="mx-auto max-w-md rounded-2xl border border-[#E9C79A]/15 bg-black/80 px-5 py-4 backdrop-blur-sm lg:mx-0 lg:max-w-none lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
                    <div className="mb-2 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E9C79A]">
                      <span>{beat.indexLabel}</span>
                      <span aria-hidden="true" className="h-px w-5 bg-[#E9C79A]/40" />
                      <span>{beat.eyebrow}</span>
                    </div>
                    <HeadingTag
                      className="whitespace-pre-line font-display font-normal text-[#F6EBDD]"
                      style={{
                        fontSize:
                          idx === 0 || idx === 3
                            ? 'clamp(1.75rem, 3.2vw, 3.35rem)'
                            : 'clamp(1.5rem, 2.6vw, 2.75rem)',
                        lineHeight: 1.06,
                      }}
                    >
                      {beat.heading}
                    </HeadingTag>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#E9C79A]/90 lg:mt-4 lg:text-base">
                      {beat.body}
                    </p>
                  </div>
                </div>
              );
            })}

            {/* Initial scroll prompt */}
            <div
              ref={scrollCueRef}
              className="pointer-events-none absolute bottom-5 right-4 hidden items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E9C79A]/75 lg:right-[clamp(24px,4vw,64px)] lg:bottom-8 lg:flex"
            >
              <span>{BRAND_CONTENT.sequence.scrollCue}</span>
              <span aria-hidden="true" className="inline-block h-4 w-px bg-[#E9C79A]/60" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
