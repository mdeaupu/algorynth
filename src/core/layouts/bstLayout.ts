import type { NodeId, NodeModel, NodeStatus } from "../../models/types";

export const BST_LAYOUT = {
  horizontalGap: 60,
  verticalGap: 80,
  padding: 32,
  nodeRadius: 22,
} as const;

export interface BstLayoutOptions {
  readonly horizontalGap?: number;
  readonly verticalGap?: number;
  readonly padding?: number;
  readonly nodeRadius?: number;
}

export interface PositionedBstNode {
  readonly id: NodeId;
  readonly value: number;
  readonly status: NodeStatus;
  readonly x: number;
  readonly y: number;
  readonly depth: number;
}

export interface BstEdge {
  readonly fromId: NodeId;
  readonly toId: NodeId;
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
}

export interface BstLayoutResult {
  readonly positionedNodes: readonly PositionedBstNode[];
  readonly edges: readonly BstEdge[];
  readonly width: number;
  readonly height: number;
  readonly nodeRadius: number;
}

interface Position {
  readonly x: number;
  readonly y: number;
  readonly depth: number;
}

/**
 * Menghitung koordinat SVG BST secara murni tanpa React/DOM.
 * X mengikuti rank in-order traversal dan Y mengikuti depth (root depth 0).
 */
export function layoutBST(
  nodes: readonly NodeModel[],
  options: BstLayoutOptions = {},
): BstLayoutResult {
  const horizontalGap =
    options.horizontalGap ?? BST_LAYOUT.horizontalGap;
  const verticalGap = options.verticalGap ?? BST_LAYOUT.verticalGap;
  const padding = options.padding ?? BST_LAYOUT.padding;
  const nodeRadius = options.nodeRadius ?? BST_LAYOUT.nodeRadius;

  if (nodes.length === 0) {
    return {
      positionedNodes: [],
      edges: [],
      width: 0,
      height: 0,
      nodeRadius,
    };
  }

  const nodeMap = new Map<string, NodeModel>();
  for (const node of nodes) {
    nodeMap.set(node.id, node);
  }

  const root = nodes[0];

  // Rank in-order dihitung iteratif agar tidak bergantung pada rekursi.
  const rankById = new Map<string, number>();
  const inOrderNodes: NodeModel[] = [];
  const stack: NodeModel[] = [];
  let current: NodeModel | undefined = nodeMap.get(root.id);

  while (current !== undefined || stack.length > 0) {
    while (current !== undefined) {
      stack.push(current);
      current = current.leftId ? nodeMap.get(current.leftId) : undefined;
    }

    const node = stack.pop();
    if (node === undefined) {
      break;
    }

    rankById.set(node.id, inOrderNodes.length);
    inOrderNodes.push(node);
    current = node.rightId ? nodeMap.get(node.rightId) : undefined;
  }

  // Depth dihitung iteratif dengan BFS dari root.
  const depthById = new Map<string, number>();
  const queue: Array<{ readonly node: NodeModel; readonly depth: number }> = [
    { node: root, depth: 0 },
  ];
  const visited = new Set<string>();
  let queueIndex = 0;

  while (queueIndex < queue.length) {
    const entry = queue[queueIndex];
    queueIndex += 1;

    if (visited.has(entry.node.id)) {
      continue;
    }

    visited.add(entry.node.id);
    depthById.set(entry.node.id, entry.depth);

    if (entry.node.leftId) {
      const left = nodeMap.get(entry.node.leftId);
      if (left !== undefined) {
        queue.push({ node: left, depth: entry.depth + 1 });
      }
    }

    if (entry.node.rightId) {
      const right = nodeMap.get(entry.node.rightId);
      if (right !== undefined) {
        queue.push({ node: right, depth: entry.depth + 1 });
      }
    }
  }

  const positions = new Map<string, Position>();
  let maxRank = 0;
  let maxDepth = 0;

  nodes.forEach((node, index) => {
    const rank = rankById.get(node.id) ?? index;
    const depth = depthById.get(node.id) ?? 0;
    const x = rank * horizontalGap + padding;
    const y = depth * verticalGap + padding;

    positions.set(node.id, { x, y, depth });
    maxRank = Math.max(maxRank, rank);
    maxDepth = Math.max(maxDepth, depth);
  });

  const positionedNodes: readonly PositionedBstNode[] = nodes.map((node) => {
    const position = positions.get(node.id) as Position;

    return {
      id: node.id,
      value: node.value,
      status: node.status,
      x: position.x,
      y: position.y,
      depth: position.depth,
    };
  });

  const edges: BstEdge[] = [];
  for (const node of nodes) {
    const parentPosition = positions.get(node.id);
    if (parentPosition === undefined) {
      continue;
    }

    const childIds: readonly (string | null | undefined)[] = [
      node.leftId,
      node.rightId,
    ];

    for (const childId of childIds) {
      if (!childId) {
        continue;
      }

      const childPosition = positions.get(childId);
      if (childPosition === undefined) {
        continue;
      }

      edges.push({
        fromId: node.id,
        toId: childId,
        x1: parentPosition.x,
        y1: parentPosition.y,
        x2: childPosition.x,
        y2: childPosition.y,
      });
    }
  }

  return {
    positionedNodes,
    edges,
    width: maxRank * horizontalGap + padding * 2,
    height: maxDepth * verticalGap + padding * 2,
    nodeRadius,
  };
}
