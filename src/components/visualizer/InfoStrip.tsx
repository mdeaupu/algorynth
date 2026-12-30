import type { NodeModel, StructureType } from "../../models/types";
import { BST_MAX_DEPTH, MAX_CAPACITY } from "../../core/constants";
import { isStructureInvariantValid } from "./invariant";

export interface InfoStripProps {
  readonly structure: StructureType;
  readonly nodes: readonly NodeModel[];
}

function maxBstDepth(nodes: readonly NodeModel[]): number {
  if (nodes.length === 0) {
    return 0;
  }

  const byId = new Map(nodes.map((node) => [node.id, node]));
  let max = 0;

  const visit = (id: string | null | undefined, depth: number): void => {
    if (!id) {
      return;
    }
    const node = byId.get(id);
    if (!node) {
      return;
    }
    max = Math.max(max, depth);
    visit(node.leftId, depth + 1);
    visit(node.rightId, depth + 1);
  };

  visit(nodes[0].id, 0);
  return max;
}

export function InfoStrip({ structure, nodes }: InfoStripProps) {
  const capacity = MAX_CAPACITY[structure];
  const last = nodes[nodes.length - 1];
  const first = nodes[0];
  const valid = isStructureInvariantValid(structure, nodes);

  let pointer: string | null = null;
  if (structure === "stack") {
    pointer = `Top: ${last?.value ?? "–"}`;
  } else if (structure === "queue") {
    pointer = `Front: ${first?.value ?? "–"} · Back: ${last?.value ?? "–"}`;
  } else if (structure === "linked-list") {
    pointer = `Head: ${first?.value ?? "–"} · Tail: ${last?.value ?? "–"}`;
  } else if (structure === "bst") {
    pointer = `Depth: ${maxBstDepth(nodes)} / ${BST_MAX_DEPTH}`;
  }

  return (
    <div className="border-b border-border px-3 py-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 min-w-0">
      <div className="flex flex-nowrap items-center gap-3 text-xs leading-tight min-w-0">
        <span className="font-semibold text-ink-muted">Ukuran:</span>
        <span className="font-mono text-ink tabular-nums">{nodes.length}</span>
        <span className="text-ink-muted">/</span>
        <span className="font-mono text-ink-muted tabular-nums">
          {capacity}
        </span>
        {pointer !== null ? (
          <span
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm border border-border bg-surface text-ink-muted"
          >
            <span className="font-mono text-ink tabular-nums">
              {pointer}
            </span>
          </span>
        ) : null}
      </div>
      <span
        title={
          valid
            ? "Invariant struktur data terpenuhi"
            : "Invariant struktur data tidak terpenuhi"
        }
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-sm border text-meta font-bold tracking-wide uppercase ${valid ? "border-success bg-success-soft text-success" : "border-danger bg-danger-soft text-danger"}`}
      >
        {valid ? "Struktur Valid" : "Struktur Tidak Valid"}
      </span>
    </div>
  );
}
