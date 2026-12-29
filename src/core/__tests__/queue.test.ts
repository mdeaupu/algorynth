import { describe, expect, it } from "vitest";
import type {
  NodeModel,
  OperationName,
  OperationRequest,
} from "../../models/types";
import { getComplexity } from "../constants";
import { executeQueueOperation } from "../engines/queue";

function makeNode(
  id: string,
  value: number,
  status: NodeModel["status"] = "default",
): NodeModel {
  return { id, value, status };
}

function queueRequest(
  operation: OperationName,
  value?: number,
): OperationRequest {
  return value === undefined
    ? { structure: "queue", operation }
    : { structure: "queue", operation, value };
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

describe("Queue engine — operasi dasar FIFO", () => {
  it("enqueue pada queue kosong menambahkan node dengan ID queue-1", () => {
    const outcome = executeQueueOperation([], queueRequest("enqueue", 10), 1);
    const result = outcome.result;

    expect(outcome.nextIdCounter).toBe(2);
    expect(result.success).toBe(true);
    expect(result.errorCode).toBeUndefined();
    expect(result.structure).toBe("queue");
    expect(result.operation).toBe("enqueue");
    expect(result.message.length).toBeGreaterThan(0);
    expect(result.output).toEqual({ kind: "none" });
    expect(result.steps).toHaveLength(2);
    expect(result.steps[0].stepIndex).toBe(0);
    expect(result.steps[0].nodes).toEqual([]);
    expect(result.steps[1].stepIndex).toBe(1);
    expect(result.finalNodes).toEqual([
      { id: "queue-1", value: 10, status: "active" },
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
    expect(result.complexity).toEqual(getComplexity("queue", "enqueue"));
  });

  it("menjaga urutan kanonik front → back dan mengizinkan nilai duplikat", () => {
    const first = executeQueueOperation([], queueRequest("enqueue", 5), 1);
    const second = executeQueueOperation(
      first.result.finalNodes,
      queueRequest("enqueue", 10),
      first.nextIdCounter,
    );
    const third = executeQueueOperation(
      second.result.finalNodes,
      queueRequest("enqueue", 5),
      second.nextIdCounter,
    );

    expect(first.nextIdCounter).toBe(2);
    expect(second.nextIdCounter).toBe(3);
    expect(third.nextIdCounter).toBe(4);
    expect(valuesOf(third.result.finalNodes)).toEqual([5, 10, 5]);
    expect(idsOf(third.result.finalNodes)).toEqual([
      "queue-1",
      "queue-2",
      "queue-3",
    ]);
    expect(new Set(idsOf(third.result.finalNodes)).size).toBe(3);
  });

  it("dequeue mengikuti FIFO dan mengembalikan nilai front", () => {
    const nodes = [
      makeNode("queue-1", 5),
      makeNode("queue-2", 10),
      makeNode("queue-3", 5),
    ];

    const first = executeQueueOperation(nodes, queueRequest("dequeue"), 4);
    expect(first.result.success).toBe(true);
    expect(first.result.output).toEqual({ kind: "value", value: 5 });
    expect(first.nextIdCounter).toBe(4);
    expect(valuesOf(first.result.finalNodes)).toEqual([10, 5]);
    expect(idsOf(first.result.finalNodes)).toEqual(["queue-2", "queue-3"]);
    expect(first.result.complexity).toEqual(getComplexity("queue", "dequeue"));

    const second = executeQueueOperation(
      first.result.finalNodes,
      queueRequest("dequeue"),
      first.nextIdCounter,
    );
    expect(second.result.output).toEqual({ kind: "value", value: 10 });
    expect(valuesOf(second.result.finalNodes)).toEqual([5]);

    const third = executeQueueOperation(
      second.result.finalNodes,
      queueRequest("dequeue"),
      second.nextIdCounter,
    );
    expect(third.result.output).toEqual({ kind: "value", value: 5 });
    expect(third.result.finalNodes).toEqual([]);
    expect(third.nextIdCounter).toBe(4);
  });

  it("peekFront mengembalikan nilai front tanpa mengubah state dan counter", () => {
    const nodes = [
      makeNode("queue-1", 10),
      makeNode("queue-2", 20),
      makeNode("queue-3", 30),
    ];

    const outcome = executeQueueOperation(nodes, queueRequest("peekFront"), 4);
    const result = outcome.result;

    expect(result.success).toBe(true);
    expect(result.output).toEqual({ kind: "value", value: 10 });
    expect(outcome.nextIdCounter).toBe(4);
    expect(valuesOf(result.finalNodes)).toEqual([10, 20, 30]);
    expect(idsOf(result.finalNodes)).toEqual([
      "queue-1",
      "queue-2",
      "queue-3",
    ]);
    expect(result.complexity).toEqual(getComplexity("queue", "peekFront"));
    expect(result.steps.map((step) => step.nodes.map((n) => n.status))).toEqual(
      [
        ["default", "default", "default"],
        ["highlight", "default", "default"],
        ["found", "default", "default"],
      ],
    );
    expect(result.steps[result.steps.length - 1].nodes).toEqual(
      result.finalNodes,
    );
  });

  it("menandai langkah dequeue dengan highlight lalu state akhir default", () => {
    const nodes = [makeNode("queue-1", 10), makeNode("queue-2", 20)];
    const result = executeQueueOperation(nodes, queueRequest("dequeue"), 3)
      .result;

    expect(result.steps.map((step) => step.nodes.map((n) => n.status))).toEqual(
      [
        ["default", "default"],
        ["highlight", "default"],
        ["default"],
      ],
    );
    expect(result.finalNodes).toEqual([
      { id: "queue-2", value: 20, status: "default" },
    ]);
  });

  it("menjaga konsistensi steps, finalNodes, output, dan complexity", () => {
    const startNodes = [makeNode("queue-1", 1), makeNode("queue-2", 2)];
    const allowedStatuses = new Set([
      "default",
      "active",
      "highlight",
      "found",
      "error",
    ]);

    for (const operation of ["enqueue", "dequeue", "peekFront"] as const) {
      const request =
        operation === "enqueue"
          ? queueRequest(operation, 3)
          : queueRequest(operation);
      const outcome = executeQueueOperation(startNodes, request, 3);
      const result = outcome.result;

      const expectedValues =
        operation === "enqueue"
          ? [1, 2, 3]
          : operation === "dequeue"
            ? [2]
            : [1, 2];
      const expectedOutput =
        operation === "enqueue"
          ? { kind: "none" }
          : { kind: "value", value: 1 };

      expect(result.success).toBe(true);
      expect(result.output).toEqual(expectedOutput);
      expect(valuesOf(result.finalNodes)).toEqual(expectedValues);
      expect(result.complexity).toEqual(getComplexity("queue", operation));
      expect(outcome.nextIdCounter).toBe(operation === "enqueue" ? 4 : 3);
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
    const outcome = executeQueueOperation([], queueRequest("enqueue", -0), 1);

    expect(outcome.result.success).toBe(true);
    expect(Object.is(outcome.result.finalNodes[0].value, 0)).toBe(true);
  });
});

describe("Queue engine — edge case dan validasi", () => {
  it("menolak underflow dequeue dan peekFront pada queue kosong tanpa mutasi", () => {
    for (const operation of ["dequeue", "peekFront"] as const) {
      const outcome = executeQueueOperation([], queueRequest(operation), 7);
      const result = outcome.result;

      expect(outcome.nextIdCounter).toBe(7);
      expect(result.success).toBe(false);
      expect(result.errorCode).toBe("EMPTY_STRUCTURE");
      expect(result.output).toEqual({ kind: "none" });
      expect(result.steps).toEqual([]);
      expect(result.finalNodes).toEqual([]);
      expect(result.message.length).toBeGreaterThan(0);
      expect(result.complexity).toEqual(getComplexity("queue", operation));
    }
  });

  it("menolak enqueue ke-13 saat kapasitas penuh dengan CAPACITY_EXCEEDED", () => {
    const fullNodes = Array.from({ length: 12 }, (_, index) =>
      makeNode(`queue-${index + 1}`, index + 1),
    );
    const snapshot = deepSnapshot(fullNodes);

    const outcome = executeQueueOperation(
      fullNodes,
      queueRequest("enqueue", 13),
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

    const dequeued = executeQueueOperation(
      fullNodes,
      queueRequest("dequeue"),
      13,
    );
    expect(dequeued.result.success).toBe(true);
    expect(dequeued.result.finalNodes).toHaveLength(11);

    const enqueuedAfterDequeue = executeQueueOperation(
      dequeued.result.finalNodes,
      queueRequest("enqueue", 99),
      dequeued.nextIdCounter,
    );
    const finalNodes = enqueuedAfterDequeue.result.finalNodes;
    expect(enqueuedAfterDequeue.result.success).toBe(true);
    expect(finalNodes[finalNodes.length - 1]).toEqual({
      id: "queue-13",
      value: 99,
      status: "active",
    });
    expect(enqueuedAfterDequeue.nextIdCounter).toBe(14);
  });

  it("menolak input nilai tidak valid dengan INVALID_VALUE tanpa mutasi", () => {
    const nodes = [makeNode("queue-1", 5)];
    const invalidRequests: OperationRequest[] = [
      { structure: "queue", operation: "enqueue" },
      { structure: "queue", operation: "enqueue", value: 1.5 },
      { structure: "queue", operation: "enqueue", value: 1000 },
      { structure: "queue", operation: "enqueue", value: -1000 },
      { structure: "queue", operation: "enqueue", value: Number.NaN },
      {
        structure: "queue",
        operation: "enqueue",
        value: Number.NEGATIVE_INFINITY,
      },
    ];

    for (const request of invalidRequests) {
      const outcome = executeQueueOperation(nodes, request, 9);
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

  it("memvalidasi nilai sebelum kapasitas pada queue penuh", () => {
    const fullNodes = Array.from({ length: 12 }, (_, index) =>
      makeNode(`queue-${index + 1}`, index + 1),
    );
    const result = executeQueueOperation(
      fullNodes,
      queueRequest("enqueue", 1.5),
      13,
    ).result;

    expect(result.success).toBe(false);
    expect(result.errorCode).toBe("INVALID_VALUE");
    expect(result.steps).toEqual([]);
  });

  it("menolak operasi yang tidak didukung tanpa mutasi", () => {
    const nodes = [makeNode("queue-1", 1)];
    const unsupported: OperationRequest[] = [
      { structure: "queue", operation: "push", value: 5 },
      { structure: "queue", operation: "pop" },
      { structure: "queue", operation: "peek" },
      { structure: "stack", operation: "push", value: 5 },
    ];

    for (const request of unsupported) {
      const outcome = executeQueueOperation(nodes, request, 5);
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

describe("Queue engine — ID deterministik dan immutability", () => {
  it("tidak memakai ulang ID setelah dequeue dan tidak menaikkan counter saat peekFront/error", () => {
    const first = executeQueueOperation([], queueRequest("enqueue", 10), 1);
    expect(first.result.finalNodes[0].id).toBe("queue-1");
    expect(first.nextIdCounter).toBe(2);

    const dequeued = executeQueueOperation(
      first.result.finalNodes,
      queueRequest("dequeue"),
      first.nextIdCounter,
    );
    expect(dequeued.result.finalNodes).toEqual([]);
    expect(dequeued.nextIdCounter).toBe(2);

    const second = executeQueueOperation(
      dequeued.result.finalNodes,
      queueRequest("enqueue", 20),
      dequeued.nextIdCounter,
    );
    expect(second.result.finalNodes[0].id).toBe("queue-2");
    expect(second.nextIdCounter).toBe(3);

    const peeked = executeQueueOperation(
      second.result.finalNodes,
      queueRequest("peekFront"),
      second.nextIdCounter,
    );
    expect(peeked.nextIdCounter).toBe(3);
    expect(peeked.result.finalNodes[0].id).toBe("queue-2");

    const invalid = executeQueueOperation(
      second.result.finalNodes,
      queueRequest("enqueue", 1000),
      second.nextIdCounter,
    );
    expect(invalid.result.errorCode).toBe("INVALID_VALUE");
    expect(invalid.nextIdCounter).toBe(3);

    const emptyDequeue = executeQueueOperation(
      [],
      queueRequest("dequeue"),
      second.nextIdCounter,
    );
    expect(emptyDequeue.result.errorCode).toBe("EMPTY_STRUCTURE");
    expect(emptyDequeue.nextIdCounter).toBe(3);

    const third = executeQueueOperation(
      second.result.finalNodes,
      queueRequest("enqueue", 30),
      emptyDequeue.nextIdCounter,
    );
    expect(third.result.finalNodes[1].id).toBe("queue-3");
    expect(third.nextIdCounter).toBe(4);
  });

  it("tidak berbagi referensi antar-snapshot dan tidak terpengaruh perubahan berikutnya", () => {
    const initialNodes: NodeModel[] = [
      makeNode("queue-1", 10, "found"),
      makeNode("queue-2", 20, "highlight"),
    ];
    const initialSnapshot = deepSnapshot(initialNodes);

    const first = executeQueueOperation(
      initialNodes,
      queueRequest("enqueue", 30),
      3,
    );
    expect(initialNodes).toEqual(initialSnapshot);
    expect(first.result.steps[0].nodes.map((n) => n.status)).toEqual([
      "default",
      "default",
    ]);

    const firstSnapshot = deepSnapshot(first.result);

    const second = executeQueueOperation(
      first.result.finalNodes,
      queueRequest("enqueue", 40),
      first.nextIdCounter,
    );
    const dequeued = executeQueueOperation(
      second.result.finalNodes,
      queueRequest("dequeue"),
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
    expect(dequeued.result.steps[0].nodes[0]).not.toBe(
      second.result.finalNodes[0],
    );
    expect(dequeued.result.finalNodes[0]).not.toBe(second.result.finalNodes[0]);

    initialNodes[0] = makeNode("queue-1", 999, "error");
    initialNodes.push(makeNode("queue-extra", 777));
    expect(first.result.steps[0].nodes[0].value).toBe(10);
    expect(first.result.finalNodes[0].value).toBe(10);
    expect(dequeued.result.finalNodes.map((node) => node.value)).toEqual([
      20, 30, 40,
    ]);
  });
});
