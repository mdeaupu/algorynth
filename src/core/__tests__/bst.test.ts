import { describe, expect, it } from "vitest";
import type {
  NodeModel,
  NodeStatus,
  OperationName,
  OperationRequest,
} from "../../models/types";
import { getComplexity } from "../constants";
import { executeBstOperation } from "../engines/bst";

interface NodeSpec {
  readonly id: string;
  readonly value: number;
  readonly leftId?: string | null;
  readonly rightId?: string | null;
  readonly status?: NodeStatus;
}

function makeNode(
  id: string,
  value: number,
  leftId: string | null = null,
  rightId: string | null = null,
  status: NodeStatus = "default",
): NodeModel {
  return { id, value, status, leftId, rightId };
}

function buildTree(specs: readonly NodeSpec[]): NodeModel[] {
  return specs.map((spec) =>
    makeNode(
      spec.id,
      spec.value,
      spec.leftId ?? null,
      spec.rightId ?? null,
      spec.status ?? "default",
    ),
  );
}

function bstRequest(
  operation: OperationName,
  value?: number,
): OperationRequest {
  return value === undefined
    ? { structure: "bst", operation }
    : { structure: "bst", operation, value };
}

function valuesOf(nodes: readonly NodeModel[]): number[] {
  return nodes.map((node) => node.value);
}

function idsOf(nodes: readonly NodeModel[]): string[] {
  return nodes.map((node) => node.id);
}

function statusesOf(nodes: readonly NodeModel[]): NodeStatus[] {
  return nodes.map((node) => node.status);
}

function deepSnapshot<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function assertBstInvariant(nodes: readonly NodeModel[]): void {
  if (nodes.length === 0) {
    return;
  }

  const byId = new Map(nodes.map((node) => [node.id, node]));
  const visited = new Set<string>();

  function check(
    id: string | null | undefined,
    lower: number,
    upper: number,
  ): void {
    if (!id) {
      return;
    }

    const node = byId.get(id);
    expect(node).toBeDefined();
    if (!node) {
      return;
    }

    expect(visited.has(node.id)).toBe(false);
    visited.add(node.id);
    expect(node.value).toBeGreaterThan(lower);
    expect(node.value).toBeLessThan(upper);

    check(node.leftId ?? null, lower, node.value);
    check(node.rightId ?? null, node.value, upper);
  }

  check(nodes[0].id, Number.NEGATIVE_INFINITY, Number.POSITIVE_INFINITY);
  expect(visited.size).toBe(nodes.length);
}

function buildBalancedSeven(): NodeModel[] {
  return buildTree([
    { id: "bst-1", value: 8, leftId: "bst-2", rightId: "bst-3" },
    { id: "bst-2", value: 4, leftId: "bst-4", rightId: "bst-5" },
    { id: "bst-3", value: 12, leftId: "bst-6", rightId: "bst-7" },
    { id: "bst-4", value: 2 },
    { id: "bst-5", value: 6 },
    { id: "bst-6", value: 10 },
    { id: "bst-7", value: 14 },
  ]);
}

function buildBalancedFifteen(): NodeModel[] {
  return buildTree([
    { id: "bst-1", value: 8, leftId: "bst-2", rightId: "bst-3" },
    { id: "bst-2", value: 4, leftId: "bst-4", rightId: "bst-5" },
    { id: "bst-3", value: 12, leftId: "bst-6", rightId: "bst-7" },
    { id: "bst-4", value: 2, leftId: "bst-8", rightId: "bst-9" },
    { id: "bst-5", value: 6, leftId: "bst-10", rightId: "bst-11" },
    { id: "bst-6", value: 10, leftId: "bst-12", rightId: "bst-13" },
    { id: "bst-7", value: 14, leftId: "bst-14", rightId: "bst-15" },
    { id: "bst-8", value: 1 },
    { id: "bst-9", value: 3 },
    { id: "bst-10", value: 5 },
    { id: "bst-11", value: 7 },
    { id: "bst-12", value: 9 },
    { id: "bst-13", value: 11 },
    { id: "bst-14", value: 13 },
    { id: "bst-15", value: 15 },
  ]);
}

function expectLastStepMatchesFinalNodes(
  result: ReturnType<typeof executeBstOperation>["result"],
): void {
  const lastStep = result.steps[result.steps.length - 1];
  expect(lastStep.nodes).toEqual(result.finalNodes);
  expect(lastStep.nodes).not.toBe(result.finalNodes);
  result.finalNodes.forEach((node, index) => {
    expect(lastStep.nodes[index]).not.toBe(node);
  });
}

