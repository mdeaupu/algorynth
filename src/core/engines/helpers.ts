import type {
  ComplexityInfo,
  ErrorCode,
  NodeModel,
  OperationName,
  OperationResult,
  StructureType,
} from "../../models/types";
import { getComplexity } from "../constants";

export interface EngineOperationResult {
  readonly result: OperationResult;
  readonly nextIdCounter: number;
}

/**
 * Menyalin array node dan setiap objek node agar snapshot tidak berbagi
 * referensi dengan state, input, atau langkah lain.
 */
export function cloneNodes(
  nodes: readonly NodeModel[],
): readonly NodeModel[] {
  return nodes.map((node) => ({ ...node }));
}

/**
 * Menyalin node dengan semua status visual dikembalikan ke "default".
 */
export function resetNodeStatuses(
  nodes: readonly NodeModel[],
): readonly NodeModel[] {
  return nodes.map((node) => ({ ...node, status: "default" as const }));
}

/**
 * Membuat ID node deterministik dengan format `${prefix}-${nextId}`.
 */
export function createNodeId(prefix: string, nextId: number): string {
  return `${prefix}-${nextId}`;
}

function unavailableComplexity(operation: OperationName): ComplexityInfo {
  return {
    operation,
    timeBest: "-",
    timeAverage: "-",
    timeWorst: "-",
    space: "-",
  };
}

/**
 * Membentuk OperationResult gagal yang konsisten tanpa mengubah state awal.
 */
export function buildErrorResult(
  structure: StructureType,
  operation: OperationName,
  errorCode: ErrorCode,
  message: string,
  nodes: readonly NodeModel[],
): OperationResult {
  return {
    success: false,
    structure,
    operation,
    errorCode,
    message,
    output: { kind: "none" },
    steps: [],
    finalNodes: cloneNodes(nodes),
    complexity:
      getComplexity(structure, operation) ?? unavailableComplexity(operation),
  };
}
