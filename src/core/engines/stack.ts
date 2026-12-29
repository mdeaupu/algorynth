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

const STACK = "stack" as const;
const STACK_PREFIX = "stack";

function formatStackValues(nodes: readonly NodeModel[]): string {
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
    result: buildErrorResult(STACK, operation, errorCode, message, nodes),
    nextIdCounter,
  };
}

function resolveComplexity(operation: OperationName): ComplexityInfo | undefined {
  return getComplexity(STACK, operation);
}

/**
 * Menjalankan operasi Stack (LIFO) dengan urutan kanonik bottom -> top.
 * `nextIdCounter` adalah nomor urut untuk node baru berikutnya (mulai dari 1)
 * dan tidak pernah mundur atau dipakai ulang setelah pop.
 */
export function executeStackOperation(
  nodes: readonly NodeModel[],
  request: OperationRequest,
  nextIdCounter: number,
): EngineOperationResult {
  if (request.structure !== STACK) {
    return errorOutcome(
      request.operation,
      "UNSUPPORTED_OPERATION",
      `Operasi ${request.operation} tidak didukung untuk struktur Stack.`,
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
    STACK,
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

  if (normalized.operation === "push" && nodes.length >= MAX_CAPACITY.stack) {
    return errorOutcome(
      normalized.operation,
      "CAPACITY_EXCEEDED",
      `Stack sudah penuh (maksimal ${MAX_CAPACITY.stack} node). Operasi push tidak dapat dijalankan.`,
      nodes,
      nextIdCounter,
    );
  }

  const complexity = resolveComplexity(normalized.operation);
  if (complexity === undefined) {
    return errorOutcome(
      normalized.operation,
      "UNSUPPORTED_OPERATION",
      `Operasi ${normalized.operation} tidak didukung untuk struktur Stack.`,
      nodes,
      nextIdCounter,
    );
  }

  const base = resetNodeStatuses(nodes);

  switch (normalized.operation) {
    case "push": {
      const value = normalized.value;
      if (value === undefined) {
        return errorOutcome(
          "push",
          "INVALID_VALUE",
          "Nilai wajib diisi untuk operasi push.",
          nodes,
          nextIdCounter,
        );
      }

      const initialStep: OperationStep = {
        stepIndex: 0,
        description: `State awal stack (bottom → top): ${formatStackValues(base)}. Siap menjalankan push(${value}).`,
        nodes: cloneNodes(base),
        pseudocodeLine: 1,
      };

      const addedNode: NodeModel = {
        id: createNodeId(STACK_PREFIX, nextIdCounter),
        value,
        status: "active",
      };
      const afterPush = [...base.map((node) => ({ ...node })), addedNode];

      const finalStep: OperationStep = {
        stepIndex: 1,
        description: `Node baru ${addedNode.id} bernilai ${value} ditambahkan ke puncak stack (top).`,
        nodes: cloneNodes(afterPush),
        pseudocodeLine: 2,
      };

      const steps: readonly OperationStep[] = [initialStep, finalStep];
      const finalNodes = cloneNodes(afterPush);
      const result: OperationResult = {
        success: true,
        structure: STACK,
        operation: "push",
        message: `Push berhasil. Nilai ${value} ditambahkan ke puncak stack.`,
        output: { kind: "none" },
        steps,
        finalNodes,
        complexity,
      };

      return { result, nextIdCounter: nextIdCounter + 1 };
    }

    case "pop": {
      const topIndex = base.length - 1;
      const top = base[topIndex];

      const initialStep: OperationStep = {
        stepIndex: 0,
        description: `State awal stack (bottom → top): ${formatStackValues(base)}. Siap menjalankan pop.`,
        nodes: cloneNodes(base),
        pseudocodeLine: 1,
      };

      const highlighted = markNodeStatus(base, topIndex, "highlight");
      const checkStep: OperationStep = {
        stepIndex: 1,
        description: `Periksa puncak stack (top): node ${top.id} bernilai ${top.value}.`,
        nodes: cloneNodes(highlighted),
        pseudocodeLine: 2,
      };

      const remaining = base.slice(0, topIndex);
      const removalStep: OperationStep = {
        stepIndex: 2,
        description: `Node puncak ${top.id} bernilai ${top.value} dihapus dari stack.`,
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
        structure: STACK,
        operation: "pop",
        message: `Pop berhasil. Nilai ${top.value} dihapus dari puncak stack.`,
        output: { kind: "value", value: top.value },
        steps,
        finalNodes,
        complexity,
      };

      return { result, nextIdCounter };
    }

    case "peek": {
      const topIndex = base.length - 1;
      const top = base[topIndex];

      const initialStep: OperationStep = {
        stepIndex: 0,
        description: `State awal stack (bottom → top): ${formatStackValues(base)}. Siap menjalankan peek.`,
        nodes: cloneNodes(base),
        pseudocodeLine: 1,
      };

      const highlighted = markNodeStatus(base, topIndex, "highlight");
      const checkStep: OperationStep = {
        stepIndex: 1,
        description: `Periksa puncak stack (top): node ${top.id} bernilai ${top.value}.`,
        nodes: cloneNodes(highlighted),
        pseudocodeLine: 2,
      };

      const found = markNodeStatus(base, topIndex, "found");
      const resultStep: OperationStep = {
        stepIndex: 2,
        description: `Peek berhasil. Nilai puncak stack adalah ${top.value}; isi stack tidak berubah.`,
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
        structure: STACK,
        operation: "peek",
        message: `Peek berhasil. Nilai puncak stack adalah ${top.value}.`,
        output: { kind: "value", value: top.value },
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
        `Operasi ${normalized.operation} tidak didukung untuk struktur Stack.`,
        nodes,
        nextIdCounter,
      );
  }
}
