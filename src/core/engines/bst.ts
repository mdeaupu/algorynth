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
import {
  BST_MAX_DEPTH,
  MAX_CAPACITY,
  getComplexity,
  isOperationSupported,
  isValueRequired,
} from "../constants";
import { parseInputValue } from "../validators/input";
import {
  buildErrorResult,
  cloneNodes,
  createNodeId,
  resetNodeStatuses,
  type EngineOperationResult,
} from "./helpers";

const BST = "bst" as const;
const BST_PREFIX = "bst";

type ChildSide = "left" | "right";
type TraversalOperation = "inOrder" | "preOrder" | "postOrder";

function errorOutcome(
  operation: OperationName,
  errorCode: ErrorCode,
  message: string,
  nodes: readonly NodeModel[],
  nextIdCounter: number,
): EngineOperationResult {
  return {
    result: buildErrorResult(BST, operation, errorCode, message, nodes),
    nextIdCounter,
  };
}

function buildNodeMap(nodes: readonly NodeModel[]): Map<string, NodeModel> {
  return new Map(nodes.map((node) => [node.id, node]));
}

function getChildId(node: NodeModel, side: ChildSide): string | null {
  return (side === "left" ? node.leftId : node.rightId) ?? null;
}

function markNodeStatus(
  nodes: readonly NodeModel[],
  targetId: string,
  status: NodeStatus,
): readonly NodeModel[] {
  return nodes.map((node) => ({
    ...node,
    status: node.id === targetId ? status : "default",
  }));
}

function markVisitedStatuses(
  nodes: readonly NodeModel[],
  visitedIds: ReadonlySet<string>,
): readonly NodeModel[] {
  return nodes.map((node) => ({
    ...node,
    status: visitedIds.has(node.id) ? "found" : "default",
  }));
}

function describeTree(nodes: readonly NodeModel[]): string {
  if (nodes.length === 0) {
    return "kosong";
  }

  const root = nodes[0];
  return `${nodes.length} node dengan root ${root.id} bernilai ${root.value}`;
}

function findNodeByValue(
  nodes: readonly NodeModel[],
  target: number,
): NodeModel | null {
  if (nodes.length === 0) {
    return null;
  }

  const nodeMap = buildNodeMap(nodes);
  let current: NodeModel | undefined = nodeMap.get(nodes[0].id);

  while (current !== undefined) {
    if (current.value === target) {
      return current;
    }

    const nextId =
      target < current.value ? current.leftId : current.rightId;

    if (!nextId) {
      return null;
    }

    current = nodeMap.get(nextId);
  }

  return null;
}

function notFoundOutcome(
  operation: "search" | "delete",
  target: number,
  originalNodes: readonly NodeModel[],
  steps: readonly OperationStep[],
  complexity: ComplexityInfo,
  nextIdCounter: number,
): EngineOperationResult {
  return {
    result: {
      success: false,
      structure: BST,
      operation,
      errorCode: "VALUE_NOT_FOUND",
      message: `Nilai ${target} tidak ditemukan pada BST.`,
      output: { kind: "none" },
      steps,
      finalNodes: cloneNodes(originalNodes),
      complexity,
    },
    nextIdCounter,
  };
}

