import { describe, expect, it } from "vitest";
import type {
  NodeModel,
  OperationName,
  OperationRequest,
} from "../../models/types";
import { getComplexity } from "../constants";
import { executeLinkedListOperation } from "../engines/linkedList";

interface NodeSpec {
  readonly id: string;
  readonly value: number;
  readonly status?: NodeModel["status"];
}

function buildList(specs: readonly NodeSpec[]): NodeModel[] {
  return specs.map((spec, index) => ({
    id: spec.id,
    value: spec.value,
    status: spec.status ?? "default",
    nextId: index < specs.length - 1 ? specs[index + 1].id : null,
  }));
}

function makeNode(
  id: string,
  value: number,
  nextId: string | null = null,
  status: NodeModel["status"] = "default",
): NodeModel {
  return { id, value, status, nextId };
}

function linkedListRequest(
  operation: OperationName,
  value?: number,
): OperationRequest {
  return value === undefined
    ? { structure: "linked-list", operation }
    : { structure: "linked-list", operation, value };
}

function valuesOf(nodes: readonly NodeModel[]): number[] {
  return nodes.map((node) => node.value);
}

function idsOf(nodes: readonly NodeModel[]): string[] {
  return nodes.map((node) => node.id);
}

function statusesOf(nodes: readonly NodeModel[]): string[] {
  return nodes.map((node) => node.status);
}

function expectPointerInvariant(nodes: readonly NodeModel[]): void {
  expect(new Set(idsOf(nodes)).size).toBe(nodes.length);
  nodes.forEach((node, index) => {
    expect(node.nextId).toBe(
      index < nodes.length - 1 ? nodes[index + 1].id : null,
    );
  });
}

function deepSnapshot<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

