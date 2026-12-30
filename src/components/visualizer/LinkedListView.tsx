import type { NodeModel } from "../../models/types";
import { getStatusVisual } from "./status";
import { StatusBadge } from "./StatusBadge";

export interface LinkedListViewProps {
  readonly nodes: readonly NodeModel[];
  /** Jika diisi, klik node akan menyalin nilai node ke input nilai form operasi. */
  readonly onPickValue?: (value: number) => void;
}

/* Panah pointer "next" antar node dengan marker tegas. */
function NextArrow({ index }: { readonly index: number }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      stroke="var(--color-border-strong)"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <marker
          id={`ll-arrow-${index}`}
          markerWidth="8"
          markerHeight="8"
          refX="4"
          refY="4"
          orient="auto-start-reverse"
        >
          <path d="M0 0 L8 4 L0 8 Z" fill="var(--color-border-strong)" />
        </marker>
      </defs>
      <line x1="3" y1="7" x2="11" y2="7" markerEnd={`url(#ll-arrow-${index})`} />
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
        "inline-flex h-5 items-center rounded-sm border px-1.5 text-[10px] font-bold tracking-wide",
        tone === "head"
          ? "border-info bg-info-soft text-info"
          : "border-success bg-success-soft text-success",
      ].join(" ")}
    >
      {label}
    </span>
  );
}

export function LinkedListView({ nodes, onPickValue }: LinkedListViewProps) {
  const lastIndex = nodes.length - 1;

  return (
    <div className="overflow-x-auto py-4">
      <ul
        aria-label="Isi Singly Linked List dari head ke tail"
        className="inline-flex min-w-max items-center gap-1 px-4"
      >
        {nodes.map((node, index) => {
          const isHead = index === 0;
          const isTail = index === lastIndex;
          const visual = getStatusVisual(node.status);
          const isActive = node.status === "active";

          return (
            <li key={node.id} className="flex items-center">
              <button
                type="button"
                tabIndex={0}
                aria-label={`Pilih node ${node.id} bernilai ${node.value} (${visual.label}, posisi ${index + 1} dari ${nodes.length}) untuk diisi ke input nilai`}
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
                  "flex flex-col items-center gap-1.5 rounded node-transition",
                  isActive ? "ring-2 ring-primary ring-offset-1 node-active" : "",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                ].join(" ")}
              >
                <span className="flex h-5 items-center gap-1">
                  {isHead ? <EndTag label="HEAD" tone="head" /> : null}
                  {isTail ? <EndTag label="TAIL" tone="tail" /> : null}
                </span>

                <span
                  className={[
                    "relative flex h-20 w-32 items-stretch",
                    visual.boxClass,
                  ].join(" ")}
                >
                  <StatusBadge status={node.status} />
                  <span className="flex flex-1 flex-col items-center justify-center gap-0.5">
                    <span className="font-mono text-lg font-bold leading-none tabular-nums text-ink">
                      {node.value}
                    </span>
                    <span className="text-[10px] leading-none text-ink-muted font-mono tabular-nums">
                      {node.id} · idx:{index}
                    </span>
                  </span>
                  <span
                    className="flex w-9 flex-col items-center justify-center border-l-2 border-ink/20 text-[10px] font-semibold text-ink-muted"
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