function handleInsert(
  base: readonly NodeModel[],
  originalNodes: readonly NodeModel[],
  value: number,
  nextIdCounter: number,
  complexity: ComplexityInfo,
): EngineOperationResult {
  const existing = findNodeByValue(base, value);
  if (existing !== null) {
    return errorOutcome(
      "insert",
      "DUPLICATE_VALUE",
      `Nilai ${value} sudah ada pada BST (node ${existing.id}); nilai duplikat ditolak tanpa mengubah state.`,
      originalNodes,
      nextIdCounter,
    );
  }

  if (base.length >= MAX_CAPACITY.bst) {
    return errorOutcome(
      "insert",
      "CAPACITY_EXCEEDED",
      `BST sudah penuh (maksimal ${MAX_CAPACITY.bst} node). Operasi insert tidak dapat dijalankan.`,
      originalNodes,
      nextIdCounter,
    );
  }

  if (base.length === 0) {
    const initialStep: OperationStep = {
      stepIndex: 0,
      description: `State awal BST kosong. Siap menjalankan insert(${value}).`,
      nodes: cloneNodes(base),
      pseudocodeLine: 1,
    };

    const newId = createNodeId(BST_PREFIX, nextIdCounter);
    const addedNode: NodeModel = {
      id: newId,
      value,
      status: "active",
      leftId: null,
      rightId: null,
    };
    const afterInsert: readonly NodeModel[] = [addedNode];

    const finalStep: OperationStep = {
      stepIndex: 1,
      description: `Node baru ${newId} bernilai ${value} menjadi root BST pada depth 0.`,
      nodes: cloneNodes(afterInsert),
      pseudocodeLine: 2,
    };

    const steps: readonly OperationStep[] = [initialStep, finalStep];
    const finalNodes = cloneNodes(afterInsert);
    const result: OperationResult = {
      success: true,
      structure: BST,
      operation: "insert",
      message: `Insert berhasil. Nilai ${value} ditambahkan sebagai root BST.`,
      output: { kind: "none" },
      steps,
      finalNodes,
      complexity,
    };

    return { result, nextIdCounter: nextIdCounter + 1 };
  }

  const nodeMap = buildNodeMap(base);
  const path: Array<{
    readonly node: NodeModel;
    readonly side: ChildSide;
    readonly nextId: string | null;
  }> = [];
  let current: NodeModel | undefined = nodeMap.get(base[0].id);
  let depth = 0;
  let parent: NodeModel | null = null;
  let insertSide: ChildSide = "left";
  let insertDepth = 0;

  while (current !== undefined) {
    const side: ChildSide = value < current.value ? "left" : "right";
    const nextId = getChildId(current, side);
    path.push({ node: current, side, nextId });

    if (!nextId) {
      parent = current;
      insertSide = side;
      insertDepth = depth + 1;
      break;
    }

    current = nodeMap.get(nextId);
    depth += 1;
  }

  if (parent === null) {
    return errorOutcome(
      "insert",
      "UNSUPPORTED_OPERATION",
      `Struktur BST tidak dapat ditelusuri untuk insert(${value}).`,
      originalNodes,
      nextIdCounter,
    );
  }

  if (insertDepth > BST_MAX_DEPTH) {
    return errorOutcome(
      "insert",
      "DEPTH_LIMIT_EXCEEDED",
      `Node baru bernilai ${value} akan berada pada depth ${insertDepth}, melebihi batas maksimal ${BST_MAX_DEPTH} edge dari root. Operasi insert ditolak tanpa mengubah state.`,
      originalNodes,
      nextIdCounter,
    );
  }

  const steps: OperationStep[] = [
    {
      stepIndex: 0,
      description: `State awal BST: ${describeTree(base)}. Siap menjalankan insert(${value}).`,
      nodes: cloneNodes(base),
      pseudocodeLine: 1,
    },
  ];

  path.forEach((entry, index) => {
    const isLast = index === path.length - 1;
    const sideLabel = entry.side === "left" ? "kiri" : "kanan";
    const comparison = entry.side === "left" ? "<" : ">";
    const description = isLast
      ? `Bandingkan ${value} dengan node ${entry.node.id} bernilai ${entry.node.value}: ${value} ${comparison} ${entry.node.value}, slot anak ${sideLabel} kosong; node baru akan disisipkan pada depth ${insertDepth}.`
      : `Bandingkan ${value} dengan node ${entry.node.id} bernilai ${entry.node.value}: ${value} ${comparison} ${entry.node.value}, lanjut ke anak ${sideLabel} (node ${entry.nextId}).`;

    steps.push({
      stepIndex: steps.length,
      description,
      nodes: cloneNodes(markNodeStatus(base, entry.node.id, "highlight")),
      pseudocodeLine: isLast ? 4 : 3,
    });
  });

  const newId = createNodeId(BST_PREFIX, nextIdCounter);
  const addedNode: NodeModel = {
    id: newId,
    value,
    status: "active",
    leftId: null,
    rightId: null,
  };

  const updatedNodes: readonly NodeModel[] = base.map((node) => {
    if (node.id !== parent.id) {
      return { ...node, status: "default" as const };
    }

    return insertSide === "left"
      ? { ...node, status: "default" as const, leftId: newId }
      : { ...node, status: "default" as const, rightId: newId };
  });
  const afterInsert: readonly NodeModel[] = [...updatedNodes, addedNode];

  const finalStep: OperationStep = {
    stepIndex: steps.length,
    description: `Node baru ${newId} bernilai ${value} disisipkan sebagai anak ${insertSide === "left" ? "kiri" : "kanan"} node ${parent.id} pada depth ${insertDepth}.`,
    nodes: cloneNodes(afterInsert),
    pseudocodeLine: 4,
  };
  steps.push(finalStep);

  const finalNodes = cloneNodes(afterInsert);
  const result: OperationResult = {
    success: true,
    structure: BST,
    operation: "insert",
    message: `Insert berhasil. Nilai ${value} ditambahkan ke BST sebagai anak ${insertSide === "left" ? "kiri" : "kanan"} node ${parent.id}.`,
    output: { kind: "none" },
    steps,
    finalNodes,
    complexity,
  };

  return { result, nextIdCounter: nextIdCounter + 1 };
}