describe("Linked List engine — insertHead dan insertTail", () => {
  it("insertHead pada list kosong membuat node head/tail dengan nextId null", () => {
    const outcome = executeLinkedListOperation(
      [],
      linkedListRequest("insertHead", 10),
      1,
    );
    const result = outcome.result;

    expect(outcome.nextIdCounter).toBe(2);
    expect(result.success).toBe(true);
    expect(result.errorCode).toBeUndefined();
    expect(result.structure).toBe("linked-list");
    expect(result.operation).toBe("insertHead");
    expect(result.message.length).toBeGreaterThan(0);
    expect(result.output).toEqual({ kind: "none" });
    expect(result.steps).toHaveLength(2);
    expect(result.steps[0].stepIndex).toBe(0);
    expect(result.steps[0].nodes).toEqual([]);
    expect(result.steps[1].stepIndex).toBe(1);
    expect(result.finalNodes).toEqual([
      { id: "ll-1", value: 10, status: "active", nextId: null },
    ]);
    expect(result.steps[result.steps.length - 1].nodes).toEqual(
      result.finalNodes,
    );
    expect(result.steps[result.steps.length - 1].nodes).not.toBe(
      result.finalNodes,
    );
    expect(result.steps[result.steps.length - 1].nodes[0]).not.toBe(
      result.finalNodes[0],
    );
    expectPointerInvariant(result.finalNodes);
    expect(result.complexity).toEqual(
      getComplexity("linked-list", "insertHead"),
    );
  });

  it("insertTail pada list kosong membuat node head/tail dengan nextId null", () => {
    const outcome = executeLinkedListOperation(
      [],
      linkedListRequest("insertTail", 25),
      1,
    );
    const result = outcome.result;

    expect(outcome.nextIdCounter).toBe(2);
    expect(result.success).toBe(true);
    expect(result.output).toEqual({ kind: "none" });
    expect(result.steps).toHaveLength(2);
    expect(result.finalNodes).toEqual([
      { id: "ll-1", value: 25, status: "active", nextId: null },
    ]);
    expect(result.steps[result.steps.length - 1].nodes).toEqual(
      result.finalNodes,
    );
    expectPointerInvariant(result.finalNodes);
    expect(result.complexity).toEqual(getComplexity("linked-list", "insertTail"));
  });

  it("insertHead pada list satu node menggeser head dan mempertahankan tail", () => {
    const nodes = buildList([{ id: "ll-1", value: 20 }]);
    const outcome = executeLinkedListOperation(
      nodes,
      linkedListRequest("insertHead", 10),
      2,
    );
    const result = outcome.result;

    expect(outcome.nextIdCounter).toBe(3);
    expect(result.success).toBe(true);
    expect(valuesOf(result.finalNodes)).toEqual([10, 20]);
    expect(idsOf(result.finalNodes)).toEqual(["ll-2", "ll-1"]);
    expect(result.finalNodes[0]).toEqual({
      id: "ll-2",
      value: 10,
      status: "active",
      nextId: "ll-1",
    });
    expect(result.finalNodes[1]).toEqual({
      id: "ll-1",
      value: 20,
      status: "default",
      nextId: null,
    });
    expectPointerInvariant(result.finalNodes);
    expect(result.steps[0].nodes.map((node) => node.status)).toEqual([
      "default",
    ]);
  });

  it("insertTail pada list satu node memperbarui nextId node lama", () => {
    const nodes = buildList([{ id: "ll-1", value: 5 }]);
    const outcome = executeLinkedListOperation(
      nodes,
      linkedListRequest("insertTail", 15),
      2,
    );
    const result = outcome.result;

    expect(outcome.nextIdCounter).toBe(3);
    expect(result.success).toBe(true);
    expect(valuesOf(result.finalNodes)).toEqual([5, 15]);
    expect(idsOf(result.finalNodes)).toEqual(["ll-1", "ll-2"]);
    expect(result.finalNodes[0]).toEqual({
      id: "ll-1",
      value: 5,
      status: "default",
      nextId: "ll-2",
    });
    expect(result.finalNodes[1]).toEqual({
      id: "ll-2",
      value: 15,
      status: "active",
      nextId: null,
    });
    expectPointerInvariant(result.finalNodes);
  });

  it("menjaga urutan head → tail, ID deterministik, dan mengizinkan duplikat", () => {
    const first = executeLinkedListOperation(
      [],
      linkedListRequest("insertHead", 10),
      1,
    );
    const second = executeLinkedListOperation(
      first.result.finalNodes,
      linkedListRequest("insertTail", 20),
      first.nextIdCounter,
    );
    const third = executeLinkedListOperation(
      second.result.finalNodes,
      linkedListRequest("insertHead", 10),
      second.nextIdCounter,
    );
    const fourth = executeLinkedListOperation(
      third.result.finalNodes,
      linkedListRequest("insertTail", 10),
      third.nextIdCounter,
    );

    expect(first.nextIdCounter).toBe(2);
    expect(second.nextIdCounter).toBe(3);
    expect(third.nextIdCounter).toBe(4);
    expect(fourth.nextIdCounter).toBe(5);
    expect(valuesOf(fourth.result.finalNodes)).toEqual([10, 10, 20, 10]);
    expect(idsOf(fourth.result.finalNodes)).toEqual([
      "ll-3",
      "ll-1",
      "ll-2",
      "ll-4",
    ]);
    expectPointerInvariant(fourth.result.finalNodes);
    expect(new Set(idsOf(fourth.result.finalNodes)).size).toBe(4);
  });
});