describe("BST engine — insert", () => {
  it("insert ke BST kosong menjadi root dengan ID bst-1", () => {
    const outcome = executeBstOperation([], bstRequest("insert", 10), 1);
    const result = outcome.result;

    expect(outcome.nextIdCounter).toBe(2);
    expect(result.success).toBe(true);
    expect(result.errorCode).toBeUndefined();
    expect(result.structure).toBe("bst");
    expect(result.operation).toBe("insert");
    expect(result.output).toEqual({ kind: "none" });
    expect(result.message.length).toBeGreaterThan(0);
    expect(result.steps).toHaveLength(2);
    expect(result.steps[0].stepIndex).toBe(0);
    expect(result.steps[0].nodes).toEqual([]);
    expect(result.steps[1].stepIndex).toBe(1);
    expect(result.finalNodes).toEqual([
      {
        id: "bst-1",
        value: 10,
        status: "active",
        leftId: null,
        rightId: null,
      },
    ]);
    expect(result.steps[0].nodes).toEqual([]);
    expectLastStepMatchesFinalNodes(result);
    expect(result.complexity).toEqual(getComplexity("bst", "insert"));
    assertBstInvariant(result.finalNodes);
  });

  it("menyisipkan anak kiri dan kanan dengan ID deterministik serta invariant BST", () => {
    const first = executeBstOperation([], bstRequest("insert", 10), 1);
    const second = executeBstOperation(
      first.result.finalNodes,
      bstRequest("insert", 5),
      2,
    );
    const third = executeBstOperation(
      second.result.finalNodes,
      bstRequest("insert", 15),
      second.nextIdCounter,
    );
    const fourth = executeBstOperation(
      third.result.finalNodes,
      bstRequest("insert", 7),
      third.nextIdCounter,
    );

    expect(first.nextIdCounter).toBe(2);
    expect(second.nextIdCounter).toBe(3);
    expect(third.nextIdCounter).toBe(4);
    expect(fourth.nextIdCounter).toBe(5);
    expect(idsOf(fourth.result.finalNodes)).toEqual([
      "bst-1",
      "bst-2",
      "bst-3",
      "bst-4",
    ]);
    expect(valuesOf(fourth.result.finalNodes)).toEqual([10, 5, 15, 7]);

    const byId = new Map(
      fourth.result.finalNodes.map((node) => [node.id, node]),
    );
    expect(byId.get("bst-1")).toMatchObject({
      leftId: "bst-2",
      rightId: "bst-3",
    });
    expect(byId.get("bst-2")).toMatchObject({
      value: 5,
      leftId: null,
      rightId: "bst-4",
    });
    expect(byId.get("bst-3")).toMatchObject({
      value: 15,
      leftId: null,
      rightId: null,
    });
    expect(byId.get("bst-4")).toMatchObject({
      value: 7,
      status: "active",
      leftId: null,
      rightId: null,
    });

    for (const outcome of [first, second, third, fourth]) {
      const result = outcome.result;
      expect(result.success).toBe(true);
      expect(statusesOf(result.steps[0].nodes).every((s) => s === "default")).toBe(
        true,
      );
      expectLastStepMatchesFinalNodes(result);
      assertBstInvariant(result.finalNodes);
      expect(result.complexity).toEqual(getComplexity("bst", "insert"));
    }
  });

  it("menolak nilai duplikat dengan DUPLICATE_VALUE tanpa mutasi dan steps kosong", () => {
    const nodes = buildBalancedSeven();
    const snapshot = deepSnapshot(nodes);
    const outcome = executeBstOperation(
      nodes,
      bstRequest("insert", 6),
      8,
    );
    const result = outcome.result;

    expect(outcome.nextIdCounter).toBe(8);
    expect(result.success).toBe(false);
    expect(result.errorCode).toBe("DUPLICATE_VALUE");
    expect(result.output).toEqual({ kind: "none" });
    expect(result.steps).toEqual([]);
    expect(result.finalNodes).toEqual(nodes);
    expect(result.finalNodes).not.toBe(nodes);
    expect(result.finalNodes[0]).not.toBe(nodes[0]);
    expect(result.complexity).toEqual(getComplexity("bst", "insert"));
    expect(nodes).toEqual(snapshot);
  });

  it("menolak insert saat kapasitas 15 node penuh dengan CAPACITY_EXCEEDED", () => {
    const nodes = buildBalancedFifteen();
    const snapshot = deepSnapshot(nodes);
    const outcome = executeBstOperation(
      nodes,
      bstRequest("insert", 99),
      16,
    );
    const result = outcome.result;

    expect(outcome.nextIdCounter).toBe(16);
    expect(result.success).toBe(false);
    expect(result.errorCode).toBe("CAPACITY_EXCEEDED");
    expect(result.output).toEqual({ kind: "none" });
    expect(result.steps).toEqual([]);
    expect(result.finalNodes).toEqual(nodes);
    expect(result.finalNodes).not.toBe(nodes);
    expect(result.finalNodes[0]).not.toBe(nodes[0]);
    expect(result.complexity).toEqual(getComplexity("bst", "insert"));
    expect(nodes).toEqual(snapshot);
  });

  it("memeriksa duplikat sebelum kapasitas sesuai BR-DSV-06.4", () => {
    const nodes = buildBalancedFifteen();
    const result = executeBstOperation(
      nodes,
      bstRequest("insert", 8),
      16,
    ).result;

    expect(result.success).toBe(false);
    expect(result.errorCode).toBe("DUPLICATE_VALUE");
    expect(result.steps).toEqual([]);
  });

  it("menolak node ke-7 pada rantai skewed dengan DEPTH_LIMIT_EXCEEDED", () => {
    const skewed = buildTree([
      { id: "bst-1", value: 1, rightId: "bst-2" },
      { id: "bst-2", value: 2, rightId: "bst-3" },
      { id: "bst-3", value: 3, rightId: "bst-4" },
      { id: "bst-4", value: 4, rightId: "bst-5" },
      { id: "bst-5", value: 5, rightId: "bst-6" },
      { id: "bst-6", value: 6 },
    ]);
    const snapshot = deepSnapshot(skewed);
    const outcome = executeBstOperation(
      skewed,
      bstRequest("insert", 7),
      7,
    );
    const result = outcome.result;

    expect(outcome.nextIdCounter).toBe(7);
    expect(result.success).toBe(false);
    expect(result.errorCode).toBe("DEPTH_LIMIT_EXCEEDED");
    expect(result.output).toEqual({ kind: "none" });
    expect(result.steps).toEqual([]);
    expect(result.finalNodes).toEqual(skewed);
    expect(result.finalNodes).not.toBe(skewed);
    expect(result.finalNodes[0]).not.toBe(skewed[0]);
    expect(result.complexity).toEqual(getComplexity("bst", "insert"));
    expect(skewed).toEqual(snapshot);
  });

  it("menolak node ke-7 pada rantai skewed kiri dengan DEPTH_LIMIT_EXCEEDED", () => {
    const skewed = buildTree([
      { id: "bst-1", value: 10, leftId: "bst-2" },
      { id: "bst-2", value: 9, leftId: "bst-3" },
      { id: "bst-3", value: 8, leftId: "bst-4" },
      { id: "bst-4", value: 7, leftId: "bst-5" },
      { id: "bst-5", value: 6, leftId: "bst-6" },
      { id: "bst-6", value: 5 },
    ]);
    const result = executeBstOperation(
      skewed,
      bstRequest("insert", 4),
      7,
    ).result;

    expect(result.success).toBe(false);
    expect(result.errorCode).toBe("DEPTH_LIMIT_EXCEEDED");
    expect(result.steps).toEqual([]);
    expect(result.finalNodes).toEqual(skewed);
  });

  it("menolak nilai insert tidak valid dengan INVALID_VALUE tanpa mutasi", () => {
    const nodes = buildBalancedSeven();
    const snapshot = deepSnapshot(nodes);
    const invalidRequests: OperationRequest[] = [
      { structure: "bst", operation: "insert" },
      { structure: "bst", operation: "insert", value: 1.5 },
      { structure: "bst", operation: "insert", value: 1000 },
      { structure: "bst", operation: "insert", value: -1000 },
      { structure: "bst", operation: "insert", value: Number.NaN },
      {
        structure: "bst",
        operation: "insert",
        value: Number.POSITIVE_INFINITY,
      },
    ];

    for (const request of invalidRequests) {
      const outcome = executeBstOperation(nodes, request, 8);
      const result = outcome.result;

      expect(outcome.nextIdCounter).toBe(8);
      expect(result.success).toBe(false);
      expect(result.errorCode).toBe("INVALID_VALUE");
      expect(result.output).toEqual({ kind: "none" });
      expect(result.steps).toEqual([]);
      expect(result.finalNodes).toEqual(nodes);
      expect(result.finalNodes).not.toBe(nodes);
      expect(result.complexity).toEqual(getComplexity("bst", "insert"));
      expect(nodes).toEqual(snapshot);
    }
  });

  it("menormalisasi nilai -0 menjadi 0 saat insert", () => {
    const result = executeBstOperation(
      [],
      bstRequest("insert", -0),
      1,
    ).result;

    expect(result.success).toBe(true);
    expect(Object.is(result.finalNodes[0].value, 0)).toBe(true);
  });
});

