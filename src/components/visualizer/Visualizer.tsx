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
      className="flex min-w-0 flex-1 flex-col border border-border rounded-sm bg-surface"
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-ink">{meta.label}</h2>
          <p className="text-[10px] text-ink-muted">{meta.tagline}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasRun && isWarning ? (
            <span className="inline-flex items-center gap-1 rounded-sm border border-warning bg-warning-soft px-2 py-0.5 text-[10px] font-medium text-warning">
              <span aria-hidden="true">!</span>
              Nilai tidak ditemukan
            </span>
          ) : null}
          <span
            className={[
              "inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-[10px] font-medium",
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

      <div className="canvas-drafting flex min-h-[340px] flex-1 flex-col">
        {isEmpty ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 px-4 py-10 text-center">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-dashed border-border-strong bg-surface text-ink-muted">
              <IconEmpty width="22" height="22" aria-hidden="true" />
            </span>
            <h3 className="text-sm font-semibold text-ink">
              {hasRun ? "Tidak ada node pada langkah ini" : `${meta.label} masih kosong`}
            </h3>
            <p className="max-w-md text-[10px] leading-relaxed text-ink-muted">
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

      <footer className="border-t border-border px-3 py-2">
        <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-ink-muted">
          Legenda status node{" "}
          <span className="font-normal normal-case">
            (warna, label, simbol)
          </span>
        </p>
        <ul className="flex flex-wrap gap-x-3 gap-y-1.5">
          {STATUS_ORDER.map((status) => {
            const visual = STATUS_VISUAL[status];
            return (
              <li key={status} className="inline-flex items-center gap-1.5">
                <span
                  className={[
                    "inline-flex h-5 min-w-5 items-center justify-center px-1 text-[10px] font-bold",
                    visual.boxClass,
                  ].join(" ")}
                  aria-hidden="true"
                >
                  {visual.symbol || "–"}
                </span>
                <span className="text-[10px] font-medium text-ink">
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