describe("Linked List engine — delete", () => {
  it("menghapus head dan menggeser head ke node berikutnya", () => {
    const nodes = buildList([
      { id: "ll-1", value: 10 },
      { id: "ll-2", value: 20 },
      { id: "ll-3", value: 30 },
    ]);
    const outcome = executeLinkedListOperation(
      nodes,
      linkedListRequest("delete", 10),
      4,
    );
    const result = outcome.result;

    expect(outcome.nextIdCounter).toBe(4);
    expect(result.success).toBe(true);
    expect(result.output).toEqual({ kind: "value", value: 10 });
    expect(valuesOf(result.finalNodes)).toEqual([20, 30]);
    expect(idsOf(result.finalNodes)).toEqual(["ll-2", "ll-3"]);
    expect(result.finalNodes[0].nextId).toBe("ll-3");
    expect(result.finalNodes[1].nextId).toBeNull();
    expectPointerInvariant(result.finalNodes);
    expect(result.steps.map((step) => statusesOf(step.nodes))).toEqual([
      ["default", "default", "default"],
      ["found", "default", "default"],
      ["default", "default"],
    ]);
    expect(result.steps[result.steps.length - 1].nodes).toEqual(
      result.finalNodes,
    );
    expect(result.complexity).toEqual(getComplexity("linked-list", "delete"));
  });

  it("menghapus node tengah dan memperbarui nextId node sebelumnya", () => {
    const nodes = buildList([
      { id: "ll-1", value: 1 },
      { id: "ll-2", value: 2 },
      { id: "ll-3", value: 3 },
    ]);
    const outcome = executeLinkedListOperation(
      nodes,
      linkedListRequest("delete", 2),
      4,
    );
    const result = outcome.result;

    expect(result.success).toBe(true);
    expect(result.output).toEqual({ kind: "value", value: 2 });
    expect(valuesOf(result.finalNodes)).toEqual([1, 3]);
    expect(idsOf(result.finalNodes)).toEqual(["ll-1", "ll-3"]);
    expect(result.finalNodes[0].nextId).toBe("ll-3");
    expect(result.finalNodes[1].nextId).toBeNull();
    expectPointerInvariant(result.finalNodes);
    expect(result.steps.map((step) => statusesOf(step.nodes))).toEqual([
      ["default", "default", "default"],
      ["highlight", "default", "default"],
      ["default", "found", "default"],
      ["default", "default"],
    ]);
    expect(result.steps[result.steps.length - 1].nodes).toEqual(
      result.finalNodes,
    );
  });

  it("menghapus tail dan mengatur nextId node sebelumnya menjadi null", () => {
    const nodes = buildList([
      { id: "ll-1", value: 1 },
      { id: "ll-2", value: 2 },
      { id: "ll-3", value: 3 },
    ]);
    const outcome = executeLinkedListOperation(
      nodes,
      linkedListRequest("delete", 3),
      4,
    );
    const result = outcome.result;

    expect(result.success).toBe(true);
    expect(result.output).toEqual({ kind: "value", value: 3 });
    expect(valuesOf(result.finalNodes)).toEqual([1, 2]);
    expect(idsOf(result.finalNodes)).toEqual(["ll-1", "ll-2"]);
    expect(result.finalNodes[0].nextId).toBe("ll-2");
    expect(result.finalNodes[1].nextId).toBeNull();
    expectPointerInvariant(result.finalNodes);
  });

  it("menghapus satu-satunya node sehingga list menjadi kosong", () => {
    const nodes = buildList([{ id: "ll-1", value: 7 }]);
    const outcome = executeLinkedListOperation(
      nodes,
      linkedListRequest("delete", 7),
      2,
    );
    const result = outcome.result;

    expect(outcome.nextIdCounter).toBe(2);
    expect(result.success).toBe(true);
    expect(result.output).toEqual({ kind: "value", value: 7 });
    expect(result.finalNodes).toEqual([]);
    expect(result.steps[result.steps.length - 1].nodes).toEqual([]);
    expect(result.steps[result.steps.length - 1].description).toContain(
      "kosong",
    );
  });

  it("hanya menghapus kemunculan pertama dari head saat ada duplikat", () => {
    const nodes = buildList([
      { id: "ll-1", value: 7 },
      { id: "ll-2", value: 3 },
      { id: "ll-3", value: 7 },
      { id: "ll-4", value: 7 },
    ]);
    const outcome = executeLinkedListOperation(
      nodes,
      linkedListRequest("delete", 7),
      5,
    );
    const result = outcome.result;

    expect(result.success).toBe(true);
    expect(result.output).toEqual({ kind: "value", value: 7 });
    expect(valuesOf(result.finalNodes)).toEqual([3, 7, 7]);
    expect(idsOf(result.finalNodes)).toEqual(["ll-2", "ll-3", "ll-4"]);
    expectPointerInvariant(result.finalNodes);
  });

  it("mengembalikan VALUE_NOT_FOUND dengan langkah penelusuran tanpa mutasi", () => {
    const nodes = buildList([
      { id: "ll-1", value: 10 },
      { id: "ll-2", value: 20 },
      { id: "ll-3", value: 30 },
    ]);
    const snapshot = deepSnapshot(nodes);
    const outcome = executeLinkedListOperation(
      nodes,
      linkedListRequest("delete", 99),
      4,
    );
    const result = outcome.result;

    expect(outcome.nextIdCounter).toBe(4);
    expect(result.success).toBe(false);
    expect(result.errorCode).toBe("VALUE_NOT_FOUND");
    expect(result.output).toEqual({ kind: "none" });
    expect(result.steps).toHaveLength(4);
    expect(result.steps.map((step) => step.stepIndex)).toEqual([0, 1, 2, 3]);
    expect(result.steps[0].nodes.map((node) => node.status)).toEqual([
      "default",
      "default",
      "default",
    ]);
    expect(result.steps.map((step) => statusesOf(step.nodes))).toEqual([
      ["default", "default", "default"],
      ["highlight", "default", "default"],
      ["default", "highlight", "default"],
      ["default", "default", "highlight"],
    ]);
    expect(result.steps[3].description).toContain("Node terakhir");
    expect(result.finalNodes).toEqual(nodes);
    expect(result.finalNodes).not.toBe(nodes);
    expect(result.finalNodes[0]).not.toBe(nodes[0]);
    expect(nodes).toEqual(snapshot);
    expect(result.complexity).toEqual(getComplexity("linked-list", "delete"));
  });

  it("menangani delete pada list kosong dengan step informatif", () => {
    const outcome = executeLinkedListOperation(
      [],
      linkedListRequest("delete", 10),
      3,
    );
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
  });
});

