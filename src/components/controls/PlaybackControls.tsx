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
  onSpeedChange,
}: PlaybackControlsProps) {
  const hasRun = stepCount > 0;
  const atStart = stepIndex <= 0;
  const atEnd = stepIndex >= stepCount - 1;
  const isPlaying = playback === "playing";
  const canPlay = hasRun && !atEnd;
  const status = PLAYBACK_STATUS_LABELS[playback];
  const displayStep = hasRun ? stepIndex + 1 : 0;

  return (
    <section
      aria-label="Kontrol pemutaran langkah"
      className="rounded-xl border border-border bg-surface p-3 shadow-sm"
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <span className="text-xs font-medium text-ink-muted">Langkah</span>
          <span
            className="font-mono text-sm font-semibold text-ink"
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
          className="inline-flex flex-1 basis-24 items-center justify-center gap-1.5 rounded-lg border border-primary bg-primary px-2.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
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
    </section>
  );
}
