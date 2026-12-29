import { describe, expect, it } from "vitest";
import type { NodeModel } from "../../models/types";
import { BST_LAYOUT, layoutBST } from "../layouts/bstLayout";

function makeNode(
  id: string,
  value: number,
  leftId: string | null = null,
  rightId: string | null = null,
  status: NodeModel["status"] = "default",
): NodeModel {
  return { id, value, status, leftId, rightId };
}

function deepSnapshot<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function expectValidEdges(
  nodes: readonly NodeModel[],
  layout: ReturnType<typeof layoutBST>,
): void {
  const nodeIds = new Set(nodes.map((node) => node.id));
  const positions = new Map(
    layout.positionedNodes.map((node) => [node.id, node]),
  );

  for (const edge of layout.edges) {
    expect(nodeIds.has(edge.fromId)).toBe(true);
    expect(nodeIds.has(edge.toId)).toBe(true);

    const from = positions.get(edge.fromId);
    const to = positions.get(edge.toId);
    expect(from).toBeDefined();
    expect(to).toBeDefined();
    if (!from || !to) {
      continue;
    }

    expect(edge.x1).toBe(from.x);
    expect(edge.y1).toBe(from.y);
    expect(edge.x2).toBe(to.x);
    expect(edge.y2).toBe(to.y);

    expect(edge.x1).toBeGreaterThanOrEqual(0);
    expect(edge.y1).toBeGreaterThanOrEqual(0);
    expect(edge.x2).toBeGreaterThanOrEqual(0);
    expect(edge.y2).toBeGreaterThanOrEqual(0);
    expect(edge.x1).toBeLessThanOrEqual(layout.width);
    expect(edge.y1).toBeLessThanOrEqual(layout.height);
    expect(edge.x2).toBeLessThanOrEqual(layout.width);
    expect(edge.y2).toBeLessThanOrEqual(layout.height);
  }
}

function expectNodesWithinBounds(
  layout: ReturnType<typeof layoutBST>,
): void {
  for (const node of layout.positionedNodes) {
    expect(node.x - layout.nodeRadius).toBeGreaterThanOrEqual(0);
    expect(node.y - layout.nodeRadius).toBeGreaterThanOrEqual(0);
    expect(node.x + layout.nodeRadius).toBeLessThanOrEqual(layout.width);
    expect(node.y + layout.nodeRadius).toBeLessThanOrEqual(layout.height);
  }
}

function expectUniqueX(layout: ReturnType<typeof layoutBST>): void {
  const xs = layout.positionedNodes.map((node) => node.x);
  expect(new Set(xs).size).toBe(xs.length);
}

describe("BST layout — kasus dasar", () => {
  it("menangani tree kosong secara aman", () => {
    const layout = layoutBST([]);

    expect(layout.positionedNodes).toEqual([]);
    expect(layout.edges).toEqual([]);
    expect(layout.width).toBe(0);
    expect(layout.height).toBe(0);
    expect(layout.nodeRadius).toBe(BST_LAYOUT.nodeRadius);
  });

  it("memposisikan satu node pada padding dengan depth 0", () => {
    const nodes = [
      makeNode("bst-1", 10, null, null, "active"),
    ];
    const layout = layoutBST(nodes);

    expect(layout.positionedNodes).toEqual([
      {
        id: "bst-1",
        value: 10,
        status: "active",
        x: BST_LAYOUT.padding,
        y: BST_LAYOUT.padding,
        depth: 0,
      },
    ]);
    expect(layout.edges).toEqual([]);
    expect(layout.width).toBe(BST_LAYOUT.padding * 2);
    expect(layout.height).toBe(BST_LAYOUT.padding * 2);
    expect(layout.nodeRadius).toBe(BST_LAYOUT.nodeRadius);
    expectNodesWithinBounds(layout);
  });

  it("tidak memutasi input nodes", () => {
    const nodes = [
      makeNode("bst-1", 8, "bst-2", "bst-3"),
      makeNode("bst-2", 4),
      makeNode("bst-3", 12),
    ];
    const snapshot = deepSnapshot(nodes);

    layoutBST(nodes);

    expect(nodes).toEqual(snapshot);
  });
});