function handleSearch(
  base: readonly NodeModel[],
  originalNodes: readonly NodeModel[],
  value: number,
  nextIdCounter: number,
  complexity: ComplexityInfo,
): EngineOperationResult {
  const steps: OperationStep[] = [
    {
      stepIndex: 0,
      description:
        base.length === 0
          ? `State awal BST kosong. Siap menjalankan search(${value}).`
          : `State awal BST: ${describeTree(base)}. Siap menjalankan search(${value}).`,
      nodes: cloneNodes(base),
      pseudocodeLine: 1,
    },
  ];

  if (base.length === 0) {
    steps.push({
      stepIndex: steps.length,
      description: `BST kosong; tidak ada node untuk ditelusuri. Nilai ${value} tidak ditemukan.`,
      nodes: cloneNodes(base),
      pseudocodeLine: 4,
    });
    return notFoundOutcome(
      "search",
      value,
      originalNodes,
      steps,
      complexity,
      nextIdCounter,
    );
  }

  const nodeMap = buildNodeMap(base);
  let current: NodeModel | undefined = nodeMap.get(base[0].id);

  while (current !== undefined) {
    if (current.value === value) {
      const foundNodes = markNodeStatus(base, current.id, "found");
      steps.push({
        stepIndex: steps.length,
        description: `Penelusuran mencapai node ${current.id}: nilai ${current.value} cocok dengan target ${value}.`,
        nodes: cloneNodes(foundNodes),
        pseudocodeLine: 3,
      });

      const finalNodes = cloneNodes(foundNodes);
      const result: OperationResult = {
        success: true,
        structure: BST,
        operation: "search",
        message: `Search berhasil. Nilai ${value} ditemukan pada node ${current.id}.`,
        output: { kind: "value", value: current.value },
        steps,
        finalNodes,
        complexity,
      };

      return { result, nextIdCounter };
    }

    const goLeft = value < current.value;
    const nextId = goLeft ? current.leftId : current.rightId;
    const directionLabel = goLeft ? "kiri" : "kanan";
    const comparison = goLeft ? "<" : ">";
    const description = nextId
      ? `Periksa node ${current.id} bernilai ${current.value}: ${value} ${comparison} ${current.value}, lanjut ke anak ${directionLabel} (node ${nextId}).`
      : `Periksa node ${current.id} bernilai ${current.value}: ${value} ${comparison} ${current.value}, anak ${directionLabel} null; penelusuran berakhir dan nilai ${value} tidak ditemukan.`;

    steps.push({
      stepIndex: steps.length,
      description,
      nodes: cloneNodes(markNodeStatus(base, current.id, "highlight")),
      pseudocodeLine: nextId ? 2 : 4,
    });

    if (!nextId) {
      break;
    }

    current = nodeMap.get(nextId);
  }

  return notFoundOutcome(
    "search",
    value,
    originalNodes,
    steps,
    complexity,
    nextIdCounter,
  );
}