describe("Linked List engine — search", () => {
  it("menemukan nilai di head dan berhenti pada kemunculan pertama", () => {
    const nodes = buildList([
      { id: "ll-1", value: 10 },
      { id: "ll-2", value: 20 },
      { id: "ll-3", value: 30 },
    ]);
    const outcome = executeLinkedListOperation(
      nodes,
      linkedListRequest("search", 10),
      4,
    );
    const result = outcome.result;

    expect(outcome.nextIdCounter).toBe(4);
    expect(result.success).toBe(true);
    expect(result.output).toEqual({ kind: "value", value: 10 });
    expect(result.steps).toHaveLength(2);
    expect(result.steps.map((step) => statusesOf(step.nodes))).toEqual([
      ["default", "default", "default"],
      ["found", "default", "default"],
    ]);
    expect(result.finalNodes.map((node) => node.status)).toEqual([
      "found",
      "default",
      "default",
    ]);
    expect(result.steps[result.steps.length - 1].nodes).toEqual(
      result.finalNodes,
    );
    expect(result.steps[result.steps.length - 1].nodes).not.toBe(
      result.finalNodes,
    );
    expectPointerInvariant(result.finalNodes);
    expect(result.complexity).toEqual(getComplexity("linked-list", "search"));
  });

  it("menemukan nilai di tengah dengan langkah pemeriksaan sebelumnya", () => {
    const nodes = buildList([
      { id: "ll-1", value: 10 },
      { id: "ll-2", value: 20 },
      { id: "ll-3", value: 30 },
    ]);
    const outcome = executeLinkedListOperation(
      nodes,
      linkedListRequest("search", 20),
      4,
    );
    const result = outcome.result;

    expect(result.success).toBe(true);
    expect(result.output).toEqual({ kind: "value", value: 20 });
    expect(result.steps.map((step) => statusesOf(step.nodes))).toEqual([
      ["default", "default", "default"],
      ["highlight", "default", "default"],
      ["default", "found", "default"],
    ]);
    expect(result.finalNodes.map((node) => node.status)).toEqual([
      "default",
      "found",
      "default",
    ]);
    expect(result.finalNodes.map((node) => node.value)).toEqual([10, 20, 30]);
  });

  it("menemukan nilai di tail setelah menelusuri semua node", () => {
    const nodes = buildList([
      { id: "ll-1", value: 1 },
      { id: "ll-2", value: 2 },
      { id: "ll-3", value: 3 },
    ]);
    const outcome = executeLinkedListOperation(
      nodes,
      linkedListRequest("search", 3),
      4,
    );
    const result = outcome.result;

    expect(result.success).toBe(true);
    expect(result.output).toEqual({ kind: "value", value: 3 });
    expect(result.steps).toHaveLength(4);
    expect(result.steps[3].nodes.map((node) => node.status)).toEqual([
      "default",
      "default",
      "found",
    ]);
    expect(result.steps[result.steps.length - 1].nodes).toEqual(
      result.finalNodes,
    );
  });

  it("berhenti di kemunculan pertama saat nilai duplikat", () => {
    const nodes = buildList([
      { id: "ll-1", value: 5 },
      { id: "ll-2", value: 5 },
      { id: "ll-3", value: 5 },
    ]);
    const outcome = executeLinkedListOperation(
      nodes,
      linkedListRequest("search", 5),
      4,
    );
    const result = outcome.result;

    expect(result.success).toBe(true);
    expect(result.output).toEqual({ kind: "value", value: 5 });
    expect(result.steps).toHaveLength(2);
    expect(result.finalNodes.map((node) => node.status)).toEqual([
      "found",
      "default",
      "default",
    ]);
    expect(result.finalNodes[0].id).toBe("ll-1");
    expect(result.finalNodes[1].status).toBe("default");
    expect(result.finalNodes[2].status).toBe("default");
  });

  it("mengembalikan VALUE_NOT_FOUND dengan semua langkah penelusuran tanpa mutasi", () => {
    const nodes = buildList([
      { id: "ll-1", value: 10 },
      { id: "ll-2", value: 20 },
      { id: "ll-3", value: 30 },
    ]);
    const snapshot = deepSnapshot(nodes);
    const outcome = executeLinkedListOperation(
      nodes,
      linkedListRequest("search", 99),
      4,
    );
    const result = outcome.result;

    expect(outcome.nextIdCounter).toBe(4);
    expect(result.success).toBe(false);
    expect(result.errorCode).toBe("VALUE_NOT_FOUND");
    expect(result.output).toEqual({ kind: "none" });
    expect(result.steps).toHaveLength(4);
    expect(result.steps[0].nodes.map((node) => node.status)).toEqual([
      "default",
      "default",
      "default",
    ]);
    expect(result.steps.map((step) => statusesOf(step.nodes))).toEqual([
      ["default", "default", "default"],
      ["highlight", "default", "default"],
      ["default", "highlight", "default"],
      ["default", "default", "highlight"],
    ]);
    expect(result.finalNodes).toEqual(nodes);
    expect(result.finalNodes).not.toBe(nodes);
    expect(result.finalNodes[0]).not.toBe(nodes[0]);
    expect(nodes).toEqual(snapshot);
    expect(result.complexity).toEqual(getComplexity("linked-list", "search"));
  });

  it("menangani search pada list kosong dengan step informatif", () => {
    const outcome = executeLinkedListOperation(
      [],
      linkedListRequest("search", 10),
      3,
    );
    const result = outcome.result;

    expect(outcome.nextIdCounter).toBe(3);
    expect(result.success).toBe(false);
    expect(result.errorCode).toBe("VALUE_NOT_FOUND");
    expect(result.output).toEqual({ kind: "none" });
    expect(result.steps.length).toBeGreaterThanOrEqual(1);
    expect(result.steps[0].nodes).toEqual([]);
    expect(result.steps[result.steps.length - 1].description).toContain(
      "kosong",
    );
    expect(result.finalNodes).toEqual([]);
  });

  it("menormalisasi nilai -0 menjadi 0 saat insert dan search", () => {
    const inserted = executeLinkedListOperation(
      [],
      linkedListRequest("insertHead", -0),
      1,
    );
    expect(inserted.result.success).toBe(true);
    expect(Object.is(inserted.result.finalNodes[0].value, 0)).toBe(true);

    const searched = executeLinkedListOperation(
      inserted.result.finalNodes,
      linkedListRequest("search", -0),
      inserted.nextIdCounter,
    );
    expect(searched.result.success).toBe(true);
    expect(searched.result.output).toEqual({ kind: "value", value: 0 });
  });
});

