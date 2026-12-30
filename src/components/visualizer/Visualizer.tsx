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
import { PanZoomSurface } from "./camera/PanZoomSurface";
import { STATUS_ORDER, STATUS_VISUAL } from "./status";
import {
  IconBstEmpty,
  IconLinkedListEmpty,
  IconQueueEmpty,
  IconStackEmpty,
} from "../icons";

export interface VisualizerProps {
  readonly structure: StructureType;
  readonly nodes: readonly NodeModel[];
  readonly stepCount: number;
  readonly playback: PlaybackStatus;
  readonly isWarning: boolean;
  /** Jika diisi, klik node pada Linked List / BST diisi ke input nilai form. */
  readonly onPickValue?: (value: number) => void;
  /** Jika diisi, tombol "Muat Contoh Data" muncul pada empty state. */
  readonly onLoadDefaultPreset?: () => void;
}

export function Visualizer({
  structure,
  nodes,
  stepCount,
  playback,
  isWarning,
  onPickValue,
  onLoadDefaultPreset,
}: VisualizerProps) {
  const meta = STRUCTURE_META[structure];
  const hasRun = stepCount > 0;
  const isEmpty = nodes.length === 0;
  const playbackVisual = PLAYBACK_STATUS_LABELS[playback];
  // Auto-fit saat ganti struktur, muat preset (stepCount 0), atau konten baru.
  // Saat playback berjalan, key tetap per struktur agar kamera manual tidak direset.
  const autoFitKey = hasRun
    ? structure
    : `${structure}:${nodes.map((node) => `${node.id}:${node.value}`).join("|")}`;

  return (
    <section
      aria-label={`Visualisasi ${meta.label}`}
      className="flex min-h-0 min-w-0 flex-1 flex-col bg-surface"
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-ink">{meta.label}</h2>
          <p className="text-meta text-ink-muted">{meta.tagline}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasRun && isWarning ? (
            <span className="inline-flex items-center gap-1 rounded-sm border border-warning bg-warning-soft px-2 py-0.5 text-meta font-medium text-warning">
              <span aria-hidden="true">!</span>
              Nilai tidak ditemukan
            </span>
          ) : null}
          <span
            className={[
              "inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-meta font-medium",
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

      <div className="relative flex min-h-[340px] flex-1 flex-col">
        {isEmpty ? (
          <div className="canvas-drafting flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-6 py-12 text-center">
            <div className="flex h-16 w-28 items-center justify-center text-ink-muted">
              {structure === "stack" ? (
                <IconStackEmpty width="96" height="64" strokeWidth={1.5} aria-hidden="true" />
              ) : structure === "queue" ? (
                <IconQueueEmpty width="96" height="64" strokeWidth={1.5} aria-hidden="true" />
              ) : structure === "linked-list" ? (
                <IconLinkedListEmpty width="96" height="64" strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <IconBstEmpty width="96" height="64" strokeWidth={1.5} aria-hidden="true" />
              )}
            </div>
            <h3 className="text-sm font-semibold text-ink">
              {hasRun ? "Tidak ada node pada langkah ini" : `${meta.label} kosong`}
            </h3>
            <p className="max-w-xs text-meta leading-relaxed text-ink-muted">
              {hasRun
                ? "Langkah ini menampilkan struktur kosong, misalnya setelah node terakhir dihapus."
                : meta.emptyHint}
            </p>
            {onLoadDefaultPreset ? (
              <button
                type="button"
                onClick={onLoadDefaultPreset}
                className="inline-flex items-center gap-1.5 rounded-sm border border-primary bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                Muat Contoh Data
              </button>
            ) : null}
          </div>
        ) : (
          <PanZoomSurface
            autoFitKey={autoFitKey}
            ariaLabel={`Kanvas visualisasi ${meta.label}`}
          >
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
          </PanZoomSurface>
        )}
      </div>

      <footer className="border-t border-border px-3 py-2">
        <p className="mb-1.5 text-meta font-semibold uppercase tracking-wide text-ink-muted">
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
                    "inline-flex h-5 min-w-5 items-center justify-center px-1 text-meta font-bold",
                    visual.boxClass,
                  ].join(" ")}
                  aria-hidden="true"
                >
                  {visual.symbol || "–"}
                </span>
                <span className="text-meta font-medium text-ink">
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
