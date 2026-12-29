import type {
  NodeModel,
  PlaybackStatus,
  StructureType,
} from "../../models/types";
import { PLAYBACK_STATUS_LABELS, STRUCTURE_META } from "../labels";
import { StackView } from "./StackView";
import { QueueView } from "./QueueView";
import { LinkedListView } from "./LinkedListView";
import { BstView } from "./BstView";
import { InfoStrip } from "./InfoStrip";
import { STATUS_ORDER, STATUS_VISUAL } from "./status";
import { IconEmpty } from "../icons";

export interface VisualizerProps {
  readonly structure: StructureType;
  readonly nodes: readonly NodeModel[];
  readonly stepCount: number;
  readonly playback: PlaybackStatus;
  readonly isWarning: boolean;
  /** Jika diisi, klik node pada Linked List / BST diisi ke input nilai form. */
  readonly onPickValue?: (value: number) => void;
}

export function Visualizer({
  structure,
  nodes,
  stepCount,
  playback,
  isWarning,
  onPickValue,
}: VisualizerProps) {
  const meta = STRUCTURE_META[structure];
  const hasRun = stepCount > 0;
  const isEmpty = nodes.length === 0;
  const playbackVisual = PLAYBACK_STATUS_LABELS[playback];

  return (
    <section
      aria-label={`Visualisasi ${meta.label}`}
      className="flex min-w-0 flex-col rounded-2xl border border-border bg-surface shadow-sm"
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-ink">{meta.label}</h2>
          <p className="text-xs text-ink-muted">{meta.tagline}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasRun && isWarning ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-warning bg-warning-soft px-2 py-0.5 text-[11px] font-medium text-warning">
              <span aria-hidden="true">!</span>
              Nilai tidak ditemukan
            </span>
          ) : null}
          <span
            className={[
              "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium",
              playbackVisual.className,
            ].join(" ")}
          >
            <span aria-hidden="true">
              {playback === "playing"
                ? "▸"
                : playback === "paused"
                  ? "‖"
                  : playback === "completed"
                    ? "✓"
                    : "○"}
            </span>
            {playbackVisual.label}
          </span>
        </div>
      </header>

      <InfoStrip structure={structure} nodes={nodes} />

      <div className="flex flex-1 flex-col">
        {isEmpty ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-12 text-center">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-dashed border-border-strong bg-surface-muted text-ink-muted">
              <IconEmpty width="28" height="28" aria-hidden="true" />
            </span>
            <h3 className="text-sm font-semibold text-ink">
              {hasRun ? "Tidak ada node pada langkah ini" : `${meta.label} masih kosong`}
            </h3>
            <p className="max-w-md text-xs leading-relaxed text-ink-muted">
              {hasRun
                ? "Langkah ini menampilkan struktur kosong, misalnya setelah node terakhir dihapus."
                : meta.emptyHint}
            </p>
          </div>
        ) : (
          <div className="min-w-0 px-2 py-2 sm:px-4">
            {structure === "stack" ? <StackView nodes={nodes} /> : null}
            {structure === "queue" ? <QueueView nodes={nodes} /> : null}
            {structure === "linked-list" ? (
              <LinkedListView nodes={nodes} onPickValue={onPickValue} />
            ) : null}
            {structure === "bst" ? (
              <BstView nodes={nodes} onPickValue={onPickValue} />
            ) : null}
          </div>
        )}
      </div>

      <footer className="border-t border-border px-4 py-3">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
          Legenda status node{" "}
          <span className="font-normal normal-case">
            (dibedakan warna, label, dan simbol)
          </span>
        </p>
        <ul className="flex flex-wrap gap-x-4 gap-y-2">
          {STATUS_ORDER.map((status) => {
            const visual = STATUS_VISUAL[status];
            return (
              <li key={status} className="inline-flex items-center gap-1.5">
                <span
                  className={[
                    "inline-flex h-6 min-w-6 items-center justify-center px-1 text-[10px] font-bold",
                    visual.boxClass,
                  ].join(" ")}
                  aria-hidden="true"
                >
                  {visual.symbol || "–"}
                </span>
                <span className="text-[11px] font-medium text-ink">
                  {visual.label}
                </span>
              </li>
            );
          })}
        </ul>
      </footer>
    </section>
  );
}