describe("BST layout — tree seimbang", () => {
  const balancedNodes = [
    makeNode("bst-1", 8, "bst-2", "bst-3"),
    makeNode("bst-2", 4, "bst-4", "bst-5"),
    makeNode("bst-3", 12, "bst-6", "bst-7"),
    makeNode("bst-4", 2),
    makeNode("bst-5", 6),
    makeNode("bst-6", 10),
    makeNode("bst-7", 14),
  ];

  it("menghitung rank in-order untuk x dan depth untuk y", () => {
    const layout = layoutBST(balancedNodes);

    expect(layout.positionedNodes).toHaveLength(7);
    expect(layout.edges).toHaveLength(6);
    expect(layout.positionedNodes.map((node) => node.id)).toEqual(
      balancedNodes.map((node) => node.id),
    );

    const byId = new Map(
      layout.positionedNodes.map((node) => [node.id, node]),
    );
    const inOrderValues = [2, 4, 6, 8, 10, 12, 14];

    inOrderValues.forEach((value, rank) => {
      const positioned = layout.positionedNodes.find(
        (node) => node.value === value,
      );
      expect(positioned).toBeDefined();
      expect(positioned?.x).toBe(
        rank * BST_LAYOUT.horizontalGap + BST_LAYOUT.padding,
      );
    });

    expect(byId.get("bst-1")).toMatchObject({
      depth: 0,
      y: BST_LAYOUT.padding,
    });
    expect(byId.get("bst-2")).toMatchObject({
      depth: 1,
      y: BST_LAYOUT.verticalGap + BST_LAYOUT.padding,
    });
    expect(byId.get("bst-3")).toMatchObject({
      depth: 1,
      y: BST_LAYOUT.verticalGap + BST_LAYOUT.padding,
    });
    expect(byId.get("bst-4")).toMatchObject({
      depth: 2,
      y: 2 * BST_LAYOUT.verticalGap + BST_LAYOUT.padding,
    });
    expect(byId.get("bst-7")).toMatchObject({
      depth: 2,
      y: 2 * BST_LAYOUT.verticalGap + BST_LAYOUT.padding,
    });

    expectUniqueX(layout);
    expectValidEdges(balancedNodes, layout);
    expectNodesWithinBounds(layout);
    expect(layout.width).toBe(
      6 * BST_LAYOUT.horizontalGap + BST_LAYOUT.padding * 2,
    );
    expect(layout.height).toBe(
      2 * BST_LAYOUT.verticalGap + BST_LAYOUT.padding * 2,
    );
  });

  it("setiap edge menghubungkan parent ke anak sesuai leftId/rightId", () => {
    const layout = layoutBST(balancedNodes);
    const pairs = layout.edges.map((edge) => `${edge.fromId}->${edge.toId}`);

    expect(pairs).toEqual([
      "bst-1->bst-2",
      "bst-1->bst-3",
      "bst-2->bst-4",
      "bst-2->bst-5",
      "bst-3->bst-6",
      "bst-3->bst-7",
    ]);
    expectValidEdges(balancedNodes, layout);
  });

  it("mempertahankan value dan status node pada positionedNodes", () => {
    const nodes = [
      makeNode("bst-1", 8, "bst-2", "bst-3", "found"),
      makeNode("bst-2", 4, null, null, "active"),
      makeNode("bst-3", 12, null, null, "error"),
    ];
    const layout = layoutBST(nodes);
    const byId = new Map(
      layout.positionedNodes.map((node) => [node.id, node]),
    );

    expect(byId.get("bst-1")).toMatchObject({
      value: 8,
      status: "found",
    });
    expect(byId.get("bst-2")).toMatchObject({
      value: 4,
      status: "active",
    });
    expect(byId.get("bst-3")).toMatchObject({
      value: 12,
      status: "error",
    });
  });
});