describe("BST engine — search", () => {
  it("menemukan nilai dan menandai node target sebagai found", () => {
    const nodes = buildBalancedSeven();
    const snapshot = deepSnapshot(nodes);
    const outcome = executeBstOperation(
      nodes,
      bstRequest("search", 6),
      8,
    );
    const result = outcome.result;

    expect(outcome.nextIdCounter).toBe(8);
    expect(result.success).toBe(true);
    expect(result.errorCode).toBeUndefined();
    expect(result.output).toEqual({ kind: "value", value: 6 });
    expect(result.finalNodes.map((node) => node.id)).toEqual(idsOf(nodes));
    expect(result.finalNodes.find((node) => node.id === "bst-5")?.status).toBe(
      "found",
    );
    expect(
      result.finalNodes
        .filter((node) => node.id !== "bst-5")
        .every((node) => node.status === "default"),
    ).toBe(true);
    expect(result.steps.map((step) => step.stepIndex)).toEqual(
      result.steps.map((_, index) => index),
    );
    expect(result.steps).toHaveLength(4);
    expect(result.steps[0].nodes.every((node) => node.status === "default")).toBe(
      true,
    );
    expect(statusesOf(result.steps[1].nodes)).toEqual([
      "highlight",
      "default",
      "default",
      "default",
      "default",
      "default",
      "default",
    ]);
    expect(statusesOf(result.steps[3].nodes)).toEqual([
      "default",
      "default",
      "default",
      "default",
      "found",
      "default",
      "default",
    ]);
    expectLastStepMatchesFinalNodes(result);
    expect(result.complexity).toEqual(getComplexity("bst", "search"));
    expect(nodes).toEqual(snapshot);
  });

  it("menemukan nilai root pada langkah pertama setelah state awal", () => {
    const result = executeBstOperation(
      buildBalancedSeven(),
      bstRequest("search", 8),
      8,
    ).result;

    expect(result.success).toBe(true);
    expect(result.output).toEqual({ kind: "value", value: 8 });
    expect(result.steps).toHaveLength(2);
    expect(result.steps[1].nodes[0].status).toBe("found");
    expectLastStepMatchesFinalNodes(result);
  });

  it("mengembalikan VALUE_NOT_FOUND dengan steps penelusuran tanpa mutasi", () => {
    const nodes = buildBalancedSeven();
    const snapshot = deepSnapshot(nodes);
    const outcome = executeBstOperation(
      nodes,
      bstRequest("search", 7),
      8,
    );
    const result = outcome.result;

    expect(outcome.nextIdCounter).toBe(8);
    expect(result.success).toBe(false);
    expect(result.errorCode).toBe("VALUE_NOT_FOUND");
    expect(result.output).toEqual({ kind: "none" });
    expect(result.steps).toHaveLength(4);
    expect(result.steps.map((step) => step.stepIndex)).toEqual([0, 1, 2, 3]);
    expect(result.steps[0].nodes.every((node) => node.status === "default")).toBe(
      true,
    );
    expect(statusesOf(result.steps[1].nodes)[0]).toBe("highlight");
    expect(statusesOf(result.steps[2].nodes)[1]).toBe("highlight");
    expect(statusesOf(result.steps[3].nodes)[4]).toBe("highlight");
    expect(result.steps[3].description).toContain("null");
    expect(result.finalNodes).toEqual(nodes);
    expect(result.finalNodes).not.toBe(nodes);
    expect(result.finalNodes[0]).not.toBe(nodes[0]);
    expect(result.complexity).toEqual(getComplexity("bst", "search"));
    expect(nodes).toEqual(snapshot);
  });

  it("menangani search pada BST kosong dengan step informatif", () => {
    const outcome = executeBstOperation([], bstRequest("search", 10), 3);
    const result = outcome.result;

    expect(outcome.nextIdCounter).toBe(3);
    expect(result.success).toBe(false);
    expect(result.errorCode).toBe("VALUE_NOT_FOUND");
    expect(result.output).toEqual({ kind: "none" });
    expect(result.steps.length).toBeGreaterThanOrEqual(1);
    expect(result.steps[0].stepIndex).toBe(0);
    expect(result.steps[0].nodes).toEqual([]);
    expect(result.steps[result.steps.length - 1].description).toContain(
      "kosong",
    );
    expect(result.finalNodes).toEqual([]);
    expect(result.complexity).toEqual(getComplexity("bst", "search"));
  });

  it("menolak nilai search tidak valid dengan INVALID_VALUE", () => {
    const result = executeBstOperation(
      buildBalancedSeven(),
      bstRequest("search", 2.5),
      8,
    ).result;

    expect(result.success).toBe(false);
    expect(result.errorCode).toBe("INVALID_VALUE");
    expect(result.steps).toEqual([]);
  });
});