function handleDelete(
  base: readonly NodeModel[],
  originalNodes: readonly NodeModel[],
  value: number,
  nextIdCounter: number,
  complexity: ComplexityInfo,
): EngineOperationResult {
  const steps: OperationStep[] = [
    {
      stepIndex: 0,
      description:
        base.length === 0
          ? `State awal BST kosong. Siap menjalankan delete(${value}).`
          : `State awal BST: ${describeTree(base)}. Siap menjalankan delete(${value}).`,
      nodes: cloneNodes(base),
      pseudocodeLine: 1,
    },
  ];

  if (base.length === 0) {
    steps.push({
      stepIndex: steps.length,
      description: `BST kosong; tidak ada node untuk ditelusuri. Nilai ${value} tidak ditemukan.`,
      nodes: cloneNodes(base),
      pseudocodeLine: 3,
    });
    return notFoundOutcome(
      "delete",
      value,
      originalNodes,
      steps,
      complexity,
      nextIdCounter,
    );
  }

  const nodeMap = buildNodeMap(base);
  let current: NodeModel | undefined = nodeMap.get(base[0].id);
  let parentId: string | null = null;
  let sideFromParent: ChildSide | null = null;
  let target: NodeModel | null = null;

  while (current !== undefined) {
    if (current.value === value) {
      target = current;
      steps.push({
        stepIndex: steps.length,
        description: `Penelusuran mencapai node ${current.id}: nilai ${current.value} cocok dengan target ${value} dan akan dihapus.`,
        nodes: cloneNodes(markNodeStatus(base, current.id, "found")),
        pseudocodeLine: 4,
      });
      break;
    }

    const goLeft = value < current.value;
    const nextId = goLeft ? current.leftId : current.rightId;
    const directionLabel = goLeft ? "kiri" : "kanan";
    const comparison = goLeft ? "<" : ">";
    const description = nextId
      ? `Periksa node ${current.id} bernilai ${current.value}: ${value} ${comparison} ${current.value}, lanjut ke anak ${directionLabel} (node ${nextId}).`
      : `Periksa node ${current.id} bernilai ${current.value}: ${value} ${comparison} ${current.value}, anak ${directionLabel} null; penelusuran berakhir dan nilai ${value} tidak ditemukan.`;

    steps.push({
      stepIndex: steps.length,
      description,
      nodes: cloneNodes(markNodeStatus(base, current.id, "highlight")),
      pseudocodeLine: nextId ? 2 : 3,
    });

    if (!nextId) {
      break;
    }

    parentId = current.id;
    sideFromParent = goLeft ? "left" : "right";
    current = nodeMap.get(nextId);
  }

  if (target === null) {
    return notFoundOutcome(
      "delete",
      value,
      originalNodes,
      steps,
      complexity,
      nextIdCounter,
    );
  }

  const targetId = target.id;
  const targetValue = target.value;
  const leftId = target.leftId ?? null;
  const rightId = target.rightId ?? null;
  let remaining: readonly NodeModel[];
  let mutationDescription: string;
  let mutationLine: number;

  if (leftId === null && rightId === null) {
    if (parentId === null) {
      remaining = [];
      mutationLine = 6;
      mutationDescription = `Node ${targetId} bernilai ${targetValue} adalah root tanpa anak; node dihapus dan BST menjadi kosong.`;
    } else {
      remaining = base
        .filter((node) => node.id !== targetId)
        .map((node) =>
          node.id === parentId
            ? {
                ...node,
                status: "default" as const,
                ...(sideFromParent === "left"
                  ? { leftId: null }
                  : { rightId: null }),
              }
            : { ...node, status: "default" as const },
        );
      mutationLine = 6;
      mutationDescription = `Node daun ${targetId} bernilai ${targetValue} dihapus; pointer ${sideFromParent === "left" ? "kiri" : "kanan"} node ${parentId} diatur menjadi null.`;
    }
  } else if (leftId === null || rightId === null) {
    const childId = (leftId ?? rightId) as string;

    if (parentId === null) {
      const withoutTarget = base
        .filter((node) => node.id !== targetId)
        .map((node) => ({ ...node, status: "default" as const }));
      const childIndex = withoutTarget.findIndex(
        (node) => node.id === childId,
      );
      const child = withoutTarget[childIndex];
      remaining = [
        child,
        ...withoutTarget.filter((_, index) => index !== childIndex),
      ];
      mutationLine = 7;
      mutationDescription = `Node root ${targetId} bernilai ${targetValue} dengan satu anak dihapus; node ${childId} bernilai ${child?.value ?? "?"} menjadi root baru pada depth 0.`;
    } else {
      remaining = base
        .filter((node) => node.id !== targetId)
        .map((node) => {
          if (node.id !== parentId) {
            return { ...node, status: "default" as const };
          }

          return sideFromParent === "left"
            ? { ...node, status: "default" as const, leftId: childId }
            : { ...node, status: "default" as const, rightId: childId };
        });
      mutationLine = 7;
      mutationDescription = `Node ${targetId} bernilai ${targetValue} dengan satu anak dihapus; pointer ${sideFromParent === "left" ? "kiri" : "kanan"} node ${parentId} disambungkan langsung ke anak ${childId}.`;
    }
  } else {
    let successorParentId = targetId;
    let successorId: string = rightId;
    let successor = nodeMap.get(successorId);

    while (successor !== undefined && successor.leftId) {
      successorParentId = successorId;
      successorId = successor.leftId;
      successor = nodeMap.get(successorId);
    }

    if (successor === undefined) {
      return errorOutcome(
        "delete",
        "UNSUPPORTED_OPERATION",
        `In-order successor untuk node ${targetId} tidak dapat ditemukan.`,
        originalNodes,
        nextIdCounter,
      );
    }

    const successorRightId = successor.rightId ?? null;

    steps.push({
      stepIndex: steps.length,
      description: `In-order successor untuk node ${targetId} (nilai ${targetValue}) adalah node ${successor.id} bernilai ${successor.value}, yaitu node terkecil di subtree kanan. Nilai successor akan disalin ke node target lalu node successor dihapus dalam satu langkah atomik.`,
      nodes: cloneNodes(markNodeStatus(base, successor.id, "highlight")),
      pseudocodeLine: 5,
    });

    const withoutSuccessor = base.filter(
      (node) => node.id !== successor.id,
    );
    remaining = withoutSuccessor.map((node) => {
      if (node.id === targetId) {
        const updatedRightId =
          successorParentId === targetId
            ? successorRightId
            : (node.rightId ?? null);
        return {
          ...node,
          status: "default" as const,
          value: successor.value,
          rightId: updatedRightId,
        };
      }

      if (node.id === successorParentId) {
        return {
          ...node,
          status: "default" as const,
          leftId: successorRightId,
        };
      }

      return { ...node, status: "default" as const };
    });

    mutationLine = 8;
    mutationDescription = `Copy-successor atomik: nilai ${successor.value} dari node successor ${successor.id} disalin ke node ${targetId} (ID target dipertahankan); node successor ${successor.id} dihapus dan pointer anak kirinya digantikan ${successorRightId ?? "null"}.`;
  }

  steps.push({
    stepIndex: steps.length,
    description: mutationDescription,
    nodes: cloneNodes(remaining),
    pseudocodeLine: mutationLine,
  });

  const finalNodes = cloneNodes(remaining);
  const result: OperationResult = {
    success: true,
    structure: BST,
    operation: "delete",
    message: `Delete berhasil. Nilai ${targetValue} dihapus dari BST.`,
    output: { kind: "value", value: targetValue },
    steps,
    finalNodes,
    complexity,
  };

  return { result, nextIdCounter };
}

