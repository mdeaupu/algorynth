import type { NodeModel } from "../../models/types";
import { getStatusVisual } from "./status";
import { StatusBadge } from "./StatusBadge";

export interface StackViewProps {
  readonly nodes: readonly NodeModel[];
}

export function StackView({ nodes }: StackViewProps) {
  const topIndex = nodes.length - 1;
  const rows = nodes.map((node, index) => ({ node, index })).reverse();

  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center py-3">
      <div className="flex w-full justify-center px-2 pb-1 pt-3">
        {/* Metafora tabung LIFO: sisi kiri-kanan-bawah tertutup, atas terbuka. */}
        <ul
          aria-label="Isi Stack dari puncak (top) ke dasar (bottom)"
          className="flex w-56 flex-col gap-0.5 rounded-b-sm border-x-2 border-b-2 border-border-strong bg-surface-muted/50 px-1.5 pb-1.5 pt-1"
        >
          {rows.map(({ node, index }) => {
            const visual = getStatusVisual(node.status);
            const isTop = index === topIndex;
            const isBottom = index === 0;
            const isActive = node.status === "active";
            const isPulsing =
              node.status === "active" || node.status === "highlight";

            return (
              <li
                key={node.id}
                className="relative"
                aria-label={`Node bernilai ${node.value}, status ${visual.label}, indeks ${index}${isTop ? ", posisi puncak (top)" : ""}${isBottom ? ", posisi dasar (bottom)" : ""}`}
              >
                <div
                  className={[
                    "node-transition relative flex h-8 min-w-0 items-center justify-between gap-2 overflow-visible px-2.5",
                    visual.boxClass,
                    isActive
                      ? "node-active ring-2 ring-primary ring-offset-1"
                      : "",
                    isPulsing ? "node-pulse" : "",
                  ].join(" ")}
                >
                  <StatusBadge status={node.status} />
                  <span className="font-mono text-sm font-bold leading-none tabular-nums text-ink">
                    {node.value}
                  </span>
                  <span className="flex min-w-0 items-center gap-1.5">
                    {isTop ? (
                      <span className="inline-flex h-5 items-center rounded-sm border border-primary bg-primary-soft px-1.5 text-meta font-semibold leading-none text-primary whitespace-nowrap">
                        ← Puncak
                      </span>
                    ) : null}
                    {isBottom ? (
                      <span className="inline-flex h-5 items-center rounded-sm border border-border bg-surface-muted px-1.5 text-meta font-semibold leading-none text-ink-muted whitespace-nowrap">
                        DASAR
                      </span>
                    ) : null}
                    <span className="font-mono text-meta leading-none text-ink-muted tabular-nums">
                      idx:{index}
                    </span>
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
