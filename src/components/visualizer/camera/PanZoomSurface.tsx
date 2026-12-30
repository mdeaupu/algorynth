import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import {
  CAMERA_MAX_SCALE,
  CAMERA_MIN_SCALE,
  DOT_GRID_SIZE,
  FIT_PADDING,
  type Insets,
} from "./cameraMath";
import { useCamera, type CameraApi } from "./useCamera";

export interface PanZoomSurfaceProps {
  /** Saat berubah, kamera otomatis fit ke konten baru. */
  readonly autoFitKey?: string | number;
  readonly padding?: number;
  readonly safeArea?: Partial<Insets>;
  readonly ariaLabel?: string;
  readonly children: ReactNode;
}

interface Point2 {
  readonly x: number;
  readonly y: number;
}

const ZOOM_BUTTON_FACTOR = 1.25;
const WHEEL_ZOOM_SENSITIVITY = 0.002;
const WHEEL_LINE_HEIGHT = 16;
const DRAG_CLICK_THRESHOLD = 6;

function isEditableTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement ||
    (target instanceof HTMLElement && target.isContentEditable)
  );
}

export function PanZoomSurface({
  autoFitKey,
  padding = FIT_PADDING,
  safeArea,
  ariaLabel = "Kanvas visualisasi interaktif",
  children,
}: PanZoomSurfaceProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const [content, setContent] = useState({ width: 0, height: 0 });
  const [dragging, setDragging] = useState(false);

  const camera = useCamera({
    viewport,
    content,
    padding,
    safeArea,
    autoFitKey,
  });

  const cameraRef = useRef<CameraApi>(camera);
  useEffect(() => {
    cameraRef.current = camera;
  });

  const measure = useCallback(() => {
    const viewportEl = viewportRef.current;
    const worldEl = worldRef.current;
    if (!viewportEl || !worldEl) {
      return;
    }
    setViewport((previous) =>
      previous.width === viewportEl.clientWidth &&
      previous.height === viewportEl.clientHeight
        ? previous
        : { width: viewportEl.clientWidth, height: viewportEl.clientHeight },
    );
    setContent((previous) =>
      previous.width === worldEl.offsetWidth &&
      previous.height === worldEl.offsetHeight
        ? previous
        : { width: worldEl.offsetWidth, height: worldEl.offsetHeight },
    );
  }, []);

  // Ukur ulang tiap commit agar ukuran konten baru (preset/struktur) langsung
  // terbaca sebelum auto-fit berikutnya.
  useLayoutEffect(() => {
    measure();
  });

  // ResizeObserver tidak selalu ada (jsdom) → fallback ke resize window.
  useEffect(() => {
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(measure);
      if (viewportRef.current) {
        observer.observe(viewportRef.current);
      }
      if (worldRef.current) {
        observer.observe(worldRef.current);
      }
      return () => observer.disconnect();
    }
    if (typeof window !== "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }
    return undefined;
  }, [measure]);

  // Wheel non-passive: Ctrl/⌘ + wheel = zoom jangkar kursor, wheel biasa = pan.
  useEffect(() => {
    const viewportEl = viewportRef.current;
    if (!viewportEl) {
      return;
    }

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      if (event.ctrlKey || event.metaKey) {
        const rect = viewportEl.getBoundingClientRect();
        const unit = event.deltaMode === 1 ? WHEEL_LINE_HEIGHT : 1;
        cameraRef.current.zoomAt(
          event.clientX - rect.left,
          event.clientY - rect.top,
          Math.exp(-event.deltaY * unit * WHEEL_ZOOM_SENSITIVITY),
        );
        return;
      }
      const unit = event.deltaMode === 1 ? WHEEL_LINE_HEIGHT : 1;
      cameraRef.current.panBy(-event.deltaX * unit, -event.deltaY * unit);
    };

    viewportEl.addEventListener("wheel", handleWheel, { passive: false });
    return () => viewportEl.removeEventListener("wheel", handleWheel);
  }, []);

  // Drag-to-pan dan pinch-zoom via Pointer Events.
  const pointersRef = useRef(new Map<number, Point2>());
  const dragRef = useRef<{
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);
  const pinchRef = useRef<{ distance: number; midX: number; midY: number } | null>(
    null,
  );
  const suppressClickRef = useRef(false);
  const suppressTimerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (suppressTimerRef.current !== null) {
        window.clearTimeout(suppressTimerRef.current);
      }
    },
    [],
  );

  const localPoint = (clientX: number, clientY: number): Point2 => {
    const rect = viewportRef.current?.getBoundingClientRect();
    return { x: clientX - (rect?.left ?? 0), y: clientY - (rect?.top ?? 0) };
  };

  // Capture ditunda sampai drag benar-benar mulai agar click pada node tetap
  // mengenai target aslinya (capture pada pointerdown menelan click child).
  const capturePointer = (pointerId: number) => {
    try {
      viewportRef.current?.setPointerCapture(pointerId);
    } catch {
      // Pointer sintetis di test/jsdom mungkin tidak punya pointer aktif.
    }
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }
    // Biarkan tombol (HUD dan node quick-pick Linked List) menerima klik native.
    if (event.target instanceof Element && event.target.closest("button")) {
      return;
    }
    pointersRef.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });

    if (pointersRef.current.size === 1) {
      dragRef.current = {
        startX: event.clientX,
        startY: event.clientY,
        moved: false,
      };
      pinchRef.current = null;
      setDragging(true);
      return;
    }

    if (pointersRef.current.size === 2) {
      for (const pointerId of pointersRef.current.keys()) {
        capturePointer(pointerId);
      }
      const [a, b] = [...pointersRef.current.values()];
      pinchRef.current = {
        distance: Math.hypot(b.x - a.x, b.y - a.y),
        midX: (a.x + b.x) / 2,
        midY: (a.y + b.y) / 2,
      };
      dragRef.current = null;
      suppressClickRef.current = true;
    }
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const pointers = pointersRef.current;
    const previous = pointers.get(event.pointerId);
    if (!previous) {
      return;
    }
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointers.size >= 2) {
      const [a, b] = [...pointers.values()];
      const distance = Math.hypot(b.x - a.x, b.y - a.y);
      const mid = localPoint((a.x + b.x) / 2, (a.y + b.y) / 2);
      const pinch = pinchRef.current;
      if (pinch && pinch.distance > 0 && distance > 0) {
        if (distance !== pinch.distance) {
          cameraRef.current.zoomAt(mid.x, mid.y, distance / pinch.distance);
        }
        const previousMid = localPoint(pinch.midX, pinch.midY);
        cameraRef.current.panBy(mid.x - previousMid.x, mid.y - previousMid.y);
      }
      pinchRef.current = {
        distance,
        midX: (a.x + b.x) / 2,
        midY: (a.y + b.y) / 2,
      };
      return;
    }

    const drag = dragRef.current;
    if (!drag) {
      return;
    }
    const totalX = event.clientX - drag.startX;
    const totalY = event.clientY - drag.startY;
    if (!drag.moved) {
      if (Math.hypot(totalX, totalY) <= DRAG_CLICK_THRESHOLD) {
        return;
      }
      drag.moved = true;
      capturePointer(event.pointerId);
      // Drag > 6px dibedakan dari klik quick-pick node.
      suppressClickRef.current = true;
      if (suppressTimerRef.current !== null) {
        window.clearTimeout(suppressTimerRef.current);
      }
      suppressTimerRef.current = window.setTimeout(() => {
        suppressClickRef.current = false;
        suppressTimerRef.current = null;
      }, 100);
      // Pan dimulai dari titik pointerdown agar konten tidak melompat.
      cameraRef.current.panBy(totalX, totalY);
      return;
    }
    cameraRef.current.panBy(
      event.clientX - previous.x,
      event.clientY - previous.y,
    );
  };

  const endPointer = (event: PointerEvent<HTMLDivElement>) => {
    const pointers = pointersRef.current;
    if (!pointers.delete(event.pointerId)) {
      return;
    }
    const viewportEl = viewportRef.current;
    if (viewportEl) {
      try {
        if (viewportEl.hasPointerCapture(event.pointerId)) {
          viewportEl.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Abaikan capture yang tidak valid.
      }
    }

    if (pointers.size === 0) {
      dragRef.current = null;
      pinchRef.current = null;
      setDragging(false);
      return;
    }
    if (pointers.size === 1) {
      const [remaining] = [...pointers.values()];
      dragRef.current = {
        startX: remaining.x,
        startY: remaining.y,
        moved: true,
      };
      pinchRef.current = null;
    }
  };

  const handleClickCapture = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (!suppressClickRef.current) {
      return;
    }
    suppressClickRef.current = false;
    if (suppressTimerRef.current !== null) {
      window.clearTimeout(suppressTimerRef.current);
      suppressTimerRef.current = null;
    }
    event.preventDefault();
    event.stopPropagation();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (isEditableTarget(event.target)) {
      return;
    }
    const api = cameraRef.current;
    if (event.key === "+" || event.key === "=") {
      event.preventDefault();
      api.zoomBy(ZOOM_BUTTON_FACTOR);
    } else if (event.key === "-") {
      event.preventDefault();
      api.zoomBy(1 / ZOOM_BUTTON_FACTOR);
    } else if (event.key === "0") {
      event.preventDefault();
      api.fit(true);
    }
  };

  const zoomIn = useCallback(() => cameraRef.current.zoomBy(ZOOM_BUTTON_FACTOR), []);
  const zoomOut = useCallback(
    () => cameraRef.current.zoomBy(1 / ZOOM_BUTTON_FACTOR),
    [],
  );
  const fit = useCallback(() => cameraRef.current.fit(true), []);
  const center = useCallback(() => cameraRef.current.center(true), []);

  const cameraState = camera.camera;
  const percent = Math.round(cameraState.k * 100);
  const gridSize = DOT_GRID_SIZE * cameraState.k;
  const hudButtonClass =
    "inline-flex h-7 min-w-7 items-center justify-center rounded-sm border border-border bg-surface px-1.5 text-meta font-medium text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

  return (
    <div
      ref={viewportRef}
      role="region"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endPointer}
      onPointerCancel={endPointer}
      onClickCapture={handleClickCapture}
      className={[
        "canvas-drafting relative h-full w-full touch-none overflow-hidden overscroll-contain rounded-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary",
        dragging ? "cursor-grabbing select-none" : "cursor-grab",
      ].join(" ")}
      style={{
        backgroundPosition: `${cameraState.x}px ${cameraState.y}px`,
        backgroundSize: `${gridSize}px ${gridSize}px`,
      }}
    >
      <div
        ref={worldRef}
        className="absolute left-0 top-0 w-max origin-top-left"
        style={{
          transform: camera.transform,
          transformOrigin: "0 0",
        }}
      >
        {children}
      </div>

      <div
        role="group"
        aria-label="Kontrol kamera kanvas"
        className="absolute bottom-2 left-2 z-10 flex items-center gap-1 rounded-sm border border-border bg-surface/95 p-1"
      >
        <button
          type="button"
          aria-label="Perkecil tampilan"
          title="Perkecil (-)"
          disabled={cameraState.k <= CAMERA_MIN_SCALE + 0.001}
          onClick={zoomOut}
          className={`${hudButtonClass} disabled:cursor-not-allowed disabled:opacity-45`}
        >
          −
        </button>
        <span
          aria-live="polite"
          aria-label={`Skala tampilan ${percent}%`}
          className="min-w-12 text-center font-mono text-meta tabular-nums text-ink-muted"
        >
          {percent}%
        </span>
        <button
          type="button"
          aria-label="Perbesar tampilan"
          title="Perbesar (+)"
          disabled={cameraState.k >= CAMERA_MAX_SCALE - 0.001}
          onClick={zoomIn}
          className={`${hudButtonClass} disabled:cursor-not-allowed disabled:opacity-45`}
        >
          +
        </button>
        <span aria-hidden="true" className="mx-0.5 h-4 w-px bg-border" />
        <button
          type="button"
          aria-label="Sesuaikan ke kanvas"
          title="Sesuaikan ke kanvas (0)"
          onClick={fit}
          className={hudButtonClass}
        >
          Pas
        </button>
        <button
          type="button"
          aria-label="Pusatkan tampilan"
          title="Pusatkan tampilan"
          onClick={center}
          className={hudButtonClass}
        >
          Tengah
        </button>
      </div>
    </div>
  );
}