describe("Linked List engine — edge case dan validasi", () => {
  it("menolak insertHead ke-13 saat kapasitas penuh dengan CAPACITY_EXCEEDED", () => {
    const fullNodes = Array.from({ length: 12 }, (_, index) =>
      makeNode(
        `ll-${index + 1}`,
        index + 1,
        index < 11 ? `ll-${index + 2}` : null,
      ),
    );
    const snapshot = deepSnapshot(fullNodes);

    const outcome = executeLinkedListOperation(
      fullNodes,
      linkedListRequest("insertHead", 13),
      13,
    );
    const result = outcome.result;

    expect(outcome.nextIdCounter).toBe(13);
    expect(result.success).toBe(false);
    expect(result.errorCode).toBe("CAPACITY_EXCEEDED");
    expect(result.output).toEqual({ kind: "none" });
    expect(result.steps).toEqual([]);
    expect(result.finalNodes).toEqual(fullNodes);
    expect(result.finalNodes).not.toBe(fullNodes);
    expect(result.finalNodes[0]).not.toBe(fullNodes[0]);
    expect(fullNodes).toEqual(snapshot);
    expect(result.complexity).toEqual(
      getComplexity("linked-list", "insertHead"),
    );

    const deleted = executeLinkedListOperation(
      fullNodes,
      linkedListRequest("delete", 1),
      13,
    );
    expect(deleted.result.success).toBe(true);
    expect(deleted.result.finalNodes).toHaveLength(11);
    expect(deleted.nextIdCounter).toBe(13);

    const insertedAfterDelete = executeLinkedListOperation(
      deleted.result.finalNodes,
      linkedListRequest("insertHead", 99),
      deleted.nextIdCounter,
    );
    expect(insertedAfterDelete.result.success).toBe(true);
    expect(insertedAfterDelete.result.finalNodes[0]).toEqual({
      id: "ll-13",
      value: 99,
      status: "active",
      nextId: "ll-2",
    });
    expectPointerInvariant(insertedAfterDelete.result.finalNodes);
    expect(insertedAfterDelete.nextIdCounter).toBe(14);
  });

  it("menolak insertTail ke-13 saat kapasitas penuh dengan CAPACITY_EXCEEDED", () => {
    const fullNodes = Array.from({ length: 12 }, (_, index) =>
      makeNode(
        `ll-${index + 1}`,
        index + 1,
        index < 11 ? `ll-${index + 2}` : null,
      ),
    );
    const snapshot = deepSnapshot(fullNodes);

    const result = executeLinkedListOperation(
      fullNodes,
      linkedListRequest("insertTail", 13),
      13,
    ).result;

    expect(result.success).toBe(false);
    expect(result.errorCode).toBe("CAPACITY_EXCEEDED");
    expect(result.output).toEqual({ kind: "none" });
    expect(result.steps).toEqual([]);
    expect(result.finalNodes).toEqual(fullNodes);
    expect(fullNodes).toEqual(snapshot);
  });

  it("memvalidasi nilai sebelum kapasitas pada list penuh", () => {
    const fullNodes = Array.from({ length: 12 }, (_, index) =>
      makeNode(
        `ll-${index + 1}`,
        index + 1,
        index < 11 ? `ll-${index + 2}` : null,
      ),
    );
    const result = executeLinkedListOperation(
      fullNodes,
      linkedListRequest("insertHead", 1.5),
      13,
    ).result;

    expect(result.success).toBe(false);
    expect(result.errorCode).toBe("INVALID_VALUE");
    expect(result.steps).toEqual([]);
  });

  it("menolak input nilai tidak valid dengan INVALID_VALUE tanpa mutasi", () => {
    const nodes = buildList([
      { id: "ll-1", value: 5 },
      { id: "ll-2", value: 10 },
    ]);
    const snapshot = deepSnapshot(nodes);
    const invalidRequests: OperationRequest[] = [
      { structure: "linked-list", operation: "insertHead" },
      { structure: "linked-list", operation: "insertTail" },
      { structure: "linked-list", operation: "delete" },
      { structure: "linked-list", operation: "search" },
      { structure: "linked-list", operation: "insertHead", value: 1.5 },
      { structure: "linked-list", operation: "insertTail", value: 1000 },
      { structure: "linked-list", operation: "delete", value: -1000 },
      { structure: "linked-list", operation: "search", value: Number.NaN },
      {
        structure: "linked-list",
        operation: "insertHead",
        value: Number.POSITIVE_INFINITY,
      },
    ];

    for (const request of invalidRequests) {
      const outcome = executeLinkedListOperation(nodes, request, 9);
      const result = outcome.result;

      expect(result.success).toBe(false);
      expect(result.errorCode).toBe("INVALID_VALUE");
      expect(result.output).toEqual({ kind: "none" });
      expect(result.steps).toEqual([]);
      expect(result.finalNodes).toEqual(nodes);
      expect(result.finalNodes).not.toBe(nodes);
      expect(result.finalNodes[0]).not.toBe(nodes[0]);
      expect(outcome.nextIdCounter).toBe(9);
      expect(result.message.length).toBeGreaterThan(0);
      expect(nodes).toEqual(snapshot);
    }
  });

  it("menolak operasi yang tidak didukung tanpa mutasi", () => {
    const nodes = buildList([{ id: "ll-1", value: 1 }]);
    const snapshot = deepSnapshot(nodes);
    const unsupported: OperationRequest[] = [
      { structure: "linked-list", operation: "push", value: 5 },
      { structure: "linked-list", operation: "pop" },
      { structure: "linked-list", operation: "enqueue", value: 5 },
      { structure: "linked-list", operation: "dequeue" },
      { structure: "linked-list", operation: "insert", value: 5 },
      { structure: "linked-list", operation: "inOrder" },
      { structure: "stack", operation: "insertHead", value: 5 },
      { structure: "queue", operation: "insertTail", value: 5 },
    ];

    for (const request of unsupported) {
      const outcome = executeLinkedListOperation(nodes, request, 5);
      const result = outcome.result;

      expect(result.success).toBe(false);
      expect(result.errorCode).toBe("UNSUPPORTED_OPERATION");
      expect(result.output).toEqual({ kind: "none" });
      expect(result.steps).toEqual([]);
      expect(result.finalNodes).toEqual(nodes);
      expect(result.finalNodes).not.toBe(nodes);
      expect(outcome.nextIdCounter).toBe(5);
      expect(result.complexity.operation).toBe(request.operation);
      expect(result.message.length).toBeGreaterThan(0);
      expect(nodes).toEqual(snapshot);
    }
  });
});

