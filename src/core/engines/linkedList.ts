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
import { validateOperationRequest } from "../validators/request";
import {
  buildErrorResult,
  cloneNodes,
  createNodeId,
  resetNodeStatuses,
  type EngineOperationResult,
} from "./helpers";

const LINKED_LIST = "linked-list" as const;
const LINKED_LIST_PREFIX = "ll";

function formatLinkedListValues(nodes: readonly NodeModel[]): string {
  return nodes.length === 0
    ? "kosong"
    : nodes.map((node) => node.value).join(" → ");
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

/**
 * Membentuk ulang pointer `nextId` sesuai urutan kanonik head -> tail.
 * Node terakhir selalu memiliki `nextId: null`.
 */
function normalizeNextIds(nodes: readonly NodeModel[]): readonly NodeModel[] {
  return nodes.map((node, index) => ({
    ...node,
    nextId: index < nodes.length - 1 ? nodes[index + 1].id : null,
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
    result: buildErrorResult(
      LINKED_LIST,
      operation,
      errorCode,
      message,
      nodes,
    ),
    nextIdCounter,
  };
}

interface TraversalResult {
  readonly steps: readonly OperationStep[];
  readonly foundIndex: number;
}

function traverseFromHead(
  base: readonly NodeModel[],
  target: number,
  operation: "delete" | "search",
): TraversalResult {
  const steps: OperationStep[] = [
    {
      stepIndex: 0,
      description: `State awal singly linked list (head → tail): ${formatLinkedListValues(base)}. Siap menjalankan ${operation}(${target}).`,
      nodes: cloneNodes(base),
      pseudocodeLine: 1,
    },
  ];

  for (let index = 0; index < base.length; index += 1) {
    const node = base[index];

    if (node.value === target) {
      const foundNodes = markNodeStatus(base, index, "found");
      const description =
        operation === "search"
          ? `Penelusuran mencapai node ${node.id} (posisi ${index + 1} dari head): nilai ${node.value} cocok dengan target ${target}.`
          : `Penelusuran mencapai node ${node.id} (posisi ${index + 1} dari head): nilai ${node.value} cocok dengan target ${target} dan akan dihapus.`;

      steps.push({
        stepIndex: steps.length,
        description,
        nodes: cloneNodes(foundNodes),
        pseudocodeLine: 3,
      });

      return { steps, foundIndex: index };
    }

    const isLast = index === base.length - 1;
    const description = `Periksa node ${node.id} bernilai ${node.value} dari head: tidak cocok dengan target ${target}. ${
      isLast
        ? "Node terakhir telah diperiksa; penelusuran selesai."
        : "Lanjut ke node berikutnya melalui pointer nextId."
    }`;

    steps.push({
      stepIndex: steps.length,
      description,
      nodes: cloneNodes(markNodeStatus(base, index, "highlight")),
      pseudocodeLine: isLast ? 4 : 2,
    });
  }

  if (base.length === 0) {
    steps.push({
      stepIndex: steps.length,
      description: `Singly linked list kosong; tidak ada node yang dapat ditelusuri. Nilai ${target} tidak ditemukan.`,
      nodes: cloneNodes(base),
      pseudocodeLine: 4,
    });
  }

  return { steps, foundIndex: -1 };
}

function notFoundOutcome(
  operation: "delete" | "search",
  target: number,
  nodes: readonly NodeModel[],
  steps: readonly OperationStep[],
  complexity: ComplexityInfo,
  nextIdCounter: number,
): EngineOperationResult {
  return {
    result: {
      success: false,
      structure: LINKED_LIST,
      operation,
      errorCode: "VALUE_NOT_FOUND",
      message: `Nilai ${target} tidak ditemukan pada singly linked list.`,
      output: { kind: "none" },
      steps,
      finalNodes: cloneNodes(nodes),
      complexity,
    },
    nextIdCounter,
  };
}

function describeDeleteRemoval(
  base: readonly NodeModel[],
  targetIndex: number,
): string {
  const node = base[targetIndex];

  if (base.length === 1) {
    return `Satu-satunya node ${node.id} bernilai ${node.value} dihapus; singly linked list menjadi kosong.`;
  }

  if (targetIndex === 0) {
    return `Node head ${node.id} bernilai ${node.value} dihapus; head bergeser ke node ${base[1].id}.`;
  }

  if (targetIndex === base.length - 1) {
    return `Node tail ${node.id} bernilai ${node.value} dihapus; tail bergeser ke node ${base[targetIndex - 1].id} dan nextId-nya diatur menjadi null.`;
  }

  return `Node ${node.id} bernilai ${node.value} dihapus; pointer nextId node ${base[targetIndex - 1].id} diperbarui menunjuk ke node ${base[targetIndex + 1].id}.`;
}

/**
 * Menjalankan operasi Singly Linked List dengan urutan kanonik head -> tail.
 * `nextIdCounter` adalah nomor urut untuk node baru berikutnya (mulai dari 1)
 * dan hanya bertambah saat insertHead/insertTail berhasil.
 */
export function executeLinkedListOperation(
  nodes: readonly NodeModel[],
  request: OperationRequest,
  nextIdCounter: number,
): EngineOperationResult {
  if (request.structure !== LINKED_LIST) {
    return errorOutcome(
      request.operation,
      "UNSUPPORTED_OPERATION",
      `Operasi ${request.operation} tidak didukung untuk struktur Singly Linked List.`,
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

  if (
    (normalized.operation === "insertHead" ||
      normalized.operation === "insertTail") &&
    nodes.length >= MAX_CAPACITY[LINKED_LIST]
  ) {
    return errorOutcome(
      normalized.operation,
      "CAPACITY_EXCEEDED",
      `Singly Linked List sudah penuh (maksimal ${MAX_CAPACITY[LINKED_LIST]} node). Operasi ${normalized.operation} tidak dapat dijalankan.`,
      nodes,
      nextIdCounter,
    );
  }

  const complexity = getComplexity(LINKED_LIST, normalized.operation);
  if (complexity === undefined) {
    return errorOutcome(
      normalized.operation,
      "UNSUPPORTED_OPERATION",
      `Operasi ${normalized.operation} tidak didukung untuk struktur Singly Linked List.`,
      nodes,
      nextIdCounter,
    );
  }

  const base = resetNodeStatuses(nodes);

  switch (normalized.operation) {
    case "insertHead":
    case "insertTail": {
      const value = normalized.value;
      if (value === undefined) {
        return errorOutcome(
          normalized.operation,
          "INVALID_VALUE",
          `Nilai wajib diisi untuk operasi ${normalized.operation}.`,
          nodes,
          nextIdCounter,
        );
      }

      const isInsertHead = normalized.operation === "insertHead";
      const initialStep: OperationStep = {
        stepIndex: 0,
        description: `State awal singly linked list (head → tail): ${formatLinkedListValues(base)}. Siap menjalankan ${normalized.operation}(${value}).`,
        nodes: cloneNodes(base),
        pseudocodeLine: 1,
      };

      const addedNode: NodeModel = {
        id: createNodeId(LINKED_LIST_PREFIX, nextIdCounter),
        value,
        status: "active",
        nextId: null,
      };

      const afterInsert = normalizeNextIds(
        isInsertHead ? [addedNode, ...base] : [...base, addedNode],
      );

      let resultDescription: string;
      if (isInsertHead) {
        resultDescription =
          base.length === 0
            ? `Node baru ${addedNode.id} bernilai ${value} ditambahkan sebagai head sekaligus tail; nextId node diatur null.`
            : `Node baru ${addedNode.id} bernilai ${value} ditambahkan di head list dan nextId-nya menunjuk ke node ${base[0].id} (head sebelumnya).`;
      } else {
        resultDescription =
          base.length === 0
            ? `Node baru ${addedNode.id} bernilai ${value} ditambahkan sebagai tail sekaligus head; nextId node diatur null.`
            : `Node baru ${addedNode.id} bernilai ${value} ditambahkan di tail list; nextId node ${base[base.length - 1].id} (tail sebelumnya) diperbarui menunjuk ke ${addedNode.id}, dan tail baru memiliki nextId null.`;
      }

      const finalStep: OperationStep = {
        stepIndex: 1,
        description: resultDescription,
        nodes: cloneNodes(afterInsert),
        pseudocodeLine: 2,
      };

      const steps: readonly OperationStep[] = [initialStep, finalStep];
      const finalNodes = cloneNodes(afterInsert);
      const result: OperationResult = {
        success: true,
        structure: LINKED_LIST,
        operation: normalized.operation,
        message: isInsertHead
          ? `Insert head berhasil. Nilai ${value} ditambahkan di head singly linked list.`
          : `Insert tail berhasil. Nilai ${value} ditambahkan di tail singly linked list.`,
        output: { kind: "none" },
        steps,
        finalNodes,
        complexity,
      };

      return { result, nextIdCounter: nextIdCounter + 1 };
    }

    case "delete": {
      const value = normalized.value;
      if (value === undefined) {
        return errorOutcome(
          "delete",
          "INVALID_VALUE",
          "Nilai wajib diisi untuk operasi delete.",
          nodes,
          nextIdCounter,
        );
      }

      const traversal = traverseFromHead(base, value, "delete");
      if (traversal.foundIndex === -1) {
        return notFoundOutcome(
          "delete",
          value,
          nodes,
          traversal.steps,
          complexity,
          nextIdCounter,
        );
      }

      const targetIndex = traversal.foundIndex;
      const targetNode = base[targetIndex];
      const remaining = normalizeNextIds(
        base.filter((_, index) => index !== targetIndex),
      );

      const removalStep: OperationStep = {
        stepIndex: traversal.steps.length,
        description: describeDeleteRemoval(base, targetIndex),
        nodes: cloneNodes(remaining),
        pseudocodeLine: 5,
      };

      const steps: readonly OperationStep[] = [
        ...traversal.steps,
        removalStep,
      ];
      const finalNodes = cloneNodes(remaining);
      const result: OperationResult = {
        success: true,
        structure: LINKED_LIST,
        operation: "delete",
        message: `Delete berhasil. Nilai ${targetNode.value} dihapus dari singly linked list.`,
        output: { kind: "value", value: targetNode.value },
        steps,
        finalNodes,
        complexity,
      };

      return { result, nextIdCounter };
    }

    case "search": {
      const value = normalized.value;
      if (value === undefined) {
        return errorOutcome(
          "search",
          "INVALID_VALUE",
          "Nilai wajib diisi untuk operasi search.",
          nodes,
          nextIdCounter,
        );
      }

      const traversal = traverseFromHead(base, value, "search");
      if (traversal.foundIndex === -1) {
        return notFoundOutcome(
          "search",
          value,
          nodes,
          traversal.steps,
          complexity,
          nextIdCounter,
        );
      }

      const targetNode = base[traversal.foundIndex];
      const foundNodes = markNodeStatus(
        base,
        traversal.foundIndex,
        "found",
      );
      const finalNodes = cloneNodes(foundNodes);
      const result: OperationResult = {
        success: true,
        structure: LINKED_LIST,
        operation: "search",
        message: `Search berhasil. Nilai ${targetNode.value} ditemukan pada singly linked list.`,
        output: { kind: "value", value: targetNode.value },
        steps: traversal.steps,
        finalNodes,
        complexity,
      };

      return { result, nextIdCounter };
    }

    default:
      return errorOutcome(
        normalized.operation,
        "UNSUPPORTED_OPERATION",
        `Operasi ${normalized.operation} tidak didukung untuk struktur Singly Linked List.`,
        nodes,
        nextIdCounter,
      );
  }
}