function collectTraversalOrder(
  base: readonly NodeModel[],
  operation: TraversalOperation,
): readonly NodeModel[] {
  if (base.length === 0) {
    return [];
  }

  const nodeMap = buildNodeMap(base);
  const root = nodeMap.get(base[0].id);
  if (root === undefined) {
    return [];
  }

  if (operation === "inOrder") {
    const order: NodeModel[] = [];
    const stack: NodeModel[] = [];
    let current: NodeModel | undefined = root;

    while (current !== undefined || stack.length > 0) {
      while (current !== undefined) {
        stack.push(current);
        current = current.leftId ? nodeMap.get(current.leftId) : undefined;
      }

      const node = stack.pop();
      if (node === undefined) {
        break;
      }

      order.push(node);
      current = node.rightId ? nodeMap.get(node.rightId) : undefined;
    }

    return order;
  }

  if (operation === "preOrder") {
    const order: NodeModel[] = [];
    const stack: NodeModel[] = [root];

    while (stack.length > 0) {
      const node = stack.pop();
      if (node === undefined) {
        continue;
      }

      order.push(node);

      if (node.rightId) {
        const right = nodeMap.get(node.rightId);
        if (right !== undefined) {
          stack.push(right);
        }
      }

      if (node.leftId) {
        const left = nodeMap.get(node.leftId);
        if (left !== undefined) {
          stack.push(left);
        }
      }
    }

    return order;
  }

  const reversed: NodeModel[] = [];
  const stack: NodeModel[] = [root];

  while (stack.length > 0) {
    const node = stack.pop();
    if (node === undefined) {
      continue;
    }

    reversed.push(node);

    if (node.leftId) {
      const left = nodeMap.get(node.leftId);
      if (left !== undefined) {
        stack.push(left);
      }
    }

    if (node.rightId) {
      const right = nodeMap.get(node.rightId);
      if (right !== undefined) {
        stack.push(right);
      }
    }
  }

  return reversed.reverse();
}

