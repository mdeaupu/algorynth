import type {
  ComplexityInfo,
  OperationName,
  StructureType,
} from "../models/types";

export const MIN_VALUE = -999;
export const MAX_VALUE = 999;

export const BST_MAX_DEPTH = 5;

export const MAX_CAPACITY: Readonly<Record<StructureType, number>> = {
  stack: 12,
  queue: 12,
  "linked-list": 12,
  bst: 15,
};

export const OPERATIONS_BY_STRUCTURE = {
  stack: ["push", "pop", "peek"],
  queue: ["enqueue", "dequeue", "peekFront"],
  "linked-list": ["insertHead", "insertTail", "delete", "search"],
  bst: ["insert", "search", "delete", "inOrder", "preOrder", "postOrder"],
} as const satisfies Readonly<Record<StructureType, readonly OperationName[]>>;

export const OPERATIONS_REQUIRING_VALUE = [
  "push",
  "enqueue",
  "insertHead",
  "insertTail",
  "delete",
  "search",
  "insert",
] as const satisfies readonly OperationName[];

export const OPERATIONS_WITHOUT_VALUE = [
  "pop",
  "peek",
  "dequeue",
  "peekFront",
  "inOrder",
  "preOrder",
  "postOrder",
] as const satisfies readonly OperationName[];

const OPERATIONS_REQUIRING_VALUE_SET: ReadonlySet<OperationName> = new Set(
  OPERATIONS_REQUIRING_VALUE,
);

export function isOperationSupported(
  structure: StructureType,
  operation: OperationName,
): boolean {
  const operations: readonly OperationName[] | undefined =
    OPERATIONS_BY_STRUCTURE[structure];

  return operations !== undefined && operations.includes(operation);
}

export function isValueRequired(operation: OperationName): boolean {
  return OPERATIONS_REQUIRING_VALUE_SET.has(operation);
}

type OperationsForStructure<S extends StructureType> =
  (typeof OPERATIONS_BY_STRUCTURE)[S][number];

export const COMPLEXITY_BY_STRUCTURE = {
  stack: {
    push: {
      operation: "push",
      timeBest: "O(1)",
      timeAverage: "O(1)",
      timeWorst: "O(1)",
      space: "O(1)",
    },
    pop: {
      operation: "pop",
      timeBest: "O(1)",
      timeAverage: "O(1)",
      timeWorst: "O(1)",
      space: "O(1)",
    },
    peek: {
      operation: "peek",
      timeBest: "O(1)",
      timeAverage: "O(1)",
      timeWorst: "O(1)",
      space: "O(1)",
    },
  },
  queue: {
    enqueue: {
      operation: "enqueue",
      timeBest: "O(1)",
      timeAverage: "O(1)",
      timeWorst: "O(1)",
      space: "O(1)",
    },
    dequeue: {
      operation: "dequeue",
      timeBest: "O(1)",
      timeAverage: "O(1)",
      timeWorst: "O(1)",
      space: "O(1)",
    },
    peekFront: {
      operation: "peekFront",
      timeBest: "O(1)",
      timeAverage: "O(1)",
      timeWorst: "O(1)",
      space: "O(1)",
    },
  },
  "linked-list": {
    insertHead: {
      operation: "insertHead",
      timeBest: "O(1)",
      timeAverage: "O(1)",
      timeWorst: "O(1)",
      space: "O(1)",
    },
    insertTail: {
      operation: "insertTail",
      timeBest: "O(1)",
      timeAverage: "O(1)",
      timeWorst: "O(1)",
      space: "O(1)",
    },
    delete: {
      operation: "delete",
      timeBest: "O(1)",
      timeAverage: "O(n)",
      timeWorst: "O(n)",
      space: "O(1)",
    },
    search: {
      operation: "search",
      timeBest: "O(1)",
      timeAverage: "O(n)",
      timeWorst: "O(n)",
      space: "O(1)",
    },
  },
  bst: {
    insert: {
      operation: "insert",
      timeBest: "O(log n)",
      timeAverage: "O(log n)",
      timeWorst: "O(n)",
      space: "O(1)",
    },
    search: {
      operation: "search",
      timeBest: "O(log n)",
      timeAverage: "O(log n)",
      timeWorst: "O(n)",
      space: "O(1)",
    },
    delete: {
      operation: "delete",
      timeBest: "O(log n)",
      timeAverage: "O(log n)",
      timeWorst: "O(n)",
      space: "O(1)",
    },
    inOrder: {
      operation: "inOrder",
      timeBest: "O(n)",
      timeAverage: "O(n)",
      timeWorst: "O(n)",
      space: "O(n)",
    },
    preOrder: {
      operation: "preOrder",
      timeBest: "O(n)",
      timeAverage: "O(n)",
      timeWorst: "O(n)",
      space: "O(n)",
    },
    postOrder: {
      operation: "postOrder",
      timeBest: "O(n)",
      timeAverage: "O(n)",
      timeWorst: "O(n)",
      space: "O(n)",
    },
  },
} as const satisfies {
  readonly [S in StructureType]: Readonly<
    Record<OperationsForStructure<S>, ComplexityInfo>
  >;
};

export function getComplexity(
  structure: StructureType,
  operation: OperationName,
): ComplexityInfo | undefined {
  const table = COMPLEXITY_BY_STRUCTURE[structure] as Readonly<
    Partial<Record<OperationName, ComplexityInfo>>
  >;

  return table[operation];
}
