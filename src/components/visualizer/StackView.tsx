import type { NodeModel } from "../../models/types";
import { getStatusVisual } from "./status";
import { StatusBadge } from "./StatusBadge";

export interface StackViewProps {
  readonly nodes: readonly NodeModel[];
}

export function StackView({ nodes }: StackViewProps) {
  const topIndex = nodes.length - 1;

  return (
    <div className="flex min-h-[320px] flex-col items-center gap-3 overflow-y-auto py-3">
      <div className="flex flex-col items-center gap-0.5">
        <span
          className="inline-flex items-center gap-1 rounded-md border border-primary bg-primary px-2 py-0.5 text-[10px] font-bold tracking-wide text-on-primary shadow-sm"
          aria-hidden="true"
        >
          TOP
        </span>
        <span className="text-[10px] font-medium text-primary">puncak</span>
      </div>

      <ul
        aria-label="Isi Stack dari dasar (bottom) ke puncak (top)"
        className="flex min-w-max flex-col-reverse items-center gap-3"
      >
        {nodes.map((node, index) => {
          const visual = getStatusVisual(node.status);
          const isTop = index === topIndex;

          return (
            <li
              key={node.id}
              className="relative flex items-center justify-center"
              aria-label={`Node ${node.id}, nilai ${node.value}, status ${visual.label}${isTop ? ", posisi puncak (top)" : ""}`}
            >
              <div
                className={[
                  "relative flex min-w-28 flex-col items-center gap-0.5 px-4 py-2 text-center node-transition",
                  visual.boxClass,
                  node.status === "active" ? "node-pulse" : "",
                ].join(" ")}
              >
                <StatusBadge status={node.status} />
                <span className="font-mono text-lg font-bold leading-tight tabular-nums text-ink">
                  {node.value}
                </span>
                <span className="text-[10px] leading-tight text-ink-muted">
                  {node.id}
                </span>
              </div>
              {isTop ? (
                <span className="ml-2 text-[10px] font-semibold text-primary">
                  ← puncak
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>

      <span className="text-[10px] font-medium text-ink-muted">
        BOTTOM (dasar)
      </span>
    </div>
  );
}