function handleTraversal(
  base: readonly NodeModel[],
  operation: TraversalOperation,
  nextIdCounter: number,
  complexity: ComplexityInfo,
): EngineOperationResult {
  if (base.length === 0) {
    const steps: readonly OperationStep[] = [
      {
        stepIndex: 0,
        description: `BST kosong; traversal ${operation} tidak mengunjungi node apa pun.`,
        nodes: cloneNodes(base),
        outputSoFar: [],
        pseudocodeLine: 5,
      },
    ];

    return {
      result: {
        success: true,
        structure: BST,
        operation,
        message: `Traversal ${operation} berhasil. BST kosong sehingga tidak ada nilai yang dikunjungi.`,
        output: { kind: "values", values: [] },
        steps,
        finalNodes: cloneNodes(base),
        complexity,
      },
      nextIdCounter,
    };
  }

  const visitLine: Record<TraversalOperation, number> = {
    inOrder: 3,
    preOrder: 2,
    postOrder: 4,
  };

  const order = collectTraversalOrder(base, operation);
  const steps: OperationStep[] = [
    {
      stepIndex: 0,
      description: `State awal BST: ${describeTree(base)}. Siap menjalankan traversal ${operation}.`,
      nodes: cloneNodes(base),
      outputSoFar: [],
      pseudocodeLine: 1,
    },
  ];
  const visitedIds = new Set<string>();
  const values: number[] = [];

  for (const node of order) {
    visitedIds.add(node.id);
    values.push(node.value);

    steps.push({
      stepIndex: steps.length,
      description: `Kunjungi node ${node.id} bernilai ${node.value} (${operation}, urutan ke-${values.length} dari ${order.length}).`,
      nodes: cloneNodes(markVisitedStatuses(base, visitedIds)),
      outputSoFar: [...values],
      pseudocodeLine: visitLine[operation],
    });
  }

  steps.push({
    stepIndex: steps.length,
    description: `Traversal ${operation} selesai dengan urutan nilai: ${values.join(", ")}. Struktur BST tidak berubah.`,
    nodes: cloneNodes(base),
    outputSoFar: [...values],
    pseudocodeLine: 5,
  });

  const finalNodes = cloneNodes(base);
  const result: OperationResult = {
    success: true,
    structure: BST,
    operation,
    message: `Traversal ${operation} berhasil. Urutan nilai: ${values.join(", ")}.`,
    output: { kind: "values", values: [...values] },
    steps,
    finalNodes,
    complexity,
  };

  return { result, nextIdCounter };
}