describe("BST engine — delete", () => {
  it("menghapus node daun dan memutus pointer parent", () => {
    const nodes = buildBalancedSeven();
    const snapshot = deepSnapshot(nodes);
    const outcome = executeBstOperation(
      nodes,
      bstRequest("delete", 2),
      8,
    );
    const result = outcome.result;

    expect(outcome.nextIdCounter).toBe(8);
    expect(result.success).toBe(true);
    expect(result.output).toEqual({ kind: "value", value: 2 });
    expect(idsOf(result.finalNodes)).toEqual([
      "bst-1",
      "bst-2",
      "bst-3",
      "bst-5",
      "bst-6",
      "bst-7",
    ]);
    const parent = result.finalNodes.find((node) => node.id === "bst-2");
    expect(parent?.leftId).toBeNull();
    expect(result.steps[0].nodes.every((node) => node.status === "default")).toBe(
      true,
    );
    expectLastStepMatchesFinalNodes(result);
    expect(result.complexity).toEqual(getComplexity("bst", "delete"));
    assertBstInvariant(result.finalNodes);
    expect(nodes).toEqual(snapshot);
  });

  it("menghapus satu-satunya node root sehingga BST kosong", () => {
    const nodes = buildTree([{ id: "bst-1", value: 7 }]);
    const result = executeBstOperation(
      nodes,
      bstRequest("delete", 7),
      2,
    ).result;

    expect(result.success).toBe(true);
    expect(result.output).toEqual({ kind: "value", value: 7 });
    expect(result.finalNodes).toEqual([]);
    expect(result.steps[result.steps.length - 1].nodes).toEqual([]);
    expectLastStepMatchesFinalNodes(result);
    assertBstInvariant(result.finalNodes);
  });

  it("menghapus node dengan satu anak kiri dan menyambungkan parent ke anak", () => {
    const nodes = buildTree([
      { id: "bst-1", value: 8, leftId: "bst-2", rightId: "bst-3" },
      { id: "bst-2", value: 4, leftId: "bst-4" },
      { id: "bst-3", value: 12 },
      { id: "bst-4", value: 2 },
    ]);
    const result = executeBstOperation(
      nodes,
      bstRequest("delete", 4),
      5,
    ).result;

    expect(result.success).toBe(true);
    expect(result.output).toEqual({ kind: "value", value: 4 });
    expect(idsOf(result.finalNodes)).toEqual(["bst-1", "bst-3", "bst-4"]);
    expect(
      result.finalNodes.find((node) => node.id === "bst-1")?.leftId,
    ).toBe("bst-4");
    expectLastStepMatchesFinalNodes(result);
    assertBstInvariant(result.finalNodes);
  });

  it("menghapus node dengan satu anak kanan dan menyambungkan parent ke anak", () => {
    const nodes = buildTree([
      { id: "bst-1", value: 8, leftId: "bst-2", rightId: "bst-3" },
      { id: "bst-2", value: 4 },
      { id: "bst-3", value: 12, rightId: "bst-4" },
      { id: "bst-4", value: 14 },
    ]);
    const result = executeBstOperation(
      nodes,
      bstRequest("delete", 12),
      5,
    ).result;

    expect(result.success).toBe(true);
    expect(result.output).toEqual({ kind: "value", value: 12 });
    expect(idsOf(result.finalNodes)).toEqual(["bst-1", "bst-2", "bst-4"]);
    expect(
      result.finalNodes.find((node) => node.id === "bst-1")?.rightId,
    ).toBe("bst-4");
    expectLastStepMatchesFinalNodes(result);
    assertBstInvariant(result.finalNodes);
  });

  it("menghapus root dengan satu anak kanan dan menjadikan anak sebagai root baru", () => {
    const nodes = buildTree([
      { id: "bst-1", value: 8, rightId: "bst-2" },
      { id: "bst-2", value: 12, rightId: "bst-3" },
      { id: "bst-3", value: 14 },
    ]);
    const result = executeBstOperation(
      nodes,
      bstRequest("delete", 8),
      4,
    ).result;

    expect(result.success).toBe(true);
    expect(result.output).toEqual({ kind: "value", value: 8 });
    expect(idsOf(result.finalNodes)).toEqual(["bst-2", "bst-3"]);
    expect(result.finalNodes[0]).toMatchObject({
      id: "bst-2",
      value: 12,
      rightId: "bst-3",
    });
    expect(result.steps[0].nodes[0].id).toBe("bst-1");
    expectLastStepMatchesFinalNodes(result);
    assertBstInvariant(result.finalNodes);
  });

  it("menghapus root dengan satu anak kiri dan menjadikan anak sebagai root baru", () => {
    const nodes = buildTree([
      { id: "bst-1", value: 8, leftId: "bst-2" },
      { id: "bst-2", value: 4, leftId: "bst-3" },
      { id: "bst-3", value: 2 },
    ]);
    const result = executeBstOperation(
      nodes,
      bstRequest("delete", 8),
      4,
    ).result;

    expect(result.success).toBe(true);
    expect(result.output).toEqual({ kind: "value", value: 8 });
    expect(idsOf(result.finalNodes)).toEqual(["bst-2", "bst-3"]);
    expect(result.finalNodes[0]).toMatchObject({
      id: "bst-2",
      value: 4,
      leftId: "bst-3",
    });
    expectLastStepMatchesFinalNodes(result);
    assertBstInvariant(result.finalNodes);
  });

  it("menghapus node dengan dua anak memakai copy-successor atomik pada root", () => {
    const nodes = buildTree([
      { id: "bst-1", value: 8, leftId: "bst-2", rightId: "bst-3" },
      { id: "bst-2", value: 4, leftId: "bst-4", rightId: "bst-5" },
      { id: "bst-3", value: 12, leftId: "bst-6", rightId: "bst-7" },
      { id: "bst-4", value: 2 },
      { id: "bst-5", value: 6 },
      { id: "bst-6", value: 10 },
      { id: "bst-7", value: 14 },
    ]);
    const result = executeBstOperation(
      nodes,
      bstRequest("delete", 8),
      8,
    ).result;

    expect(result.success).toBe(true);
    expect(result.output).toEqual({ kind: "value", value: 8 });
    expect(idsOf(result.finalNodes)).toEqual([
      "bst-1",
      "bst-2",
      "bst-3",
      "bst-4",
      "bst-5",
      "bst-7",
    ]);
    expect(result.finalNodes[0]).toMatchObject({
      id: "bst-1",
      value: 10,
      leftId: "bst-2",
      rightId: "bst-3",
    });
    expect(
      result.finalNodes.find((node) => node.id === "bst-3")?.leftId,
    ).toBeNull();
    expect(result.finalNodes.some((node) => node.id === "bst-6")).toBe(false);
    expect(valuesOf(result.finalNodes)).toEqual([10, 4, 12, 2, 6, 14]);

    for (const step of result.steps) {
      const values = valuesOf(step.nodes);
      expect(new Set(values).size).toBe(values.length);
    }
    expectLastStepMatchesFinalNodes(result);
    assertBstInvariant(result.finalNodes);
    expect(result.complexity).toEqual(getComplexity("bst", "delete"));
  });

  it("copy-successor atomik memindahkan anak kanan successor dengan benar", () => {
    const nodes = buildTree([
      { id: "bst-1", value: 8, leftId: "bst-2", rightId: "bst-3" },
      { id: "bst-2", value: 4 },
      { id: "bst-3", value: 20, leftId: "bst-4" },
      { id: "bst-4", value: 12, leftId: "bst-5" },
      { id: "bst-5", value: 10, rightId: "bst-6" },
      { id: "bst-6", value: 11 },
    ]);
    const result = executeBstOperation(
      nodes,
      bstRequest("delete", 8),
      7,
    ).result;

    expect(result.success).toBe(true);
    expect(result.output).toEqual({ kind: "value", value: 8 });
    expect(idsOf(result.finalNodes)).toEqual([
      "bst-1",
      "bst-2",
      "bst-3",
      "bst-4",
      "bst-6",
    ]);
    expect(result.finalNodes[0]).toMatchObject({
      id: "bst-1",
      value: 10,
      rightId: "bst-3",
    });
    expect(
      result.finalNodes.find((node) => node.id === "bst-4")?.leftId,
    ).toBe("bst-6");
    expect(result.finalNodes.some((node) => node.id === "bst-5")).toBe(false);

    for (const step of result.steps) {
      const values = valuesOf(step.nodes);
      expect(new Set(values).size).toBe(values.length);
    }
    expectLastStepMatchesFinalNodes(result);
    assertBstInvariant(result.finalNodes);
  });

  it("menghapus node non-root dengan dua anak dan successor berupa anak kanan langsung", () => {
    const nodes = buildTree([
      { id: "bst-1", value: 8, leftId: "bst-2", rightId: "bst-3" },
      { id: "bst-2", value: 4, leftId: "bst-4", rightId: "bst-5" },
      { id: "bst-3", value: 12, leftId: "bst-6", rightId: "bst-7" },
      { id: "bst-4", value: 2 },
      { id: "bst-5", value: 6 },
      { id: "bst-6", value: 10 },
      { id: "bst-7", value: 14 },
    ]);
    const result = executeBstOperation(
      nodes,
      bstRequest("delete", 12),
      8,
    ).result;

    expect(result.success).toBe(true);
    expect(result.output).toEqual({ kind: "value", value: 12 });
    expect(idsOf(result.finalNodes)).toEqual([
      "bst-1",
      "bst-2",
      "bst-3",
      "bst-4",
      "bst-5",
      "bst-6",
    ]);
    expect(result.finalNodes.find((node) => node.id === "bst-3")).toMatchObject(
      {
        value: 14,
        leftId: "bst-6",
        rightId: null,
      },
    );
    expect(
      result.finalNodes.find((node) => node.id === "bst-1")?.rightId,
    ).toBe("bst-3");
    expect(result.finalNodes.some((node) => node.id === "bst-7")).toBe(false);

    for (const step of result.steps) {
      const values = valuesOf(step.nodes);
      expect(new Set(values).size).toBe(values.length);
    }
    expectLastStepMatchesFinalNodes(result);
    assertBstInvariant(result.finalNodes);
  });

  it("mengembalikan VALUE_NOT_FOUND dengan steps penelusuran tanpa mutasi", () => {
    const nodes = buildBalancedSeven();
    const snapshot = deepSnapshot(nodes);
    const outcome = executeBstOperation(
      nodes,
      bstRequest("delete", 7),
      8,
    );
    const result = outcome.result;

    expect(outcome.nextIdCounter).toBe(8);
    expect(result.success).toBe(false);
    expect(result.errorCode).toBe("VALUE_NOT_FOUND");
    expect(result.output).toEqual({ kind: "none" });
    expect(result.steps).toHaveLength(4);
    expect(result.steps[0].nodes.every((node) => node.status === "default")).toBe(
      true,
    );
    expect(result.steps[3].description).toContain("null");
    expect(result.finalNodes).toEqual(nodes);
    expect(result.finalNodes).not.toBe(nodes);
    expect(result.finalNodes[0]).not.toBe(nodes[0]);
    expect(result.complexity).toEqual(getComplexity("bst", "delete"));
    expect(nodes).toEqual(snapshot);
  });

  it("menangani delete pada BST kosong dengan step informatif", () => {
    const result = executeBstOperation(
      [],
      bstRequest("delete", 10),
      3,
    ).result;

    expect(result.success).toBe(false);
    expect(result.errorCode).toBe("VALUE_NOT_FOUND");
    expect(result.output).toEqual({ kind: "none" });
    expect(result.steps.length).toBeGreaterThanOrEqual(1);
    expect(result.steps[0].nodes).toEqual([]);
    expect(result.steps[result.steps.length - 1].description).toContain(
      "kosong",
    );
    expect(result.finalNodes).toEqual([]);
    expect(result.complexity).toEqual(getComplexity("bst", "delete"));
  });

  it("menolak nilai delete tidak valid dengan INVALID_VALUE", () => {
    const result = executeBstOperation(
      buildBalancedSeven(),
      bstRequest("delete", 1.2),
      8,
    ).result;

    expect(result.success).toBe(false);
    expect(result.errorCode).toBe("INVALID_VALUE");
    expect(result.steps).toEqual([]);
  });
});

