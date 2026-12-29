import { describe, expect, it } from "vitest";
import type {
  NodeModel,
  OperationName,
  OperationRequest,
} from "../../models/types";
import { getComplexity } from "../constants";
import {
  buildErrorResult,
  cloneNodes,
  createNodeId,
  resetNodeStatuses,
} from "../engines/helpers";
import { executeStackOperation } from "../engines/stack";

function makeNode(
  id: string,
  value: number,
  status: NodeModel["status"] = "default",
): NodeModel {
  return { id, value, status };
}

function stackRequest(
  operation: OperationName,
  value?: number,
): OperationRequest {
  return value === undefined
    ? { structure: "stack", operation }
    : { structure: "stack", operation, value };
}

function valuesOf(nodes: readonly NodeModel[]): number[] {
  return nodes.map((node) => node.value);
}

function idsOf(nodes: readonly NodeModel[]): string[] {
  return nodes.map((node) => node.id);
}

function deepSnapshot<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

describe("Stack engine — operasi dasar LIFO", () => {
  it("push pada stack kosong menambahkan node di puncak dengan ID stack-1", () => {
    const outcome = executeStackOperation([], stackRequest("push", 10), 1);
    const result = outcome.result;

    expect(outcome.nextIdCounter).toBe(2);
    expect(result.success).toBe(true);
    expect(result.errorCode).toBeUndefined();
    expect(result.structure).toBe("stack");
    expect(result.operation).toBe("push");
    expect(result.message.length).toBeGreaterThan(0);
    expect(result.output).toEqual({ kind: "none" });
    expect(result.steps).toHaveLength(2);
    expect(result.steps[0].stepIndex).toBe(0);
    expect(result.steps[0].nodes).toEqual([]);
    expect(result.steps[1].stepIndex).toBe(1);
    expect(result.finalNodes).toEqual([
      { id: "stack-1", value: 10, status: "active" },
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
    expect(result.complexity).toEqual(getComplexity("stack", "push"));
  });

  it("menjaga urutan kanonik bottom → top dan mengizinkan nilai duplikat", () => {
    const first = executeStackOperation([], stackRequest("push", 10), 1);
    const second = executeStackOperation(
      first.result.finalNodes,
      stackRequest("push", 20),
      first.nextIdCounter,
    );
    const third = executeStackOperation(
      second.result.finalNodes,
      stackRequest("push", 10),
      second.nextIdCounter,
    );

    expect(first.nextIdCounter).toBe(2);
    expect(second.nextIdCounter).toBe(3);
    expect(third.nextIdCounter).toBe(4);
    expect(valuesOf(third.result.finalNodes)).toEqual([10, 20, 10]);
    expect(idsOf(third.result.finalNodes)).toEqual([
      "stack-1",
      "stack-2",
      "stack-3",
    ]);
    expect(new Set(idsOf(third.result.finalNodes)).size).toBe(3);
  });

  it("pop mengikuti LIFO dan mengembalikan nilai puncak", () => {
    const nodes = [
      makeNode("stack-1", 10),
      makeNode("stack-2", 20),
      makeNode("stack-3", 10),
    ];

    const first = executeStackOperation(nodes, stackRequest("pop"), 4);
    expect(first.result.success).toBe(true);
    expect(first.result.output).toEqual({ kind: "value", value: 10 });
    expect(first.nextIdCounter).toBe(4);
    expect(valuesOf(first.result.finalNodes)).toEqual([10, 20]);
    expect(idsOf(first.result.finalNodes)).toEqual(["stack-1", "stack-2"]);
    expect(first.result.complexity).toEqual(getComplexity("stack", "pop"));

    const second = executeStackOperation(
      first.result.finalNodes,
      stackRequest("pop"),
      first.nextIdCounter,
    );
    expect(second.result.output).toEqual({ kind: "value", value: 20 });
    expect(valuesOf(second.result.finalNodes)).toEqual([10]);

    const third = executeStackOperation(
      second.result.finalNodes,
      stackRequest("pop"),
      second.nextIdCounter,
    );
    expect(third.result.output).toEqual({ kind: "value", value: 10 });
    expect(third.result.finalNodes).toEqual([]);
    expect(third.nextIdCounter).toBe(4);
  });

  it("peek mengembalikan nilai puncak tanpa mengubah state dan counter", () => {
    const nodes = [
      makeNode("stack-1", 10),
      makeNode("stack-2", 20),
      makeNode("stack-3", 30),
    ];

    const outcome = executeStackOperation(nodes, stackRequest("peek"), 4);
    const result = outcome.result;

    expect(result.success).toBe(true);
    expect(result.output).toEqual({ kind: "value", value: 30 });
    expect(outcome.nextIdCounter).toBe(4);
    expect(valuesOf(result.finalNodes)).toEqual([10, 20, 30]);
    expect(idsOf(result.finalNodes)).toEqual([
      "stack-1",
      "stack-2",
      "stack-3",
    ]);
    expect(result.complexity).toEqual(getComplexity("stack", "peek"));
    expect(result.steps.map((step) => step.nodes.map((n) => n.status))).toEqual(
      [
        ["default", "default", "default"],
        ["default", "default", "highlight"],
        ["default", "default", "found"],
      ],
    );
    expect(result.steps[result.steps.length - 1].nodes).toEqual(
      result.finalNodes,
    );
  });

  it("menandai langkah pop dengan highlight lalu state akhir default", () => {
    const nodes = [makeNode("stack-1", 10), makeNode("stack-2", 20)];
    const result = executeStackOperation(nodes, stackRequest("pop"), 3).result;

    expect(result.steps.map((step) => step.nodes.map((n) => n.status))).toEqual(
      [
        ["default", "default"],
        ["default", "highlight"],
        ["default"],
      ],
    );
    expect(result.finalNodes).toEqual([
      { id: "stack-1", value: 10, status: "default" },
    ]);
  });

  it("menjaga konsistensi steps, finalNodes, output, dan complexity", () => {
    const startNodes = [makeNode("stack-1", 1), makeNode("stack-2", 2)];
    const allowedStatuses = new Set([
      "default",
      "active",
      "highlight",
      "found",
      "error",
    ]);

    for (const operation of ["push", "pop", "peek"] as const) {
      const request =
        operation === "push"
          ? stackRequest(operation, 3)
          : stackRequest(operation);
      const outcome = executeStackOperation(startNodes, request, 3);
      const result = outcome.result;

      const expectedValues =
        operation === "push" ? [1, 2, 3] : operation === "pop" ? [1] : [1, 2];
      const expectedOutput =
        operation === "push"
          ? { kind: "none" }
          : { kind: "value", value: 2 };

      expect(result.success).toBe(true);
      expect(result.output).toEqual(expectedOutput);
      expect(valuesOf(result.finalNodes)).toEqual(expectedValues);
      expect(result.complexity).toEqual(getComplexity("stack", operation));
      expect(outcome.nextIdCounter).toBe(operation === "push" ? 4 : 3);
      expect(result.steps.length).toBeGreaterThanOrEqual(2);
      expect(result.steps.map((step) => step.stepIndex)).toEqual(
        result.steps.map((_, index) => index),
      );

      for (const step of result.steps) {
        expect(step.description.length).toBeGreaterThan(0);
        for (const node of step.nodes) {
          expect(allowedStatuses.has(node.status)).toBe(true);
        }
      }

      expect(valuesOf(result.steps[0].nodes)).toEqual([1, 2]);
      expect(result.steps[0].nodes.map((node) => node.status)).toEqual([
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

  it("menormalisasi nilai -0 menjadi 0", () => {
    const outcome = executeStackOperation([], stackRequest("push", -0), 1);

    expect(outcome.result.success).toBe(true);
    expect(Object.is(outcome.result.finalNodes[0].value, 0)).toBe(true);
  });
});

describe("Stack engine — edge case dan validasi", () => {
  it("menolak underflow pop dan peek pada stack kosong tanpa mutasi", () => {
    for (const operation of ["pop", "peek"] as const) {
      const outcome = executeStackOperation(
        [],
        stackRequest(operation),
        7,
      );
      const result = outcome.result;

      expect(outcome.nextIdCounter).toBe(7);
      expect(result.success).toBe(false);
      expect(result.errorCode).toBe("EMPTY_STRUCTURE");
      expect(result.output).toEqual({ kind: "none" });
      expect(result.steps).toEqual([]);
      expect(result.finalNodes).toEqual([]);
      expect(result.message.length).toBeGreaterThan(0);
      expect(result.complexity).toEqual(getComplexity("stack", operation));
    }
  });

  it("menolak push ke-13 saat kapasitas penuh dengan CAPACITY_EXCEEDED", () => {
    const fullNodes = Array.from({ length: 12 }, (_, index) =>
      makeNode(`stack-${index + 1}`, index + 1),
    );
    const snapshot = deepSnapshot(fullNodes);

    const outcome = executeStackOperation(
      fullNodes,
      stackRequest("push", 13),
      13,
    );
    const result = outcome.result;

    expect(result.success).toBe(false);
    expect(result.errorCode).toBe("CAPACITY_EXCEEDED");
    expect(result.output).toEqual({ kind: "none" });
    expect(result.steps).toEqual([]);
    expect(result.finalNodes).toEqual(fullNodes);
    expect(outcome.nextIdCounter).toBe(13);
    expect(fullNodes).toEqual(snapshot);

    const popped = executeStackOperation(
      fullNodes,
      stackRequest("pop"),
      13,
    );
    expect(popped.result.success).toBe(true);
    expect(popped.result.finalNodes).toHaveLength(11);

    const pushedAfterPop = executeStackOperation(
      popped.result.finalNodes,
      stackRequest("push", 99),
      popped.nextIdCounter,
    );
    expect(pushedAfterPop.result.success).toBe(true);
    expect(pushedAfterPop.result.finalNodes[pushedAfterPop.result.finalNodes.length - 1]).toEqual({
      id: "stack-13",
      value: 99,
      status: "active",
    });
    expect(pushedAfterPop.nextIdCounter).toBe(14);
  });

  it("menolak input nilai tidak valid dengan INVALID_VALUE tanpa mutasi", () => {
    const nodes = [makeNode("stack-1", 5)];
    const invalidRequests: OperationRequest[] = [
      { structure: "stack", operation: "push" },
      { structure: "stack", operation: "push", value: 1.5 },
      { structure: "stack", operation: "push", value: 1000 },
      { structure: "stack", operation: "push", value: -1000 },
      { structure: "stack", operation: "push", value: Number.NaN },
      { structure: "stack", operation: "push", value: Number.POSITIVE_INFINITY },
    ];

    for (const request of invalidRequests) {
      const outcome = executeStackOperation(nodes, request, 9);
      const result = outcome.result;

      expect(result.success).toBe(false);
      expect(result.errorCode).toBe("INVALID_VALUE");
      expect(result.output).toEqual({ kind: "none" });
      expect(result.steps).toEqual([]);
      expect(result.finalNodes).toEqual(nodes);
      expect(result.finalNodes).not.toBe(nodes);
      expect(outcome.nextIdCounter).toBe(9);
      expect(result.message.length).toBeGreaterThan(0);
    }
  });

  it("memvalidasi nilai sebelum kapasitas pada stack penuh", () => {
    const fullNodes = Array.from({ length: 12 }, (_, index) =>
      makeNode(`stack-${index + 1}`, index + 1),
    );
    const result = executeStackOperation(
      fullNodes,
      stackRequest("push", 1.5),
      13,
    ).result;

    expect(result.success).toBe(false);
    expect(result.errorCode).toBe("INVALID_VALUE");
    expect(result.steps).toEqual([]);
  });

  it("menolak operasi yang tidak didukung tanpa mutasi", () => {
    const nodes = [makeNode("stack-1", 1)];
    const unsupported: OperationRequest[] = [
      { structure: "stack", operation: "enqueue", value: 5 },
      { structure: "stack", operation: "dequeue" },
      { structure: "stack", operation: "peekFront" },
      { structure: "queue", operation: "enqueue", value: 5 },
    ];

    for (const request of unsupported) {
      const outcome = executeStackOperation(nodes, request, 5);
      const result = outcome.result;

      expect(result.success).toBe(false);
      expect(result.errorCode).toBe("UNSUPPORTED_OPERATION");
      expect(result.output).toEqual({ kind: "none" });
      expect(result.steps).toEqual([]);
      expect(result.finalNodes).toEqual(nodes);
      expect(outcome.nextIdCounter).toBe(5);
      expect(result.complexity.operation).toBe(request.operation);
      expect(result.message.length).toBeGreaterThan(0);
    }
  });
});

describe("Stack engine — ID deterministik dan immutability", () => {
  it("tidak memakai ulang ID setelah pop dan tidak menaikkan counter saat peek/error", () => {
    const first = executeStackOperation([], stackRequest("push", 10), 1);
    expect(first.result.finalNodes[0].id).toBe("stack-1");
    expect(first.nextIdCounter).toBe(2);

    const popped = executeStackOperation(
      first.result.finalNodes,
      stackRequest("pop"),
      first.nextIdCounter,
    );
    expect(popped.result.finalNodes).toEqual([]);
    expect(popped.nextIdCounter).toBe(2);

    const second = executeStackOperation(
      popped.result.finalNodes,
      stackRequest("push", 20),
      popped.nextIdCounter,
    );
    expect(second.result.finalNodes[0].id).toBe("stack-2");
    expect(second.nextIdCounter).toBe(3);

    const peeked = executeStackOperation(
      second.result.finalNodes,
      stackRequest("peek"),
      second.nextIdCounter,
    );
    expect(peeked.nextIdCounter).toBe(3);
    expect(peeked.result.finalNodes[0].id).toBe("stack-2");

    const invalid = executeStackOperation(
      second.result.finalNodes,
      stackRequest("push", 1000),
      second.nextIdCounter,
    );
    expect(invalid.result.errorCode).toBe("INVALID_VALUE");
    expect(invalid.nextIdCounter).toBe(3);

    const emptyPop = executeStackOperation(
      [],
      stackRequest("pop"),
      second.nextIdCounter,
    );
    expect(emptyPop.result.errorCode).toBe("EMPTY_STRUCTURE");
    expect(emptyPop.nextIdCounter).toBe(3);

    const third = executeStackOperation(
      second.result.finalNodes,
      stackRequest("push", 30),
      emptyPop.nextIdCounter,
    );
    expect(third.result.finalNodes[1].id).toBe("stack-3");
    expect(third.nextIdCounter).toBe(4);
  });

  it("tidak berbagi referensi antar-snapshot dan tidak terpengaruh perubahan berikutnya", () => {
    const initialNodes: NodeModel[] = [
      makeNode("stack-1", 10, "found"),
      makeNode("stack-2", 20, "highlight"),
    ];
    const initialSnapshot = deepSnapshot(initialNodes);

    const first = executeStackOperation(
      initialNodes,
      stackRequest("push", 30),
      3,
    );
    expect(initialNodes).toEqual(initialSnapshot);
    expect(first.result.steps[0].nodes.map((n) => n.status)).toEqual([
      "default",
      "default",
    ]);

    const firstSnapshot = deepSnapshot(first.result);

    const second = executeStackOperation(
      first.result.finalNodes,
      stackRequest("push", 40),
      first.nextIdCounter,
    );
    const popped = executeStackOperation(
      second.result.finalNodes,
      stackRequest("pop"),
      second.nextIdCounter,
    );

    expect(first.result).toEqual(firstSnapshot);

    expect(first.result.steps[0].nodes[0]).not.toBe(
      first.result.steps[1].nodes[0],
    );
    expect(first.result.steps[1].nodes).not.toBe(first.result.finalNodes);
    expect(first.result.steps[1].nodes[0]).not.toBe(first.result.finalNodes[0]);
    expect(first.result.finalNodes[0]).not.toBe(initialNodes[0]);
    expect(second.result.finalNodes[0]).not.toBe(first.result.finalNodes[0]);
    expect(popped.result.steps[0].nodes[0]).not.toBe(
      second.result.finalNodes[0],
    );
    expect(popped.result.finalNodes[0]).not.toBe(second.result.finalNodes[0]);

    initialNodes[0] = makeNode("stack-1", 999, "error");
    initialNodes.push(makeNode("stack-extra", 777));
    expect(first.result.steps[0].nodes[0].value).toBe(10);
    expect(first.result.finalNodes[0].value).toBe(10);
    expect(popped.result.finalNodes.map((node) => node.value)).toEqual([
      10, 20, 30,
    ]);
  });
});

describe("helpers bersama", () => {
  it("cloneNodes menyalin array dan setiap objek node secara mendalam", () => {
    const source: NodeModel[] = [
      {
        id: "ll-1",
        value: 1,
        status: "highlight",
        nextId: "ll-2",
        leftId: null,
        rightId: undefined,
      },
    ];

    const cloned = cloneNodes(source);

    expect(cloned).toEqual(source);
    expect(cloned).not.toBe(source);
    expect(cloned[0]).not.toBe(source[0]);
    expect(cloned[0].nextId).toBe("ll-2");
    expect(cloned[0].leftId).toBeNull();

    source[0] = { id: "ll-9", value: 9, status: "error" };
    expect(cloned[0]).toEqual({
      id: "ll-1",
      value: 1,
      status: "highlight",
      nextId: "ll-2",
      leftId: null,
    });
  });

  it("resetNodeStatuses mengembalikan salinan dengan semua status default", () => {
    const source: NodeModel[] = [
      { id: "a", value: 1, status: "found", nextId: "b" },
      { id: "b", value: 2, status: "error", leftId: null },
    ];

    const reset = resetNodeStatuses(source);

    expect(reset.map((node) => node.status)).toEqual(["default", "default"]);
    expect(reset[0]).not.toBe(source[0]);
    expect(reset[1]).not.toBe(source[1]);
    expect(reset[0].nextId).toBe("b");
    expect(reset[1].leftId).toBeNull();
    expect(source.map((node) => node.status)).toEqual(["found", "error"]);
  });

  it("createNodeId menghasilkan ID deterministik untuk semua prefix", () => {
    expect(createNodeId("stack", 1)).toBe("stack-1");
    expect(createNodeId("queue", 2)).toBe("queue-2");
    expect(createNodeId("ll", 3)).toBe("ll-3");
    expect(createNodeId("bst", 4)).toBe("bst-4");
  });

  it("buildErrorResult membentuk hasil gagal konsisten tanpa mutasi state", () => {
    const nodes = [makeNode("stack-1", 5, "found")];
    const result = buildErrorResult(
      "stack",
      "pop",
      "EMPTY_STRUCTURE",
      "Stack masih kosong.",
      nodes,
    );

    expect(result.success).toBe(false);
    expect(result.structure).toBe("stack");
    expect(result.operation).toBe("pop");
    expect(result.errorCode).toBe("EMPTY_STRUCTURE");
    expect(result.message).toBe("Stack masih kosong.");
    expect(result.output).toEqual({ kind: "none" });
    expect(result.steps).toEqual([]);
    expect(result.finalNodes).toEqual(nodes);
    expect(result.finalNodes).not.toBe(nodes);
    expect(result.finalNodes[0]).not.toBe(nodes[0]);
    expect(result.complexity).toEqual(getComplexity("stack", "pop"));

    const unsupported = buildErrorResult(
      "stack",
      "enqueue",
      "UNSUPPORTED_OPERATION",
      "Tidak didukung.",
      nodes,
    );
    expect(unsupported.complexity.operation).toBe("enqueue");
  });
});
