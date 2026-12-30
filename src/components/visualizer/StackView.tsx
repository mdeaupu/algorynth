import { useEffect, useRef } from "react";
import type { NodeModel } from "../../models/types";
import { getStatusVisual } from "./status";
import { StatusBadge } from "./StatusBadge";

export interface StackViewProps {
  readonly nodes: readonly NodeModel[];
}

export function StackView({ nodes }: StackViewProps) {
  const topIndex = nodes.length - 1;
  const scrollRef = useRef<HTMLDivElement>(null);

  // Puncak selalu berada di atas; kembalikan posisi scroll saat isi berubah
  // agar label puncak tidak pernah menunjuk node yang salah.
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [nodes]);

  const rows = nodes.map((node, index) => ({ node, index })).reverse();

  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center py-3">
      <div ref={scrollRef} className="max-h-[460px] w-full overflow-auto">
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

              return (
                <li
                  key={node.id}
                  className="relative"
                  aria-label={`Node ${node.id}, nilai ${node.value}, status ${visual.label}, indeks ${index}${isTop ? ", posisi puncak (top)" : ""}${isBottom ? ", posisi dasar (bottom)" : ""}`}
                >
                  <div
                    className={[
                      "relative flex h-8 min-w-0 items-center justify-between gap-2 px-2.5 node-transition",
                      visual.boxClass,
                      isActive
                        ? "ring-2 ring-primary ring-offset-1 node-active"
                        : "",
                    ].join(" ")}
                  >
                    <StatusBadge status={node.status} />
                    <span className="font-mono text-sm font-bold leading-none tabular-nums text-ink">
                      {node.value}
                    </span>
                    <span className="flex min-w-0 items-center gap-1.5">
                      {isTop ? (
                        <span className="inline-flex h-4 items-center rounded-sm border border-primary bg-primary px-1 text-[9px] font-bold leading-none text-on-primary whitespace-nowrap">
                          ← Puncak
                        </span>
                      ) : null}
                      {isBottom ? (
                        <span className="inline-flex h-4 items-center rounded-sm border border-border-strong bg-surface px-1 text-[9px] font-bold leading-none text-ink-muted whitespace-nowrap">
                          DASAR
                        </span>
                      ) : null}
                      <span className="font-mono text-[10px] leading-none text-ink-muted tabular-nums">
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
    </div>
  );
}
