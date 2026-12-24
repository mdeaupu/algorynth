export type StructureType = "stack" | "queue" | "linked-list" | "bst";

export type NodeStatus = "default" | "active" | "highlight" | "found" | "error";

export interface NodeModel {
  id: string;
  value: number;
  status?: NodeStatus;
  nextId?: string | null; // Linked List
  leftId?: string | null; // BST
  rightId?: string | null; // BST
}

export interface ComplexityInfo {
  operation: string;
  timeBest: string;
  timeAverage: string;
  timeWorst: string;
  space: string;
}

export interface OperationStep {
  stepIndex: number;
  description: string;
  nodes: NodeModel[];
  activeNodeIds: string[];
  highlightValue?: number;
}

export interface OperationResult {
  success: boolean;
  message: string;
  errorCode?: string;
  steps: OperationStep[];
  finalNodes: NodeModel[];
  complexity: ComplexityInfo;
}

export interface OperationRequest {
  structure: StructureType;
  operation: string;
  value?: number;
}