describe("BST engine — traversal inOrder, preOrder, postOrder", () => {
  it("inOrder menghasilkan urutan nilai terurut dan outputSoFar bertahap", () => {
    const nodes = buildBalancedSeven();
    const snapshot = deepSnapshot(nodes);
    const outcome = executeBstOperation(
      nodes,
      bstRequest("inOrder"),
      8,
    );
    const result = outcome.result;

    expect(outcome.nextIdCounter).toBe(8);
    expect(result.success).toBe(true);
    expect(result.errorCode).toBeUndefined();
    expect(result.output).toEqual({
      kind: "values",
      values: [2, 4, 6, 8, 10, 12, 14],
    });
    expect(result.finalNodes).toEqual(nodes);
    expect(result.finalNodes).not.toBe(nodes);
    expect(result.finalNodes[0]).not.toBe(nodes[0]);
    expect(result.steps[0].nodes.every((node) => node.status === "default")).toBe(
      true,
    );
    expect(result.steps[0].outputSoFar).toEqual([]);
    expect(result.steps).toHaveLength(9);
    expect(result.steps[1].outputSoFar).toEqual([2]);
    expect(result.steps[2].outputSoFar).toEqual([2, 4]);
    expect(result.steps[7].outputSoFar).toEqual([2, 4, 6, 8, 10, 12, 14]);
    expect(result.steps[8].outputSoFar).toEqual([2, 4, 6, 8, 10, 12, 14]);
    expect(result.steps[8].nodes.every((node) => node.status === "default")).toBe(
      true,
    );
    expectLastStepMatchesFinalNodes(result);
    expect(result.complexity).toEqual(getComplexity("bst", "inOrder"));
    expect(nodes).toEqual(snapshot);
  });

  it("preOrder menghasilkan urutan root-kiri-kanan", () => {
    const nodes = buildBalancedSeven();
    const result = executeBstOperation(
      nodes,
      bstRequest("preOrder"),
      8,
    ).result;

    expect(result.success).toBe(true);
    expect(result.output).toEqual({
      kind: "values",
      values: [8, 4, 2, 6, 12, 10, 14],
    });
    expect(result.finalNodes).toEqual(nodes);
    expect(result.steps[0].nodes.every((node) => node.status === "default")).toBe(
      true,
    );
    expect(result.steps[result.steps.length - 1].outputSoFar).toEqual([
      8, 4, 2, 6, 12, 10, 14,
    ]);
    expectLastStepMatchesFinalNodes(result);
    expect(result.complexity).toEqual(getComplexity("bst", "preOrder"));
  });

  it("postOrder menghasilkan urutan kiri-kanan-root", () => {
    const nodes = buildBalancedSeven();
    const result = executeBstOperation(
      nodes,
      bstRequest("postOrder"),
      8,
    ).result;

    expect(result.success).toBe(true);
    expect(result.output).toEqual({
      kind: "values",
      values: [2, 6, 4, 10, 14, 12, 8],
    });
    expect(result.finalNodes).toEqual(nodes);
    expect(result.steps[0].nodes.every((node) => node.status === "default")).toBe(
      true,
    );
    expect(result.steps[result.steps.length - 1].outputSoFar).toEqual([
      2, 6, 4, 10, 14, 12, 8,
    ]);
    expectLastStepMatchesFinalNodes(result);
    expect(result.complexity).toEqual(getComplexity("bst", "postOrder"));
  });

  it("traversal pada BST kosong tetap sukses dengan step informatif", () => {
    for (const operation of [
      "inOrder",
      "preOrder",
      "postOrder",
    ] as const) {
      const outcome = executeBstOperation([], bstRequest(operation), 1);
      const result = outcome.result;

      expect(outcome.nextIdCounter).toBe(1);
      expect(result.success).toBe(true);
      expect(result.errorCode).toBeUndefined();
      expect(result.output).toEqual({ kind: "values", values: [] });
      expect(result.steps).toHaveLength(1);
      expect(result.steps[0].stepIndex).toBe(0);
      expect(result.steps[0].nodes).toEqual([]);
      expect(result.steps[0].outputSoFar).toEqual([]);
      expect(result.steps[0].description).toContain("kosong");
      expect(result.finalNodes).toEqual([]);
      expect(result.complexity).toEqual(getComplexity("bst", operation));
    }
  });

  it("traversal tidak membutuhkan parameter value", () => {
    const result = executeBstOperation(
      buildBalancedSeven(),
      { structure: "bst", operation: "inOrder", value: 999 },
      8,
    ).result;

    expect(result.success).toBe(true);
    expect(result.output).toEqual({
      kind: "values",
      values: [2, 4, 6, 8, 10, 12, 14],
    });
  });
});