describe("BST layout — tree skewed", () => {
  it("menangani skewed kiri dengan x unik berdasarkan rank in-order", () => {
    const nodes = [
      makeNode("bst-1", 10, "bst-2"),
      makeNode("bst-2", 8, "bst-3"),
      makeNode("bst-3", 6, "bst-4"),
      makeNode("bst-4", 4),
    ];
    const layout = layoutBST(nodes);
    const byId = new Map(
      layout.positionedNodes.map((node) => [node.id, node]),
    );

    expect(layout.positionedNodes).toHaveLength(4);
    expect(layout.edges).toHaveLength(3);
    expectUniqueX(layout);

    // In-order: 4 (rank 0), 6 (rank 1), 8 (rank 2), 10 (rank 3).
    expect(byId.get("bst-4")).toMatchObject({
      depth: 3,
      x: BST_LAYOUT.padding,
      y: 3 * BST_LAYOUT.verticalGap + BST_LAYOUT.padding,
    });
    expect(byId.get("bst-3")).toMatchObject({
      depth: 2,
      x: BST_LAYOUT.horizontalGap + BST_LAYOUT.padding,
    });
    expect(byId.get("bst-2")).toMatchObject({
      depth: 1,
      x: 2 * BST_LAYOUT.horizontalGap + BST_LAYOUT.padding,
    });
    expect(byId.get("bst-1")).toMatchObject({
      depth: 0,
      x: 3 * BST_LAYOUT.horizontalGap + BST_LAYOUT.padding,
      y: BST_LAYOUT.padding,
    });

    expectValidEdges(nodes, layout);
    expectNodesWithinBounds(layout);
  });

  it("menangani skewed kanan dengan x unik berdasarkan rank in-order", () => {
    const nodes = [
      makeNode("bst-1", 1, null, "bst-2"),
      makeNode("bst-2", 2, null, "bst-3"),
      makeNode("bst-3", 3, null, "bst-4"),
      makeNode("bst-4", 4, null, "bst-5"),
      makeNode("bst-5", 5, null, "bst-6"),
    ];
    const layout = layoutBST(nodes);
    const byId = new Map(
      layout.positionedNodes.map((node) => [node.id, node]),
    );

    expect(layout.positionedNodes).toHaveLength(5);
    expect(layout.edges).toHaveLength(4);
    expectUniqueX(layout);

    expect(byId.get("bst-1")).toMatchObject({
      depth: 0,
      x: BST_LAYOUT.padding,
      y: BST_LAYOUT.padding,
    });
    expect(byId.get("bst-2")).toMatchObject({
      depth: 1,
      x: BST_LAYOUT.horizontalGap + BST_LAYOUT.padding,
    });
    expect(byId.get("bst-5")).toMatchObject({
      depth: 4,
      x: 4 * BST_LAYOUT.horizontalGap + BST_LAYOUT.padding,
      y: 4 * BST_LAYOUT.verticalGap + BST_LAYOUT.padding,
    });

    expectValidEdges(nodes, layout);
    expectNodesWithinBounds(layout);
  });

  it("mendukung batas maksimal BST 15 node dan kedalaman 5 edge", () => {
    const nodes = [
      makeNode("bst-1", 8, "bst-2", "bst-3"),
      makeNode("bst-2", 4, "bst-4", "bst-5"),
      makeNode("bst-3", 12, "bst-6", "bst-7"),
      makeNode("bst-4", 2, "bst-8", "bst-9"),
      makeNode("bst-5", 6, "bst-10", "bst-11"),
      makeNode("bst-6", 10, "bst-12", "bst-13"),
      makeNode("bst-7", 14, "bst-14", "bst-15"),
      makeNode("bst-8", 1),
      makeNode("bst-9", 3),
      makeNode("bst-10", 5),
      makeNode("bst-11", 7),
      makeNode("bst-12", 9),
      makeNode("bst-13", 11),
      makeNode("bst-14", 13),
      makeNode("bst-15", 15),
    ];
    const layout = layoutBST(nodes);

    expect(layout.positionedNodes).toHaveLength(15);
    expect(layout.edges).toHaveLength(14);
    expectUniqueX(layout);
    expectValidEdges(nodes, layout);
    expectNodesWithinBounds(layout);
    expect(Math.max(...layout.positionedNodes.map((node) => node.depth))).toBe(3);
  });
});
