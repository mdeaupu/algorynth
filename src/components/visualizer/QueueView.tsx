import type { NodeModel } from "../../models/types";
import { getStatusVisual } from "./status";
import { StatusBadge } from "./StatusBadge";

export interface QueueViewProps {
  readonly nodes: readonly NodeModel[];
}

function EdgeTag({
  label,
  tone,
}: {
  readonly label: string;
  readonly tone: "front" | "back";
}) {
  return (
    <span
      className={[
        "inline-flex h-5 items-center rounded-sm border px-1.5 text-[10px] font-bold tracking-wide",
        tone === "front"
          ? "border-info bg-info-soft text-info"
          : "border-success bg-success-soft text-success",
      ].join(" ")}
    >
      {label}
    </span>
  );
}

export function QueueView({ nodes }: QueueViewProps) {
  const lastIndex = nodes.length - 1;

  return (
    <div className="overflow-x-auto py-4">
      <ul
        aria-label="Isi Queue dari depan (front) ke belakang (back)"
        className="inline-flex min-w-max items-center gap-1 px-4"
      >
        {nodes.map((node, index) => {
          const isFront = index === 0;
          const isBack = index === lastIndex;
          const visual = getStatusVisual(node.status);

          return (
            <li
              key={node.id}
              className="flex items-center"
              aria-label={`Node ${node.id}, nilai ${node.value}, status ${visual.label}${isFront ? ", posisi front" : ""}${isBack ? ", posisi back" : ""}`}
            >
              <div className="flex flex-col items-center gap-1.5">
                <div className="flex h-5 items-center gap-1">
                  {isFront ? <EdgeTag label="FRONT" tone="front" /> : null}
                  {isBack ? <EdgeTag label="BACK" tone="back" /> : null}
                </div>
                <div
                  className={[
                    "relative flex min-w-24 flex-col items-center gap-0.5 px-4 py-2 text-center node-transition",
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
              </div>

              {index < lastIndex ? (
                <span
                  className="px-2 pt-6 text-sm text-ink-muted"
                  aria-hidden="true"
                >
                  →
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