describe("BST engine — invariant, ID, immutability, dan complexity", () => {
  it("menjaga invariant BST setelah urutan insert dan delete, serta ID tidak dipakai ulang", () => {
    let nodes: readonly NodeModel[] = [];
    let counter = 1;

    const insertValues = [8, 4, 12, 2, 6, 10, 14];
    for (const value of insertValues) {
      const outcome = executeBstOperation(
        nodes,
        bstRequest("insert", value),
        counter,
      );
      expect(outcome.result.success).toBe(true);
      nodes = outcome.result.finalNodes;
      counter = outcome.nextIdCounter;
      assertBstInvariant(nodes);
    }

    expect(counter).toBe(8);
    expect(idsOf(nodes)).toEqual([
      "bst-1",
      "bst-2",
      "bst-3",
      "bst-4",
      "bst-5",
      "bst-6",
      "bst-7",
    ]);

    const deleted = executeBstOperation(nodes, bstRequest("delete", 4), counter);
    expect(deleted.result.success).toBe(true);
    expect(deleted.nextIdCounter).toBe(8);
    nodes = deleted.result.finalNodes;
    assertBstInvariant(nodes);
    expect(idsOf(nodes)).toEqual([
      "bst-1",
      "bst-2",
      "bst-3",
      "bst-4",
      "bst-6",
      "bst-7",
    ]);
    expect(
      nodes.find((node) => node.id === "bst-2")?.value,
    ).toBe(6);

    const afterDelete = executeBstOperation(
      deleted.result.finalNodes,
      bstRequest("insert", 5),
      deleted.nextIdCounter,
    );
    expect(afterDelete.result.success).toBe(true);
    expect(afterDelete.nextIdCounter).toBe(9);
    expect(
      afterDelete.result.finalNodes.find((node) => node.id === "bst-8"),
    ).toMatchObject({ value: 5, leftId: null, rightId: null });
    assertBstInvariant(afterDelete.result.finalNodes);
  });

  it("tidak menaikkan counter pada operasi gagal dan search/traversal", () => {
    const nodes = buildBalancedSeven();

    const failedInsert = executeBstOperation(
      nodes,
      bstRequest("insert", 4),
      8,
    );
    expect(failedInsert.result.errorCode).toBe("DUPLICATE_VALUE");
    expect(failedInsert.nextIdCounter).toBe(8);

    const failedSearch = executeBstOperation(
      nodes,
      bstRequest("search", 99),
      8,
    );
    expect(failedSearch.result.errorCode).toBe("VALUE_NOT_FOUND");
    expect(failedSearch.nextIdCounter).toBe(8);

    const foundSearch = executeBstOperation(
      nodes,
      bstRequest("search", 8),
      8,
    );
    expect(foundSearch.result.success).toBe(true);
    expect(foundSearch.nextIdCounter).toBe(8);

    const traversal = executeBstOperation(
      nodes,
      bstRequest("inOrder"),
      8,
    );
    expect(traversal.result.success).toBe(true);
    expect(traversal.nextIdCounter).toBe(8);

    const deleted = executeBstOperation(
      nodes,
      bstRequest("delete", 2),
      8,
    );
    expect(deleted.result.success).toBe(true);
    expect(deleted.nextIdCounter).toBe(8);
  });

  it("snapshot immutable, tidak berbagi referensi, dan input tidak termutasi", () => {
    const initialNodes = buildTree([
      { id: "bst-1", value: 10, leftId: "bst-2", rightId: "bst-3", status: "highlight" },
      { id: "bst-2", value: 5, status: "found" },
      { id: "bst-3", value: 15, status: "error" },
    ]);
    const initialSnapshot = deepSnapshot(initialNodes);

    const first = executeBstOperation(
      initialNodes,
      bstRequest("delete", 5),
      4,
    );
    expect(initialNodes).toEqual(initialSnapshot);
    expect(first.result.steps[0].nodes.map((node) => node.status)).toEqual([
      "default",
      "default",
      "default",
    ]);

    const firstSnapshot = deepSnapshot(first.result);

    const second = executeBstOperation(
      first.result.finalNodes,
      bstRequest("insert", 12),
      first.nextIdCounter,
    );
    const third = executeBstOperation(
      first.result.finalNodes,
      bstRequest("search", 15),
      first.nextIdCounter,
    );

    expect(first.result).toEqual(firstSnapshot);
    expect(first.result.steps[0].nodes).not.toBe(first.result.steps[1].nodes);
    expect(first.result.steps[0].nodes[0]).not.toBe(
      first.result.steps[1].nodes[0],
    );
    expect(first.result.steps[1].nodes).not.toBe(first.result.finalNodes);
    expect(first.result.steps[1].nodes[0]).not.toBe(
      first.result.finalNodes[0],
    );
    expect(first.result.finalNodes[0]).not.toBe(initialNodes[0]);
    expect(second.result.finalNodes[0]).not.toBe(
      first.result.finalNodes[0],
    );
    expect(third.result.steps[0].nodes[0]).not.toBe(
      first.result.finalNodes[0],
    );
    expect(third.result.finalNodes[0]).not.toBe(
      first.result.finalNodes[0],
    );

    initialNodes[0] = makeNode("bst-1", 999, null, null, "error");
    initialNodes.push(makeNode("bst-extra", 777));
    expect(first.result.steps[0].nodes[0].value).toBe(10);
    expect(first.result.finalNodes.map((node) => node.value)).toEqual([10, 15]);
    expect(second.result.finalNodes.map((node) => node.value)).toEqual([
      10,
      15,
      12,
    ]);
    expect(third.result.finalNodes.map((node) => node.value)).toEqual([
      10,
      15,
    ]);
  });

  it("steps[0] selalu default dan complexity sesuai untuk semua operasi sukses maupun VALUE_NOT_FOUND", () => {
    const startNodes = buildTree([
      { id: "bst-1", value: 8, leftId: "bst-2", rightId: "bst-3" },
      { id: "bst-2", value: 4 },
      { id: "bst-3", value: 12 },
    ]);

    const cases: Array<{
      readonly request: OperationRequest;
      readonly success: boolean;
    }> = [
      { request: bstRequest("insert", 6), success: true },
      { request: bstRequest("search", 4), success: true },
      { request: bstRequest("search", 99), success: false },
      { request: bstRequest("delete", 4), success: true },
      { request: bstRequest("delete", 99), success: false },
      { request: bstRequest("inOrder"), success: true },
      { request: bstRequest("preOrder"), success: true },
      { request: bstRequest("postOrder"), success: true },
    ];

    for (const { request, success } of cases) {
      const result = executeBstOperation(startNodes, request, 4).result;

      expect(result.success).toBe(success);
      expect(result.complexity).toEqual(
        getComplexity("bst", request.operation),
      );
      expect(result.complexity.operation).toBe(request.operation);
      expect(result.steps.length).toBeGreaterThan(0);
      expect(result.steps[0].stepIndex).toBe(0);
      expect(
        result.steps[0].nodes.every((node) => node.status === "default"),
      ).toBe(true);
    }
  });

  it("menolak operasi yang tidak didukung untuk BST tanpa mutasi", () => {
    const nodes = buildBalancedSeven();
    const snapshot = deepSnapshot(nodes);
    const unsupported: OperationRequest[] = [
      { structure: "bst", operation: "push", value: 5 },
      { structure: "bst", operation: "pop" },
      { structure: "bst", operation: "enqueue", value: 5 },
      { structure: "bst", operation: "dequeue" },
      { structure: "bst", operation: "insertHead", value: 5 },
      { structure: "stack", operation: "insert", value: 5 },
      { structure: "linked-list", operation: "inOrder" },
    ];

    for (const request of unsupported) {
      const outcome = executeBstOperation(nodes, request, 8);
      const result = outcome.result;

      expect(result.success).toBe(false);
      expect(result.errorCode).toBe("UNSUPPORTED_OPERATION");
      expect(result.output).toEqual({ kind: "none" });
      expect(result.steps).toEqual([]);
      expect(result.finalNodes).toEqual(nodes);
      expect(result.finalNodes).not.toBe(nodes);
      expect(outcome.nextIdCounter).toBe(8);
      expect(result.message.length).toBeGreaterThan(0);
      expect(nodes).toEqual(snapshot);
    }
  });
});
