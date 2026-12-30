import { useEffect } from "react";
import {
  IconStepBackward,
  IconStepForward,
  IconReplay,
  IconPlay,
  IconPause,
} from "../icons";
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

const BUTTON_BASE =
  "inline-flex shrink-0 items-center justify-center gap-1 rounded-sm border h-8 px-2.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-45";

// Elemen yang memakai Space secara native untuk aktivasi (klik tombol, toggle summary).
const SPACE_ACTIVATED_SELECTOR =
  "button, a, summary, [contenteditable='true']";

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
  const displayStep = hasRun ? stepIndex + 1 : 0;
  const scrubberMax = Math.max(0, stepCount - 1);

  // Pintasan keyboard tidak boleh merampas Space dari kontrol yang sedang fokus.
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
      const spaceHandledNatively =
        target instanceof Element &&
        target.closest(SPACE_ACTIVATED_SELECTOR) !== null;

      switch (event.key) {
        case " ":
          if (spaceHandledNatively) {
            break;
          }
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
      className="flex flex-wrap items-center gap-x-2 gap-y-2 px-2 py-2 sm:px-3"
    >
      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          aria-label="Sebelumnya"
          disabled={!hasRun || atStart}
          onClick={onStepBackward}
          title="Langkah sebelumnya (←)"
          className={`${BUTTON_BASE} border-border bg-surface text-ink hover:bg-surface-muted`}
        >
          <IconStepBackward width="13" height="13" />
          <span className="hidden sm:inline">Sebelumnya</span>
        </button>

        <button
          type="button"
          aria-label={isPlaying ? "Jeda" : "Putar"}
          disabled={!canPlay}
          onClick={isPlaying ? onPause : onPlay}
          aria-pressed={isPlaying}
          title="Putar / jeda langkah (Space)"
          className={`${BUTTON_BASE} border-primary bg-primary text-on-primary hover:bg-primary-hover`}
        >
          {isPlaying ? (
            <>
              <IconPause width="13" height="13" />
              <span className="hidden sm:inline">Jeda</span>
            </>
          ) : (
            <>
              <IconPlay width="13" height="13" />
              <span className="hidden sm:inline">Putar</span>
            </>
          )}
        </button>

        <button
          type="button"
          aria-label="Berikutnya"
          disabled={!hasRun || atEnd}
          onClick={onStepForward}
          title="Langkah berikutnya (→)"
          className={`${BUTTON_BASE} border-border bg-surface text-ink hover:bg-surface-muted`}
        >
          <span className="hidden sm:inline">Berikutnya</span>
          <IconStepForward width="13" height="13" />
        </button>

        <button
          type="button"
          aria-label="Ulangi"
          disabled={!hasRun}
          onClick={onReplay}
          title="Ulangi langkah (R)"
          className={`${BUTTON_BASE} border-border bg-surface text-ink hover:bg-surface-muted`}
        >
          <IconReplay width="13" height="13" />
          <span className="hidden sm:inline">Ulangi</span>
        </button>
      </div>

      <div className="flex min-w-[140px] flex-1 items-center gap-2">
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
          className="h-1.5 w-full min-w-0 flex-1 accent-primary"
        />
        <span
          className="min-w-[2.5rem] shrink-0 font-mono text-xs font-semibold tabular-nums text-ink text-right"
          aria-live="polite"
          aria-atomic="true"
        >
          {hasRun ? `${displayStep}/${stepCount}` : "0/0"}
        </span>
      </div>

      {/* Mini timeline dots: titik visual mungil, area klik 28px. */}
      {stepCount > 0 && stepCount <= 20 && (
        <div className="flex shrink-0 items-center gap-0.5">
          {[...Array(stepCount)].map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => onGoToStep(i)}
              aria-label={`Langkah ${i + 1}`}
              aria-current={i === stepIndex ? "step" : undefined}
              disabled={playback === "playing"}
              className="group flex min-h-[28px] min-w-[28px] items-center justify-center rounded-sm disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full transition-colors ${
                  i === stepIndex
                    ? "bg-primary"
                    : "bg-border group-hover:bg-border-strong"
                }`}
              />
            </button>
          ))}
        </div>
      )}

      <div
        role="radiogroup"
        aria-label="Kecepatan simulasi"
        className="flex shrink-0 items-center gap-0.5"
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
                "rounded-sm border px-2 py-1 text-meta font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                active
                  ? "border-primary bg-primary-soft text-primary"
                  : "border-border bg-surface text-ink-muted hover:bg-surface-muted",
              ].join(" ")}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <div className="hidden shrink-0 items-center gap-1.5 text-meta text-ink-muted border-l border-border pl-3 xl:flex">
        <kbd
          className="rounded-sm border border-border bg-surface px-1 py-0.5 font-mono"
          title="Putar / jeda langkah (Space)"
        >
          Space
        </kbd>
        <kbd
          className="rounded-sm border border-border bg-surface px-1 py-0.5 font-mono"
          title="Langkah sebelumnya (←)"
        >
          ←
        </kbd>
        <kbd
          className="rounded-sm border border-border bg-surface px-1 py-0.5 font-mono"
          title="Langkah berikutnya (→)"
        >
          →
        </kbd>
        <kbd
          className="rounded-sm border border-border bg-surface px-1 py-0.5 font-mono"
          title="Ulangi simulasi (R)"
        >
          R
        </kbd>
      </div>
    </section>
  );
}
