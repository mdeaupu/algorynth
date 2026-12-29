import type { NodeModel } from "../../models/types";
import { getStatusVisual } from "./status";
import { StatusBadge } from "./StatusBadge";
import { IconArrowRight } from "../icons";

export interface LinkedListViewProps {
  readonly nodes: readonly NodeModel[];
  /** Jika diisi, klik node akan menyalin nilai node ke input nilai form operasi. */
  readonly onPickValue?: (value: number) => void;
}

function PointerArrow() {
  return (
    <div
      className="flex flex-col items-center justify-center px-1 pt-6"
      aria-hidden="true"
    >
      <IconArrowRight width="26" height="14" className="text-ink-muted" />
      <span className="text-[10px] leading-none text-ink-muted">next</span>
    </div>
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
                  "flex flex-col items-center gap-1.5 rounded-lg node-transition",
                  isActive ? "node-pulse" : "",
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
                    <span className="text-[10px] leading-none text-ink-muted">
                      {node.id}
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

              <PointerArrow />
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
