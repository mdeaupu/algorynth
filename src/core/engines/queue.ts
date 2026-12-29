import type {
  ComplexityInfo,
  ErrorCode,
  NodeModel,
  NodeStatus,
  OperationName,
  OperationRequest,
  OperationResult,
  OperationStep,
} from "../../models/types";
import { MAX_CAPACITY, getComplexity } from "../constants";
import {
  checkStructureNotEmpty,
  validateOperationRequest,
} from "../validators/request";
import {
  buildErrorResult,
  cloneNodes,
  createNodeId,
  resetNodeStatuses,
  type EngineOperationResult,
} from "./helpers";

const QUEUE = "queue" as const;
const QUEUE_PREFIX = "queue";

function formatQueueValues(nodes: readonly NodeModel[]): string {
  return nodes.length === 0
    ? "kosong"
    : nodes.map((node) => node.value).join(", ");
}

function markNodeStatus(
  nodes: readonly NodeModel[],
  targetIndex: number,
  status: NodeStatus,
): readonly NodeModel[] {
  return nodes.map((node, index) => ({
    ...node,
    status: index === targetIndex ? status : "default",
  }));
}

function errorOutcome(
  operation: OperationName,
  errorCode: ErrorCode,
  message: string,
  nodes: readonly NodeModel[],
  nextIdCounter: number,
): EngineOperationResult {
  return {
    result: buildErrorResult(QUEUE, operation, errorCode, message, nodes),
    nextIdCounter,
  };
}

function resolveComplexity(operation: OperationName): ComplexityInfo | undefined {
  return getComplexity(QUEUE, operation);
}

/**
 * Menjalankan operasi Queue (FIFO) dengan urutan kanonik front -> back.
 * `nextIdCounter` adalah nomor urut untuk node baru berikutnya (mulai dari 1)
 * dan tidak pernah mundur atau dipakai ulang setelah dequeue.
 */
