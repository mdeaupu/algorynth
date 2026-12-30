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
  "inline-flex shrink-0 items-center justify-center gap-1 rounded-sm border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-45";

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
      className="border border-border border-t-0 rounded-sm bg-surface px-3 py-2 flex flex-wrap items-center gap-x-3 gap-y-2"
    >
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          disabled={!hasRun || atStart}
          onClick={onStepBackward}
          title="Langkah sebelumnya (←)"
          className={`${BUTTON_BASE} border-border bg-surface text-ink hover:bg-surface-muted`}
        >
          <IconStepBackward width="13" height="13" />
          Prev
        </button>

        <button
          type="button"
          disabled={!canPlay}
          onClick={isPlaying ? onPause : onPlay}
          aria-pressed={isPlaying}
          title="Play / Jeda (Space)"
          className={`${BUTTON_BASE} border-primary bg-primary text-on-primary hover:bg-primary-hover`}
        >
          {isPlaying ? (
            <>
              <IconPause width="13" height="13" />
              Pause
            </>
          ) : (
            <>
              <IconPlay width="13" height="13" />
              Play
            </>
          )}
        </button>

        <button
          type="button"
          disabled={!hasRun || atEnd}
          onClick={onStepForward}
          title="Langkah berikutnya (→)"
          className={`${BUTTON_BASE} border-border bg-surface text-ink hover:bg-surface-muted`}
        >
          Next
          <IconStepForward width="13" height="13" />
        </button>

        <button
          type="button"
          disabled={!hasRun}
          onClick={onReplay}
          title="Ulangi langkah (R)"
          className={`${BUTTON_BASE} border-border bg-surface text-ink hover:bg-surface-muted`}
        >
          <IconReplay width="13" height="13" />
          Ulangi
        </button>
      </div>

      <div className="flex min-w-[160px] flex-1 items-center gap-2">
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
          {hasRun ? `${displayStep} / ${stepCount}` : "0 / 0"}
        </span>
      </div>

      {/* Mini timeline dots: klik langsung ke langkah dengan presisi. */}
      {stepCount > 0 && stepCount <= 20 && (
        <div className="flex flex-col items-center gap-1 min-w-[150px]">
          <span className="text-[9px] uppercase tracking-wider font-semibold text-ink-muted">
            Langkah
          </span>
          <div className="flex items-center gap-1">
            {[...Array(stepCount)].map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => onGoToStep(i)}
                aria-label={`Langkah ${i + 1}`}
                aria-current={i === stepIndex ? "step" : undefined}
                disabled={playback === "playing"}
                className={`h-2 w-2 rounded-full transition-colors disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  i === stepIndex
                    ? "bg-primary"
                    : "bg-border hover:bg-border-strong"
                }`}
              />
            ))}
          </div>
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
                "rounded-sm border px-2 py-1 text-[10px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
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

      <div className="flex shrink-0 items-center gap-1.5 text-[10px] text-ink-muted border-l border-border pl-3 ml-2">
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
