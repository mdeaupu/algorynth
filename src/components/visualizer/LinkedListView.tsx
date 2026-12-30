import type { NodeModel } from "../../models/types";
import { getStatusVisual } from "./status";
import { StatusBadge } from "./StatusBadge";

export interface LinkedListViewProps {
  readonly nodes: readonly NodeModel[];
  /** Jika diisi, klik node akan menyalin nilai node ke input nilai form operasi. */
  readonly onPickValue?: (value: number) => void;
}

/* Panah pointer "next" antar node dengan goresan tipis. */
function NextArrow({ index }: { readonly index: number }) {
  return (
    <svg
      width="24"
      height="14"
      viewBox="0 0 24 14"
      fill="none"
      stroke="var(--color-border-strong)"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <marker
          id={`ll-arrow-${index}`}
          markerWidth="6"
          markerHeight="6"
          refX="5"
          refY="3"
          orient="auto-start-reverse"
        >
          <path d="M0 0 L6 3 L0 6 Z" fill="var(--color-border-strong)" />
        </marker>
      </defs>
      <line x1="3" y1="7" x2="19" y2="7" markerEnd={`url(#ll-arrow-${index})`} />
    </svg>
  );
}

function EndTag({
  label,
  tone,
}: {
  readonly label: string;
  readonly tone: "head" | "tail";
}) {
  return (
    <span
      className={[
        "inline-flex h-5 items-center rounded-sm border px-1.5 text-meta font-semibold leading-none tracking-wide",
        tone === "head"
          ? "border-primary bg-primary-soft text-primary"
          : "border-border bg-surface-muted text-ink-muted",
      ].join(" ")}
    >
      {label}
    </span>
  );
}

export function LinkedListView({ nodes, onPickValue }: LinkedListViewProps) {
  const lastIndex = nodes.length - 1;

  return (
    <div className="py-4">
      <ul
        aria-label="Isi Singly Linked List dari head ke tail"
        className="inline-flex min-w-max items-center gap-1 px-4"
      >
        {nodes.map((node, index) => {
          const isHead = index === 0;
          const isTail = index === lastIndex;
          const visual = getStatusVisual(node.status);
          const isActive = node.status === "active";
          const isPulsing =
            node.status === "active" || node.status === "highlight";

          return (
            <li key={node.id} className="flex items-center">
              <button
                type="button"
                tabIndex={0}
                aria-label={`Pilih node bernilai ${node.value} (${visual.label}, posisi ${index + 1} dari ${nodes.length}) untuk diisi ke input nilai`}
                onClick={() => {
                  onPickValue?.(node.value);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onPickValue?.(node.value);
                  }
                }}
                className={[
                  "node-transition flex flex-col items-center gap-1.5 rounded",
                  isActive
                    ? "node-active ring-2 ring-primary ring-offset-1"
                    : "",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                ].join(" ")}
              >
                <span className="flex h-5 items-center gap-1">
                  {isHead ? <EndTag label="HEAD" tone="head" /> : null}
                  {isTail ? <EndTag label="TAIL" tone="tail" /> : null}
                </span>

                <span
                  className={[
                    "relative flex h-20 w-32 items-stretch overflow-visible",
                    visual.boxClass,
                    isPulsing ? "node-pulse" : "",
                  ].join(" ")}
                >
                  <StatusBadge status={node.status} />
                  <span className="flex flex-1 flex-col items-center justify-center gap-0.5">
                    <span className="font-mono text-lg font-bold leading-none tabular-nums text-ink">
                      {node.value}
                    </span>
                    <span className="text-meta leading-none text-ink-muted font-mono tabular-nums">
                      idx:{index}
                    </span>
                  </span>
                  <span
                    className="flex w-9 flex-col items-center justify-center border-l-2 border-ink/20 text-meta font-semibold text-ink-muted"
                    aria-hidden="true"
                  >
                    next
                  </span>
                </span>
              </button>

              {index < lastIndex ? <NextArrow index={index} /> : null}
            </li>
          );
        })}

        <li
          className="flex flex-col items-center gap-1.5"
          aria-label="Akhir rantai: NULL"
        >
          <div className="h-5" aria-hidden="true" />
          <div className="flex h-10 items-center gap-1">
            <span
              className="flex h-10 min-w-14 items-center justify-center rounded-sm border-2 border-dotted border-border-strong bg-surface px-2 font-mono text-xs font-semibold text-ink-muted"
              aria-hidden="true"
            >
              NULL
            </span>
          </div>
        </li>
      </ul>
    </div>
  );
}
