import { describe, expect, it } from "vitest";
import {
  CAMERA_MAX_SCALE,
  CAMERA_MIN_SCALE,
  centerContent,
  clampScale,
  easeStandard,
  fitToContent,
  zoomAtPoint,
  type CameraState,
} from "../cameraMath";

describe("cameraMath", () => {
  it("clampScale menjaga rentang aman dan menolak nilai non-finite", () => {
    expect(clampScale(0.01)).toBe(CAMERA_MIN_SCALE);
    expect(clampScale(99)).toBe(CAMERA_MAX_SCALE);
    expect(clampScale(1.5)).toBe(1.5);
    expect(clampScale(Number.NaN)).toBe(1);
  });

  it("zoomAtPoint menjaga titik world di bawah kursor tetap di tempat", () => {
    const camera: CameraState = { x: 40, y: -20, k: 1.2 };
    const anchor = { x: 300, y: 180 };
    const worldBefore = {
      x: (anchor.x - camera.x) / camera.k,
      y: (anchor.y - camera.y) / camera.k,
    };

    const next = zoomAtPoint(camera, anchor.x, anchor.y, 1.5);

    expect(next.k).toBeCloseTo(1.8, 5);
    expect((anchor.x - next.x) / next.k).toBeCloseTo(worldBefore.x, 5);
    expect((anchor.y - next.y) / next.k).toBeCloseTo(worldBefore.y, 5);
  });

  it("zoomAtPoint membatasi skala di kMin/kMax", () => {
    const zoomedOut = zoomAtPoint({ x: 0, y: 0, k: 1 }, 100, 100, 0.0001);
    expect(zoomedOut.k).toBe(CAMERA_MIN_SCALE);

    const zoomedIn = zoomAtPoint({ x: 0, y: 0, k: 1 }, 100, 100, 1000);
    expect(zoomedIn.k).toBe(CAMERA_MAX_SCALE);
  });

  it("zoomAtPoint mengabaikan factor tidak valid", () => {
    const camera: CameraState = { x: 10, y: 20, k: 1 };
    expect(zoomAtPoint(camera, 0, 0, 0)).toBe(camera);
    expect(zoomAtPoint(camera, 0, 0, Number.NaN)).toBe(camera);
  });

  it("fitToContent memuat konten dalam safe area, terpusat, dan tidak memperbesar > 100%", () => {
    const content = { width: 1000, height: 400 };
    const viewport = { width: 800, height: 500 };
    const padding = 16;
    const safeArea = { top: 12, right: 16, bottom: 48, left: 16 };

    const camera = fitToContent(content, viewport, padding, safeArea);
    const k = (viewport.width - safeArea.left - safeArea.right - padding * 2) / content.width;

    expect(camera.k).toBeCloseTo(k, 5);
    expect(camera.k).toBeLessThanOrEqual(1);
    // Pusat konten = pusat area aman.
    const centerX = camera.x + (content.width * camera.k) / 2;
    const centerY = camera.y + (content.height * camera.k) / 2;
    expect(centerX).toBeCloseTo(
      safeArea.left + (viewport.width - safeArea.left - safeArea.right) / 2,
      5,
    );
    expect(centerY).toBeCloseTo(
      safeArea.top + (viewport.height - safeArea.top - safeArea.bottom) / 2,
      5,
    );
    // Konten tetap di dalam area aman.
    expect(camera.x).toBeGreaterThanOrEqual(safeArea.left);
    expect(camera.y).toBeGreaterThanOrEqual(safeArea.top);
  });

  it("fitToContent tidak memperbesar konten kecil melebihi 100%", () => {
    const camera = fitToContent(
      { width: 100, height: 80 },
      { width: 800, height: 500 },
      16,
    );
    expect(camera.k).toBe(1);
  });

  it("fitToContent mengembalikan kamera netral untuk ukuran kosong", () => {
    expect(fitToContent({ width: 0, height: 0 }, { width: 800, height: 500 })).toEqual({
      x: 0,
      y: 0,
      k: 1,
    });
    expect(fitToContent({ width: 300, height: 200 }, { width: 0, height: 0 })).toEqual({
      x: 0,
      y: 0,
      k: 1,
    });
  });

  it("centerContent mempertahankan skala dan memusatkan di dalam safe area", () => {
    const camera = centerContent(
      { x: 999, y: -999, k: 0.75 },
      { width: 400, height: 200 },
      { width: 800, height: 500 },
      { top: 10, right: 10, bottom: 60, left: 10 },
    );

    expect(camera.k).toBe(0.75);
    expect(camera.x + (400 * 0.75) / 2).toBeCloseTo(10 + (800 - 20) / 2, 5);
    expect(camera.y + (200 * 0.75) / 2).toBeCloseTo(10 + (500 - 70) / 2, 5);
  });

  it("easeStandard mengunci ujung dan monoton naik", () => {
    expect(easeStandard(0)).toBe(0);
    expect(easeStandard(1)).toBe(1);
    let previous = 0;
    for (let i = 1; i <= 20; i += 1) {
      const value = easeStandard(i / 20);
      expect(value).toBeGreaterThanOrEqual(previous);
      previous = value;
    }
  });
});
