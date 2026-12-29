import { useEffect } from "react";
import {
  IconStepBackward,
  IconStepForward,
  IconReplay,
  IconPlay,
  IconPause,
} from "../icons";
import { PLAYBACK_STATUS_LABELS } from "../labels";
import type { PlaybackStatus } from "../../models/types";

export interface PlaybackControlsProps {
  readonly playback: PlaybackStatus;
  readonly stepIndex: number;
  readonly stepCount: number;
  readonly speedMs: number;
  readonly onStepBackward: () => void;
  readonly onStepForward: () => void;
  readonly onPlay: () => void;
  readonly onPause: () => void;
  readonly onReplay: () => void;
  readonly onGoToStep: (stepIndex: number) => void;
  readonly onSpeedChange: (speedMs: number) => void;
}

const SPEED_PRESETS: readonly {
  readonly label: string;
  readonly speedMs: number;
}[] = [
  { label: "Lambat", speedMs: 1200 },
  { label: "Normal", speedMs: 700 },
  { label: "Cepat", speedMs: 350 },
];

export function PlaybackControls({
  playback,
  stepIndex,
  stepCount,
  speedMs,
  onStepBackward,
  onStepForward,
  onPlay,
  onPause,
  onReplay,
  onGoToStep,
  onSpeedChange,
}: PlaybackControlsProps) {
  const hasRun = stepCount > 0;
  const atStart = stepIndex <= 0;
  const atEnd = stepIndex >= stepCount - 1;
  const isPlaying = playback === "playing";
  const canPlay = hasRun && !atEnd;
  const status = PLAYBACK_STATUS_LABELS[playback];
  const displayStep = hasRun ? stepIndex + 1 : 0;
  const scrubberMax = Math.max(0, stepCount - 1);

  // Pintasan keyboard hanya aktif saat fokus bukan pada elemen input teks,
  // sehingga mengetik di dalam form tetap aman.
  useEffect(() => {
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      const target = event.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement
      ) {
        return;
      }

      switch (event.key) {
        case " ":
          event.preventDefault();
          if (isPlaying) {
            onPause();
          } else if (canPlay) {
            onPlay();
          }
          break;
        case "ArrowRight":
          event.preventDefault();
          if (!atEnd) {
            onStepForward();
          }
          break;
        case "ArrowLeft":
          event.preventDefault();
          if (!atStart) {
            onStepBackward();
          }
          break;
        case "r":
        case "R":
          if (hasRun) {
            onReplay();
          }
          break;
        default:
          break;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isPlaying, canPlay, onPause, onPlay, atEnd, onStepForward, atStart, onStepBackward, hasRun, onReplay]);

  return (
    <section
      aria-label="Kontrol pemutaran langkah"
      className="rounded-xl border border-border bg-surface p-3 shadow-sm"
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-xs font-medium text-ink-muted shrink-0">Langkah</span>
          <input
            type="range"
            min="0"
            max={scrubberMax}
            value={stepIndex}
            disabled={!hasRun}
            aria-label="Langkah"
            aria-valuenow={stepIndex}
            aria-valuemin={0}
            aria-valuemax={scrubberMax}
            onChange={(event) => onGoToStep(Number(event.currentTarget.value))}
            className="h-1.5 w-0 flex-1 rounded bg-surface-muted accent-primary cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
          />
          <span
            className="font-mono text-sm font-semibold text-ink min-w-[2.25rem] text-right"
            aria-live="polite"
            aria-atomic="true"
          >
            {hasRun ? `${displayStep} / ${stepCount}` : "0 / 0"}
          </span>
        </div>
        <span
          className={[
            "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium",
            status.className,
          ].join(" ")}
        >
          <span aria-hidden="true" className="text-[10px]">
            {playback === "playing"
              ? "▸"
              : playback === "paused"
                ? "‖"
                : playback === "completed"
                  ? "✓"
                  : "○"}
          </span>
          {status.label}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={!hasRun || atStart}
          onClick={onStepBackward}
          className="inline-flex flex-1 basis-32 items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-2 text-xs font-medium text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
        >
          <IconStepBackward width="14" height="14" />
          Langkah Sebelumnya
        </button>

        <button
          type="button"
          disabled={!canPlay}
          onClick={isPlaying ? onPause : onPlay}
          aria-pressed={isPlaying}
          className="inline-flex flex-1 basis-24 items-center justify-center gap-1.5 rounded-lg border border-primary bg-primary px-2.5 py-2 text-xs font-semibold text-on-primary transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
        >
          {isPlaying ? (
            <>
              <IconPause width="14" height="14" />
              Jeda
            </>
          ) : (
            <>
              <IconPlay width="14" height="14" />
              Play
            </>
          )}
        </button>

        <button
          type="button"
          disabled={!hasRun || atEnd}
          onClick={onStepForward}
          className="inline-flex flex-1 basis-32 items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-2 text-xs font-medium text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
        >
          Langkah Berikutnya
          <IconStepForward width="14" height="14" />
        </button>

        <button
          type="button"
          disabled={!hasRun}
          onClick={onReplay}
          className="inline-flex flex-1 basis-32 items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-2 text-xs font-medium text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
        >
          <IconReplay width="14" height="14" />
          Ulangi Langkah
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
        <span
          id="speed-label"
          className="text-xs font-medium text-ink-muted"
        >
          Kecepatan simulasi
        </span>
        <div
          role="radiogroup"
          aria-labelledby="speed-label"
          className="flex gap-1"
        >
          {SPEED_PRESETS.map((preset) => {
            const active = preset.speedMs === speedMs;
            return (
              <button
                key={preset.speedMs}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onSpeedChange(preset.speedMs)}
                className={[
                  "rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                  active
                    ? "border-primary bg-primary-soft text-primary"
                    : "border-border bg-surface text-ink-muted hover:bg-surface-muted",
                ].join(" ")}
              >
                {active ? "● " : ""}
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1 text-[10px] text-ink-muted">
        <span className="font-medium">Pintasan:</span>
        <kbd className="inline-flex items-center rounded-md border border-border bg-surface px-1.5 py-0.5 font-medium">
          Space
        </kbd>{" "}
        Play / Jeda
        <kbd className="inline-flex items-center rounded-md border border-border bg-surface px-1.5 py-0.5 font-medium">
          ←
        </kbd>{" "}
        Langkah Sebelumnya
        <kbd className="inline-flex items-center rounded-md border border-border bg-surface px-1.5 py-0.5 font-medium">
          →
        </kbd>{" "}
        Langkah Berikutnya
        <kbd className="inline-flex items-center rounded-md border border-border bg-surface px-1.5 py-0.5 font-medium">
          R
        </kbd> Ulangi Langkah
      </div>
    </section>
  );
}
