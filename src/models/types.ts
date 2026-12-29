export type StructureType = "stack" | "queue" | "linked-list" | "bst";

export type NodeId = string;

export type OperationName =
  | "push"
  | "pop"
  | "peek"
  | "enqueue"
  | "dequeue"
  | "peekFront"
  | "insertHead"
  | "insertTail"
  | "delete"
  | "search"
  | "insert"
  | "inOrder"
  | "preOrder"
  | "postOrder";

export type ErrorCode =
  | "INVALID_VALUE"
  | "UNSUPPORTED_OPERATION"
  | "EMPTY_STRUCTURE"
  | "DUPLICATE_VALUE"
  | "CAPACITY_EXCEEDED"
  | "DEPTH_LIMIT_EXCEEDED"
  | "VALUE_NOT_FOUND";

export type NodeStatus = "default" | "active" | "highlight" | "found" | "error";

export type PlaybackStatus = "idle" | "playing" | "paused" | "completed";

export type OperationOutput =
  | { readonly kind: "none" }
  | { readonly kind: "value"; readonly value: number }
  | { readonly kind: "values"; readonly values: readonly number[] };

export interface NodeModel {
  readonly id: NodeId;
  readonly value: number;
  readonly status: NodeStatus;
  readonly nextId?: NodeId | null;
  readonly leftId?: NodeId | null;
  readonly rightId?: NodeId | null;
}

export interface ComplexityInfo {
  readonly operation: OperationName;
  readonly timeBest: string;
  readonly timeAverage: string;
  readonly timeWorst: string;
  readonly space: string;
}

export interface OperationStep {
  readonly stepIndex: number;
  readonly description: string;
  readonly pseudocodeLine?: number;
  readonly nodes: readonly NodeModel[];
  readonly outputSoFar?: readonly number[];
}

export interface OperationRequest {
  readonly structure: StructureType;
  readonly operation: OperationName;
  readonly value?: number;
}

export interface OperationResult {
  readonly success: boolean;
  readonly structure: StructureType;
  readonly operation: OperationName;
  readonly errorCode?: ErrorCode;
  readonly message: string;
  readonly output: OperationOutput;
  readonly steps: readonly OperationStep[];
  readonly finalNodes: readonly NodeModel[];
  readonly complexity: ComplexityInfo;
}

export interface VisualizationState {
  readonly structure: StructureType;
  readonly nodes: readonly NodeModel[];
  readonly stepIndex: number;
  readonly stepCount: number;
  readonly playback: PlaybackStatus;
  readonly description: string;
  readonly output: OperationOutput;
  readonly complexity: ComplexityInfo;
}