export function executeQueueOperation(
  nodes: readonly NodeModel[],
  request: OperationRequest,
  nextIdCounter: number,
): EngineOperationResult {
  if (request.structure !== QUEUE) {
    return errorOutcome(
      request.operation,
      "UNSUPPORTED_OPERATION",
      `Operasi ${request.operation} tidak didukung untuk struktur Queue.`,
      nodes,
      nextIdCounter,
    );
  }

  const validation = validateOperationRequest(request, nodes.length);
  if (!validation.ok) {
    return errorOutcome(
      request.operation,
      validation.errorCode,
      validation.message,
      nodes,
      nextIdCounter,
    );
  }

  const normalized = validation.request;
  const nonEmpty = checkStructureNotEmpty(
    QUEUE,
    normalized.operation,
    nodes.length,
  );
  if (!nonEmpty.ok) {
    return errorOutcome(
      normalized.operation,
      nonEmpty.errorCode,
      nonEmpty.message,
      nodes,
      nextIdCounter,
    );
  }

  if (
    normalized.operation === "enqueue" &&
    nodes.length >= MAX_CAPACITY.queue
  ) {
    return errorOutcome(
      normalized.operation,
      "CAPACITY_EXCEEDED",
      `Queue sudah penuh (maksimal ${MAX_CAPACITY.queue} node). Operasi enqueue tidak dapat dijalankan.`,
      nodes,
      nextIdCounter,
    );
  }

  const complexity = resolveComplexity(normalized.operation);
  if (complexity === undefined) {
    return errorOutcome(
      normalized.operation,
      "UNSUPPORTED_OPERATION",
      `Operasi ${normalized.operation} tidak didukung untuk struktur Queue.`,
      nodes,
      nextIdCounter,
    );
  }

  const base = resetNodeStatuses(nodes);

  switch (normalized.operation) {
    case "enqueue": {
      const value = normalized.value;
      if (value === undefined) {
        return errorOutcome(
          "enqueue",
          "INVALID_VALUE",
          "Nilai wajib diisi untuk operasi enqueue.",
          nodes,
          nextIdCounter,
        );
      }

      const initialStep: OperationStep = {
        stepIndex: 0,
        description: `State awal queue (front → back): ${formatQueueValues(base)}. Siap menjalankan enqueue(${value}).`,
        nodes: cloneNodes(base),
        pseudocodeLine: 1,
      };

      const addedNode: NodeModel = {
        id: createNodeId(QUEUE_PREFIX, nextIdCounter),
        value,
        status: "active",
      };
      const afterEnqueue = [...base.map((node) => ({ ...node })), addedNode];

      const finalStep: OperationStep = {
        stepIndex: 1,
        description: `Node baru ${addedNode.id} bernilai ${value} ditambahkan ke belakang queue (back).`,
        nodes: cloneNodes(afterEnqueue),
        pseudocodeLine: 2,
      };

      const steps: readonly OperationStep[] = [initialStep, finalStep];
      const finalNodes = cloneNodes(afterEnqueue);
      const result: OperationResult = {
        success: true,
        structure: QUEUE,
        operation: "enqueue",
        message: `Enqueue berhasil. Nilai ${value} ditambahkan ke belakang queue.`,
        output: { kind: "none" },
        steps,
        finalNodes,
        complexity,
      };

      return { result, nextIdCounter: nextIdCounter + 1 };
    }

    case "dequeue": {
      const front = base[0];

      const initialStep: OperationStep = {
        stepIndex: 0,
        description: `State awal queue (front → back): ${formatQueueValues(base)}. Siap menjalankan dequeue.`,
        nodes: cloneNodes(base),
        pseudocodeLine: 1,
      };

      const highlighted = markNodeStatus(base, 0, "highlight");
      const checkStep: OperationStep = {
        stepIndex: 1,
        description: `Periksa front queue: node ${front.id} bernilai ${front.value}.`,
        nodes: cloneNodes(highlighted),
        pseudocodeLine: 2,
      };

      const remaining = base.slice(1);
      const removalStep: OperationStep = {
        stepIndex: 2,
        description: `Node front ${front.id} bernilai ${front.value} dihapus dari queue.`,
        nodes: cloneNodes(remaining),
        pseudocodeLine: 3,
      };

      const steps: readonly OperationStep[] = [
        initialStep,
        checkStep,
        removalStep,
      ];
      const finalNodes = cloneNodes(remaining);
      const result: OperationResult = {
        success: true,
        structure: QUEUE,
        operation: "dequeue",
        message: `Dequeue berhasil. Nilai ${front.value} dihapus dari front queue.`,
        output: { kind: "value", value: front.value },
        steps,
        finalNodes,
        complexity,
      };

      return { result, nextIdCounter };
    }

    case "peekFront": {
      const front = base[0];

      const initialStep: OperationStep = {
        stepIndex: 0,
        description: `State awal queue (front → back): ${formatQueueValues(base)}. Siap menjalankan peekFront.`,
        nodes: cloneNodes(base),
        pseudocodeLine: 1,
      };

      const highlighted = markNodeStatus(base, 0, "highlight");
      const checkStep: OperationStep = {
        stepIndex: 1,
        description: `Periksa front queue: node ${front.id} bernilai ${front.value}.`,
        nodes: cloneNodes(highlighted),
        pseudocodeLine: 2,
      };

      const found = markNodeStatus(base, 0, "found");
      const resultStep: OperationStep = {
        stepIndex: 2,
        description: `Peek front berhasil. Nilai front queue adalah ${front.value}; isi queue tidak berubah.`,
        nodes: cloneNodes(found),
        pseudocodeLine: 3,
      };

      const steps: readonly OperationStep[] = [
        initialStep,
        checkStep,
        resultStep,
      ];
      const finalNodes = cloneNodes(found);
      const result: OperationResult = {
        success: true,
        structure: QUEUE,
        operation: "peekFront",
        message: `Peek front berhasil. Nilai front queue adalah ${front.value}.`,
        output: { kind: "value", value: front.value },
        steps,
        finalNodes,
        complexity,
      };

      return { result, nextIdCounter };
    }

    default:
      return errorOutcome(
        normalized.operation,
        "UNSUPPORTED_OPERATION",
        `Operasi ${normalized.operation} tidak didukung untuk struktur Queue.`,
        nodes,
        nextIdCounter,
      );
  }
}
