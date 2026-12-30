import type { NodeModel } from "../../models/types";
import { getStatusVisual } from "./status";
import { StatusBadge } from "./StatusBadge";

export interface QueueViewProps {
  readonly nodes: readonly NodeModel[];
}

/* Panah arah untuk antrian (depan → belakang) dengan goresan tipis. */
function ConnectorArrow({ index }: { readonly index: number }) {
  return (
    <svg
      width="32"
      height="16"
      viewBox="0 0 32 16"
      fill="none"
      stroke="var(--color-border-strong)"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="mt-6 shrink-0"
    >
      <defs>
        <marker
          id={`queue-arrow-${index}`}
          markerWidth="6"
          markerHeight="6"
          refX="5"
          refY="3"
          orient="auto-start-reverse"
        >
          <path d="M0 0 L6 3 L0 6 Z" fill="var(--color-border-strong)" />
        </marker>
      </defs>
      <line x1="2" y1="8" x2="27" y2="8" markerEnd={`url(#queue-arrow-${index})`} />
    </svg>
  );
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
        "inline-flex h-5 items-center rounded-sm border px-1.5 text-meta font-semibold leading-none tracking-wide whitespace-nowrap",
        tone === "front"
          ? "border-primary bg-primary-soft text-primary"
          : "border-border bg-surface-muted text-ink-muted",
      ].join(" ")}
    >
      {label}
    </span>
  );
}

export function QueueView({ nodes }: QueueViewProps) {
  const lastIndex = nodes.length - 1;

  return (
    <div className="py-4">
      <ul
        aria-label="Isi Queue dari depan (front) ke belakang (back)"
        className="inline-flex min-w-max items-start gap-2 px-4"
      >
        {nodes.map((node, index) => {
          const isFront = index === 0;
          const isBack = index === lastIndex;
          const visual = getStatusVisual(node.status);
          const isActive = node.status === "active";
          const isPulsing =
            node.status === "active" || node.status === "highlight";

          return (
            <li
              key={node.id}
              className="flex items-center"
              aria-label={`Node bernilai ${node.value}, status ${visual.label}, indeks ${index}${isFront ? ", posisi depan (front)" : ""}${isBack ? ", posisi belakang (back)" : ""}`}
            >
              <div className="flex flex-col items-center gap-1.5">
                <div className="flex min-h-5 items-center justify-center gap-1">
                  {isFront ? <EdgeTag label="DEPAN (Front)" tone="front" /> : null}
                  {isBack ? <EdgeTag label="BELAKANG (Back)" tone="back" /> : null}
                </div>
                <div
                  className={[
                    "node-transition relative flex min-w-24 flex-col items-center gap-0.5 overflow-visible px-4 py-2 text-center",
                    visual.boxClass,
                    isActive
                      ? "node-active ring-2 ring-primary ring-offset-1"
                      : "",
                    isPulsing ? "node-pulse" : "",
                  ].join(" ")}
                >
                  <StatusBadge status={node.status} />
                  <span className="font-mono text-lg font-bold leading-tight tabular-nums text-ink">
                    {node.value}
                  </span>
                  <span className="text-meta leading-tight text-ink-muted font-mono tabular-nums">
                    idx:{index}
                  </span>
                </div>
              </div>

              {index < lastIndex ? <ConnectorArrow index={index} /> : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
