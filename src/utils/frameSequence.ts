import { BRAND_CONTENT } from '../content/brand';
import { FRAME_MANIFEST } from '../content/frameManifest';

export type FrameTier = 'desktop' | 'mobile';

export interface FrameTierConfig {
  readonly tier: FrameTier;
  readonly width: number;
  readonly height: number;
  readonly count: number;
  readonly totalBytes: number;
  readonly preloadCount: number;
  readonly urls: readonly string[];
}

export function getActiveFrameTier(): FrameTierConfig {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const spec = isMobile ? FRAME_MANIFEST.mobile : FRAME_MANIFEST.desktop;
  return {
    tier: isMobile ? 'mobile' : 'desktop',
    width: spec.width,
    height: spec.height,
    count: spec.count,
    totalBytes: spec.totalBytes,
    preloadCount: spec.preloadCount,
    urls: spec.urls,
  };
}

/**
 * Maps normalized scroll progress (0..1) through the piecewise config array
 * to a 0-based desktop frame index (0..167), giving extra scroll budget to impact.
 */
export function mapScrollProgressToDesktopFrame(progress: number): number {
  const clamped = Math.max(0, Math.min(1, progress));
  const segments = BRAND_CONTENT.sequence.segments;

  for (const seg of segments) {
    if (clamped <= seg.scrollEnd || seg === segments[segments.length - 1]) {
      const span = Math.max(0.0001, seg.scrollEnd - seg.scrollStart);
      const localT = Math.max(0, Math.min(1, (clamped - seg.scrollStart) / span));
      const frame = seg.frameStart + localT * (seg.frameEnd - seg.frameStart);
      return Math.round(frame);
    }
  }
  return 0;
}

/**
 * Converts a 0..167 desktop frame index to the active tier's index range.
 */
export function desktopToTierIndex(desktopIndex: number, tierCount: number): number {
  if (tierCount <= 1) return 0;
  const maxDesktop = BRAND_CONTENT.sequence.totalDesktopFrames - 1;
  const ratio = Math.max(0, Math.min(1, desktopIndex / maxDesktop));
  return Math.round(ratio * (tierCount - 1));
}

/**
 * Returns the exact loaded frame if ready, otherwise spirals outward to find
 * the nearest loaded frame so the canvas never displays a blank frame.
 */
export function findNearestLoadedFrame(
  frames: readonly (HTMLImageElement | null)[],
  targetIndex: number,
): { img: HTMLImageElement; index: number } | null {
  const len = frames.length;
  if (len === 0) return null;

  const clamped = Math.max(0, Math.min(len - 1, targetIndex));
  const direct = frames[clamped];
  if (direct && direct.complete && direct.naturalWidth > 0) {
    return { img: direct, index: clamped };
  }

  for (let offset = 1; offset < len; offset += 1) {
    const prevIdx = clamped - offset;
    if (prevIdx >= 0) {
      const prev = frames[prevIdx];
      if (prev && prev.complete && prev.naturalWidth > 0) {
        return { img: prev, index: prevIdx };
      }
    }
    const nextIdx = clamped + offset;
    if (nextIdx < len) {
      const next = frames[nextIdx];
      if (next && next.complete && next.naturalWidth > 0) {
        return { img: next, index: nextIdx };
      }
    }
  }
  return null;
}

export function computeBeatOpacity(
  progress: number,
  range: readonly [number, number, number, number],
): number {
  const [enter, peakStart, peakEnd, exit] = range;
  if (progress <= enter || progress >= exit) {
    // Keep final beat anchored near 100% scroll end if exit === 1
    if (exit >= 1 && progress >= peakEnd) return 1;
    // Keep arrival beat visible at scroll 0 if enter <= 0.02
    if (enter <= 0.02 && progress <= peakStart) {
      return progress <= enter ? 0.92 : 0.92 + 0.08 * ((progress - enter) / (peakStart - enter));
    }
    return 0;
  }
  if (progress >= peakStart && progress <= peakEnd) {
    return 1;
  }
  if (progress < peakStart) {
    const t = (progress - enter) / Math.max(0.0001, peakStart - enter);
    return t * t * (3 - 2 * t);
  }
  const t = 1 - (progress - peakEnd) / Math.max(0.0001, exit - peakEnd);
  return t * t * (3 - 2 * t);
}

function loadImage(url: string, highPriority = false): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    if (highPriority) {
      img.fetchPriority = 'high';
    }
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img
          .decode()
          .then(() => {
            resolve(img);
          })
          .catch(() => {
            resolve(img);
          });
      } else {
        resolve(img);
      }
    };
    img.onerror = () => {
      resolve(null);
    };
    img.src = url;
  });
}

export interface FramePreloadController {
  cancel: () => void;
}

export function startFramePreload(
  tier: FrameTierConfig,
  frames: (HTMLImageElement | null)[],
  callbacks: {
    onProgress: (ratio: number) => void;
    onInitialReady: () => void;
    onFrameLoaded: (index: number) => void;
  },
): FramePreloadController {
  const abortController = new AbortController();
  const isAborted = (): boolean => abortController.signal.aborted;
  const initialLimit = Math.min(tier.preloadCount, tier.count);
  let initialCompleted = 0;

  const loadSlot = async (index: number, highPriority = false) => {
    if (isAborted()) return;
    if (frames[index]?.complete) {
      callbacks.onFrameLoaded(index);
      return;
    }
    const url = tier.urls[index];
    if (!url) return;
    const img = await loadImage(url, highPriority);
    if (isAborted()) return;
    if (img) {
      frames[index] = img;
      callbacks.onFrameLoaded(index);
    }
  };

  const run = async () => {
    // Stage 1: preload the first 20 frames immediately
    const initialTasks: Promise<void>[] = [];
    for (let i = 0; i < initialLimit; i += 1) {
      initialTasks.push(
        loadSlot(i, i < 6).then(() => {
          if (isAborted()) return;
          initialCompleted += 1;
          callbacks.onProgress(initialCompleted / initialLimit);
        }),
      );
    }
    await Promise.all(initialTasks);
    if (isAborted()) return;
    callbacks.onProgress(1);
    callbacks.onInitialReady();

    // Yield briefly after loader clears so initial paint and main thread settle before streaming the rest
    await new Promise<void>((resolve) => {
      window.setTimeout(resolve, 450);
    });

    // Stage 2a: load coarse stride keyframes across the timeline so fast scrubs never stall
    const remainingOrder: number[] = [];
    const seen = new Set<number>();
    for (let i = 0; i < initialLimit; i += 1) seen.add(i);

    for (let i = initialLimit; i < tier.count; i += 8) {
      if (!seen.has(i)) {
        seen.add(i);
        remainingOrder.push(i);
      }
    }
    if (!seen.has(tier.count - 1)) {
      seen.add(tier.count - 1);
      remainingOrder.push(tier.count - 1);
    }

    // Stage 2b: fill all remaining intermediate frames sequentially by index
    for (let i = initialLimit; i < tier.count; i += 1) {
      if (!seen.has(i)) {
        seen.add(i);
        remainingOrder.push(i);
      }
    }

    const batchSize = 6;
    for (let start = 0; start < remainingOrder.length; start += batchSize) {
      if (isAborted()) return;
      const slice = remainingOrder.slice(start, start + batchSize);
      await Promise.all(slice.map((idx) => loadSlot(idx)));
      await new Promise<void>((resolve) => {
        window.setTimeout(resolve, 12);
      });
    }
  };

  void run();

  return {
    cancel: () => {
      abortController.abort();
    },
  };
}