describe("Linked List engine — ID deterministik dan immutability", () => {
  it("tidak memakai ulang ID setelah delete dan tidak menaikkan counter pada search/error", () => {
    const first = executeLinkedListOperation(
      [],
      linkedListRequest("insertHead", 10),
      1,
    );
    expect(first.result.finalNodes[0].id).toBe("ll-1");
    expect(first.nextIdCounter).toBe(2);

    const second = executeLinkedListOperation(
      first.result.finalNodes,
      linkedListRequest("insertTail", 20),
      first.nextIdCounter,
    );
    expect(second.result.finalNodes[1].id).toBe("ll-2");
    expect(second.nextIdCounter).toBe(3);

    const deleted = executeLinkedListOperation(
      second.result.finalNodes,
      linkedListRequest("delete", 10),
      second.nextIdCounter,
    );
    expect(deleted.result.finalNodes.map((node) => node.id)).toEqual(["ll-2"]);
    expect(deleted.nextIdCounter).toBe(3);

    const third = executeLinkedListOperation(
      deleted.result.finalNodes,
      linkedListRequest("insertHead", 30),
      deleted.nextIdCounter,
    );
    expect(third.result.finalNodes[0].id).toBe("ll-3");
    expect(third.nextIdCounter).toBe(4);

    const searched = executeLinkedListOperation(
      third.result.finalNodes,
      linkedListRequest("search", 30),
      third.nextIdCounter,
    );
    expect(searched.result.success).toBe(true);
    expect(searched.nextIdCounter).toBe(4);

    const searchMissing = executeLinkedListOperation(
      third.result.finalNodes,
      linkedListRequest("search", 999),
      searched.nextIdCounter,
    );
    expect(searchMissing.result.errorCode).toBe("VALUE_NOT_FOUND");
    expect(searchMissing.nextIdCounter).toBe(4);

    const deleteMissing = executeLinkedListOperation(
      third.result.finalNodes,
      linkedListRequest("delete", 999),
      searchMissing.nextIdCounter,
    );
    expect(deleteMissing.result.errorCode).toBe("VALUE_NOT_FOUND");
    expect(deleteMissing.nextIdCounter).toBe(4);

    const invalid = executeLinkedListOperation(
      third.result.finalNodes,
      linkedListRequest("insertTail", 1000),
      deleteMissing.nextIdCounter,
    );
    expect(invalid.result.errorCode).toBe("INVALID_VALUE");
    expect(invalid.nextIdCounter).toBe(4);

    const fourth = executeLinkedListOperation(
      third.result.finalNodes,
      linkedListRequest("insertTail", 40),
      invalid.nextIdCounter,
    );
    expect(fourth.result.finalNodes.map((node) => node.id)).toEqual([
      "ll-3",
      "ll-2",
      "ll-4",
    ]);
    expect(fourth.nextIdCounter).toBe(5);
    expectPointerInvariant(fourth.result.finalNodes);
  });

  it("tidak berbagi referensi antar-snapshot dan tidak terpengaruh perubahan berikutnya", () => {
    const initialNodes: NodeModel[] = buildList([
      { id: "ll-1", value: 10, status: "found" },
      { id: "ll-2", value: 20, status: "highlight" },
      { id: "ll-3", value: 30, status: "error" },
    ]);
    const initialSnapshot = deepSnapshot(initialNodes);

    const first = executeLinkedListOperation(
      initialNodes,
      linkedListRequest("delete", 20),
      4,
    );
    expect(initialNodes).toEqual(initialSnapshot);
    expect(first.result.steps[0].nodes.map((node) => node.status)).toEqual([
      "default",
      "default",
      "default",
    ]);

    const firstSnapshot = deepSnapshot(first.result);

    const second = executeLinkedListOperation(
      first.result.finalNodes,
      linkedListRequest("delete", 10),
      first.nextIdCounter,
    );
    const third = executeLinkedListOperation(
      first.result.finalNodes,
      linkedListRequest("search", 30),
      first.nextIdCounter,
    );

    expect(first.result).toEqual(firstSnapshot);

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
    expect(third.result.finalNodes[0]).not.toBe(first.result.finalNodes[0]);

    initialNodes[0] = makeNode("ll-1", 999, null, "error");
    initialNodes.push(makeNode("ll-extra", 777));
    expect(first.result.steps[0].nodes[0].value).toBe(10);
    expect(first.result.steps[0].nodes[0].nextId).toBe("ll-2");
    expect(first.result.finalNodes.map((node) => node.value)).toEqual([10, 30]);
    expect(second.result.finalNodes.map((node) => node.value)).toEqual([30]);
    expect(third.result.finalNodes.map((node) => node.value)).toEqual([10, 30]);
  });
});