/**
 * Menjalankan operasi Binary Search Tree dengan konvensi flat:
 * `nodes[0]` adalah root dan relasi pohon dibaca dari `leftId`/`rightId`.
 * `nextIdCounter` adalah nomor urut node baru berikutnya (mulai dari 1)
 * dan hanya bertambah saat insert berhasil.
 */
export function executeBstOperation(
  nodes: readonly NodeModel[],
  request: OperationRequest,
  nextIdCounter: number,
): EngineOperationResult {
  if (request.structure !== BST) {
    return errorOutcome(
      request.operation,
      "UNSUPPORTED_OPERATION",
      `Operasi ${request.operation} tidak didukung untuk struktur BST.`,
      nodes,
      nextIdCounter,
    );
  }

  if (!isOperationSupported(BST, request.operation)) {
    return errorOutcome(
      request.operation,
      "UNSUPPORTED_OPERATION",
      `Operasi ${request.operation} tidak didukung untuk struktur BST.`,
      nodes,
      nextIdCounter,
    );
  }

  let normalizedValue: number | undefined;

  if (isValueRequired(request.operation)) {
    if (request.value === undefined) {
      return errorOutcome(
        request.operation,
        "INVALID_VALUE",
        `Nilai wajib diisi untuk operasi ${request.operation}.`,
        nodes,
        nextIdCounter,
      );
    }

    const parsed = parseInputValue(request.value);
    if (!parsed.ok) {
      return errorOutcome(
        request.operation,
        "INVALID_VALUE",
        parsed.message,
        nodes,
        nextIdCounter,
      );
    }

    normalizedValue = parsed.value;
  }

  const normalized: OperationRequest =
    normalizedValue === undefined
      ? request
      : { ...request, value: normalizedValue };

  const complexity = getComplexity(BST, normalized.operation);
  if (complexity === undefined) {
    return errorOutcome(
      normalized.operation,
      "UNSUPPORTED_OPERATION",
      `Operasi ${normalized.operation} tidak didukung untuk struktur BST.`,
      nodes,
      nextIdCounter,
    );
  }

  const base = resetNodeStatuses(nodes);

  switch (normalized.operation) {
    case "insert": {
      const value = normalized.value;
      if (value === undefined) {
        return errorOutcome(
          "insert",
          "INVALID_VALUE",
          "Nilai wajib diisi untuk operasi insert.",
          nodes,
          nextIdCounter,
        );
      }

      return handleInsert(base, nodes, value, nextIdCounter, complexity);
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

      return handleSearch(base, nodes, value, nextIdCounter, complexity);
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

      return handleDelete(base, nodes, value, nextIdCounter, complexity);
    }

    case "inOrder":
    case "preOrder":
    case "postOrder":
      return handleTraversal(
        base,
        normalized.operation,
        nextIdCounter,
        complexity,
      );

    default:
      return errorOutcome(
        normalized.operation,
        "UNSUPPORTED_OPERATION",
        `Operasi ${normalized.operation} tidak didukung untuk struktur BST.`,
        nodes,
        nextIdCounter,
      );
  }
}
