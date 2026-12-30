/**
 * Matematika kamera kanvas murni (tanpa React/DOM).
 * Kamera: { x, y, k } dipetakan ke CSS `translate3d(x, y, 0) scale(k)` dengan
 * transform-origin 0 0, sehingga world → screen: s = world * k + (x, y).
 */

export interface CameraState {
  readonly x: number;
  readonly y: number;
  readonly k: number;
}

export interface Size {
  readonly width: number;
  readonly height: number;
}

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Insets {
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly left: number;
}

export const CAMERA_MIN_SCALE = 0.4;
export const CAMERA_MAX_SCALE = 2.5;
export const FIT_PADDING = 16;
export const DOT_GRID_SIZE = 16;

// Ruang bawah disisakan untuk HUD zoom agar tidak menutupi node.
export const DEFAULT_SAFE_AREA: Insets = {
  top: 12,
  right: 16,
  bottom: 48,
  left: 16,
};

export function clampScale(k: number): number {
  if (!Number.isFinite(k)) {
    return 1;
  }
  return Math.min(CAMERA_MAX_SCALE, Math.max(CAMERA_MIN_SCALE, k));
}

/** Zoom berjangkar satu titik layar: titik world di bawah kursor tetap di tempat. */
export function zoomAtPoint(
  camera: CameraState,
  screenX: number,
  screenY: number,
  factor: number,
): CameraState {
  if (!Number.isFinite(factor) || factor <= 0) {
    return camera;
  }
  const k = clampScale(camera.k * factor);
  if (k === camera.k) {
    return camera;
  }
  const worldX = (screenX - camera.x) / camera.k;
  const worldY = (screenY - camera.y) / camera.k;
  return {
    k,
    x: screenX - k * worldX,
    y: screenY - k * worldY,
  };
}

function resolveSafeArea(safeArea?: Partial<Insets>): Insets {
  return safeArea ? { ...DEFAULT_SAFE_AREA, ...safeArea } : DEFAULT_SAFE_AREA;
}

/** Pusatkan konten di dalam safe area viewport tanpa mengubah skala saat ini. */
export function centerContent(
  camera: CameraState,
  content: Size,
  viewport: Size,
  safeArea?: Partial<Insets>,
): CameraState {
  const safe = resolveSafeArea(safeArea);
  const availableWidth = viewport.width - safe.left - safe.right;
  const availableHeight = viewport.height - safe.top - safe.bottom;
  return {
    ...camera,
    x: safe.left + (availableWidth - content.width * camera.k) / 2,
    y: safe.top + (availableHeight - content.height * camera.k) / 2,
  };
}

/**
 * Skala agar konten muat di safe area lalu pusatkan. Tidak memperbesar konten
 * kecil melebihi 100% agar node tidak tampak raksasa.
 */
export function fitToContent(
  content: Size,
  viewport: Size,
  padding: number = FIT_PADDING,
  safeArea?: Partial<Insets>,
): CameraState {
  const safe = resolveSafeArea(safeArea);
  const availableWidth = viewport.width - safe.left - safe.right;
  const availableHeight = viewport.height - safe.top - safe.bottom;
  if (
    content.width <= 0 ||
    content.height <= 0 ||
    availableWidth <= 0 ||
    availableHeight <= 0
  ) {
    return { x: 0, y: 0, k: 1 };
  }

  const innerWidth = Math.max(1, availableWidth - padding * 2);
  const innerHeight = Math.max(1, availableHeight - padding * 2);
  const k = clampScale(
    Math.min(1, innerWidth / content.width, innerHeight / content.height),
  );
  return centerContent({ x: 0, y: 0, k }, content, viewport, safeArea);
}

function bezierAxis(u: number, p1: number, p2: number): number {
  const inv = 1 - u;
  return 3 * inv * inv * u * p1 + 3 * inv * u * u * p2 + u * u * u;
}

/**
 * Easing token `--ease-standard: cubic-bezier(0.2, 0.8, 0.2, 1)`.
 * Sumbu x diinversi dengan bisection (monoton pada [0, 1]).
 */
export function easeStandard(t: number): number {
  const clamped = Math.min(1, Math.max(0, t));
  if (clamped === 0 || clamped === 1) {
    return clamped;
  }
  let low = 0;
  let high = 1;
  for (let i = 0; i < 12; i += 1) {
    const mid = (low + high) / 2;
    if (bezierAxis(mid, 0.2, 0.2) < clamped) {
      low = mid;
    } else {
      high = mid;
    }
  }
  const u = (low + high) / 2;
  return bezierAxis(u, 0.8, 1);
}