describe("Linked List engine — kesesuaian output dan complexity", () => {
  it("menjaga konsistensi steps, finalNodes, output, dan complexity untuk semua operasi", () => {
    const startNodes = buildList([
      { id: "ll-1", value: 1 },
      { id: "ll-2", value: 2 },
      { id: "ll-3", value: 3 },
    ]);
    const allowedStatuses = new Set([
      "default",
      "active",
      "highlight",
      "found",
      "error",
    ]);

    for (const operation of [
      "insertHead",
      "insertTail",
      "delete",
      "search",
    ] as const) {
      const request =
        operation === "delete" || operation === "search"
          ? linkedListRequest(operation, 2)
          : linkedListRequest(operation, 9);
      const outcome = executeLinkedListOperation(startNodes, request, 4);
      const result = outcome.result;

      const expectedValues =
        operation === "insertHead"
          ? [9, 1, 2, 3]
          : operation === "insertTail"
            ? [1, 2, 3, 9]
            : operation === "delete"
              ? [1, 3]
              : [1, 2, 3];
      const expectedOutput =
        operation === "insertHead" || operation === "insertTail"
          ? { kind: "none" }
          : { kind: "value", value: 2 };

      expect(result.success).toBe(true);
      expect(result.errorCode).toBeUndefined();
      expect(result.structure).toBe("linked-list");
      expect(result.operation).toBe(operation);
      expect(result.output).toEqual(expectedOutput);
      expect(valuesOf(result.finalNodes)).toEqual(expectedValues);
      expectPointerInvariant(result.finalNodes);
      expect(result.complexity).toEqual(
        getComplexity("linked-list", operation),
      );
      expect(result.complexity.operation).toBe(operation);
      expect(outcome.nextIdCounter).toBe(
        operation === "insertHead" || operation === "insertTail" ? 5 : 4,
      );
      expect(result.steps.length).toBeGreaterThanOrEqual(2);
      expect(result.steps.map((step) => step.stepIndex)).toEqual(
        result.steps.map((_, index) => index),
      );

      for (const step of result.steps) {
        expect(step.description.length).toBeGreaterThan(0);
        expectPointerInvariant(step.nodes);
        for (const node of step.nodes) {
          expect(allowedStatuses.has(node.status)).toBe(true);
        }
      }

      expect(valuesOf(result.steps[0].nodes)).toEqual([1, 2, 3]);
      expect(result.steps[0].nodes.map((node) => node.status)).toEqual([
        "default",
        "default",
        "default",
      ]);
      expect(result.steps[result.steps.length - 1].nodes).toEqual(
        result.finalNodes,
      );
      expect(result.steps[result.steps.length - 1].nodes).not.toBe(
        result.finalNodes,
      );
      expect(result.finalNodes).not.toBe(startNodes);
      expect(result.finalNodes[0]).not.toBe(startNodes[0]);
    }
  });

  it("mengembalikan output none dan complexity sesuai untuk VALUE_NOT_FOUND", () => {
    const nodes = buildList([{ id: "ll-1", value: 1 }]);

    for (const operation of ["delete", "search"] as const) {
      const result = executeLinkedListOperation(
        nodes,
        linkedListRequest(operation, 999),
        2,
      ).result;

      expect(result.success).toBe(false);
      expect(result.output).toEqual({ kind: "none" });
      expect(result.complexity).toEqual(
        getComplexity("linked-list", operation),
      );
      expect(result.complexity.operation).toBe(operation);
    }
  });
});
