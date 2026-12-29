import type { NodeModel, StructureType } from "../../models/types";
import { BST_MAX_DEPTH, MAX_CAPACITY } from "../../core/constants";

/**
 * Memeriksa invariant struktural pada snapshot node yang divisualisasikan.
 * Badge "Invariant Valid" menampilkan hasilnya agar pembelajar tahu bahwa
 * state yang ditampilkan tetap mematuhi aturan struktur data.
 */
export function isStructureInvariantValid(
  structure: StructureType,
  nodes: readonly NodeModel[],
): boolean {
  if (nodes.length > MAX_CAPACITY[structure]) {
    return false;
  }

  const ids = new Set(nodes.map((node) => node.id));
  if (ids.size !== nodes.length) {
    return false;
  }

  if (structure === "linked-list") {
    for (let i = 0; i < nodes.length - 1; i += 1) {
      if (nodes[i].nextId !== nodes[i + 1].id) {
        return false;
      }
    }
    if (nodes.length > 0 && nodes[nodes.length - 1].nextId !== null) {
      return false;
    }
  }

  if (structure === "bst") {
    if (nodes.length === 0) {
      return true;
    }
    const values = new Set(nodes.map((node) => node.value));
    if (values.size !== nodes.length) {
      return false;
    }
    return isBstInvariantValid(nodes);
  }

  return true;
}

function isBstInvariantValid(nodes: readonly NodeModel[]): boolean {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const root = nodes[0];
  const visited = new Set<string>();
  let maxDepth = 0;

  const visit = (
    id: string | null | undefined,
    min: number,
    max: number,
    depth: number,
  ): boolean => {
    if (!id) {
      return true;
    }

    const node = byId.get(id);
    if (node === undefined || visited.has(id)) {
      return false;
    }
    if (node.value <= min || node.value >= max) {
      return false;
    }

    visited.add(id);
    maxDepth = Math.max(maxDepth, depth);

    return (
      visit(node.leftId, min, node.value, depth + 1) &&
      visit(node.rightId, node.value, max, depth + 1)
    );
  };

  if (!visit(root.id, Number.NEGATIVE_INFINITY, Number.POSITIVE_INFINITY, 0)) {
    return false;
  }
  if (visited.size !== nodes.length) {
    return false;
  }
  return maxDepth <= BST_MAX_DEPTH;
}
