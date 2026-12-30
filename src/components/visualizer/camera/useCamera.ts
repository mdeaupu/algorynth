import { useCallback, useEffect, useRef, useState } from "react";
import {
  centerContent,
  easeStandard,
  fitToContent,
  zoomAtPoint,
  type CameraState,
  type Insets,
  type Point,
  type Size,
} from "./cameraMath";

const ANIMATION_DURATION_MS = 220;

export interface UseCameraOptions {
  readonly viewport: Size;
  readonly content: Size;
  readonly padding?: number;
  readonly safeArea?: Partial<Insets>;
  /** Saat berubah, kamera otomatis fit ke konten (ganti struktur / muat preset). */
  readonly autoFitKey?: string | number;
}

export interface CameraApi {
  readonly camera: CameraState;
  readonly transform: string;
  /** Fit dengan animasi; `animate: false` untuk lompat instan. */
  readonly fit: (animate?: boolean) => void;
  /** Pusatkan konten pada skala sekarang. */
  readonly center: (animate?: boolean) => void;
  /** Zoom berjangkar (default: tengah viewport), beranimasi. */
  readonly zoomBy: (factor: number, anchor?: Point) => void;
  /** Zoom instan 1:1 untuk wheel/pinch. */
  readonly zoomAt: (screenX: number, screenY: number, factor: number) => void;
  /** Pan instan 1:1 untuk drag/wheel. */
  readonly panBy: (dx: number, dy: number) => void;
  readonly setCamera: (camera: CameraState) => void;
  readonly getCamera: () => CameraState;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function isReady(viewport: Size, content: Size): boolean {
  return (
    viewport.width > 0 &&
    viewport.height > 0 &&
    content.width > 0 &&
    content.height > 0
  );
}

function formatTransform(camera: CameraState): string {
  const round = (value: number) => Math.round(value * 1000) / 1000;
  return `translate3d(${round(camera.x)}px, ${round(camera.y)}px, 0) scale(${round(camera.k)})`;
}

export function useCamera({
  viewport,
  content,
  padding,
  safeArea,
  autoFitKey,
}: UseCameraOptions): CameraApi {
  const [camera, setCameraState] = useState<CameraState>({ x: 0, y: 0, k: 1 });
  const cameraRef = useRef(camera);
  const frameRef = useRef<number | null>(null);
  const sizesRef = useRef<{ viewport: Size; content: Size }>({
    viewport,
    content,
  });
  const optionsRef = useRef<{ padding?: number; safeArea?: Partial<Insets> }>({
    padding,
    safeArea,
  });

  useEffect(() => {
    sizesRef.current = { viewport, content };
  }, [viewport, content]);

  useEffect(() => {
    optionsRef.current = { padding, safeArea };
  }, [padding, safeArea]);

  const cancelAnimation = useCallback(() => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
  }, []);

  const commit = useCallback((next: CameraState) => {
    cameraRef.current = next;
    setCameraState(next);
  }, []);

  const setCamera = useCallback(
    (next: CameraState) => {
      cancelAnimation();
      commit(next);
    },
    [cancelAnimation, commit],
  );

  const animateTo = useCallback(
    (target: CameraState, animate: boolean) => {
      cancelAnimation();
      const start = cameraRef.current;
      if (
        !animate ||
        prefersReducedMotion() ||
        typeof requestAnimationFrame !== "function"
      ) {
        commit(target);
        return;
      }

      const startTime = performance.now();
      const step = (now: number) => {
        const progress = Math.min(
          1,
          Math.max(0, (now - startTime) / ANIMATION_DURATION_MS),
        );
        const eased = easeStandard(progress);
        const k = start.k * Math.pow(target.k / start.k, eased);
        const next: CameraState = {
          x: start.x + (target.x - start.x) * eased,
          y: start.y + (target.y - start.y) * eased,
          k,
        };
        cameraRef.current = next;
        setCameraState(next);
        if (progress < 1) {
          frameRef.current = requestAnimationFrame(step);
        } else {
          frameRef.current = null;
          commit(target);
        }
      };
      frameRef.current = requestAnimationFrame(step);
    },
    [cancelAnimation, commit],
  );

  const fit = useCallback(
    (animate = true) => {
      const sizes = sizesRef.current;
      if (!isReady(sizes.viewport, sizes.content)) {
        return;
      }
      const { padding: fitPadding, safeArea: fitSafeArea } = optionsRef.current;
      animateTo(
        fitToContent(sizes.content, sizes.viewport, fitPadding, fitSafeArea),
        animate,
      );
    },
    [animateTo],
  );

  const center = useCallback(
    (animate = true) => {
      const sizes = sizesRef.current;
      if (!isReady(sizes.viewport, sizes.content)) {
        return;
      }
      animateTo(
        centerContent(
          cameraRef.current,
          sizes.content,
          sizes.viewport,
          optionsRef.current.safeArea,
        ),
        animate,
      );
    },
    [animateTo],
  );

  const zoomBy = useCallback(
    (factor: number, anchor?: Point) => {
      const { viewport: currentViewport } = sizesRef.current;
      const target = zoomAtPoint(
        cameraRef.current,
        anchor?.x ?? currentViewport.width / 2,
        anchor?.y ?? currentViewport.height / 2,
        factor,
      );
      animateTo(target, true);
    },
    [animateTo],
  );

  const zoomAt = useCallback(
    (screenX: number, screenY: number, factor: number) => {
      const next = zoomAtPoint(cameraRef.current, screenX, screenY, factor);
      if (next !== cameraRef.current) {
        setCamera(next);
      }
    },
    [setCamera],
  );

  const panBy = useCallback(
    (dx: number, dy: number) => {
      const current = cameraRef.current;
      setCamera({ ...current, x: current.x + dx, y: current.y + dy });
    },
    [setCamera],
  );

  const getCamera = useCallback(() => cameraRef.current, []);

  // Fit otomatis (instan saat pertama, beranimasi saat key berganti).
  const pendingFitRef = useRef(true);
  const hasFittedRef = useRef(false);

  useEffect(() => {
    pendingFitRef.current = true;
  }, [autoFitKey]);

  useEffect(() => {
    if (!pendingFitRef.current) {
      return;
    }
    if (!isReady(viewport, content)) {
      return;
    }
    // Tunda satu frame agar pengukuran layout/ResizeObserver sudah final.
    const frame = requestAnimationFrame(() => {
      const sizes = sizesRef.current;
      if (!isReady(sizes.viewport, sizes.content)) {
        return;
      }
      pendingFitRef.current = false;
      const animate = hasFittedRef.current;
      hasFittedRef.current = true;
      fit(animate);
    });
    return () => cancelAnimationFrame(frame);
  }, [autoFitKey, viewport, content, fit]);

  useEffect(() => cancelAnimation, [cancelAnimation]);

  return {
    camera,
    transform: formatTransform(camera),
    fit,
    center,
    zoomBy,
    zoomAt,
    panBy,
    setCamera,
    getCamera,
  };
}
