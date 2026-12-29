import type {
  NodeModel,
  OperationRequest,
  StructureType,
} from "../../models/types";
import { executeBstOperation } from "./bst";
import type { EngineOperationResult } from "./helpers";
import { executeLinkedListOperation } from "./linkedList";
import { executeQueueOperation } from "./queue";
import { executeStackOperation } from "./stack";

export type { EngineOperationResult } from "./helpers";

/**
 * Meneruskan permintaan operasi ke engine struktur yang sesuai.
 * Engine tetap memvalidasi kecocokan `request.structure` dengan struktur target
 * sehingga permintaan yang tidak didukung ditolak dengan `UNSUPPORTED_OPERATION`.
 */
export function executeOperation(
  structure: StructureType,
  nodes: readonly NodeModel[],
  request: OperationRequest,
  nextIdCounter: number,
): EngineOperationResult {
  switch (structure) {
    case "stack":
      return executeStackOperation(nodes, request, nextIdCounter);
    case "queue":
      return executeQueueOperation(nodes, request, nextIdCounter);
    case "linked-list":
      return executeLinkedListOperation(nodes, request, nextIdCounter);
    case "bst":
      return executeBstOperation(nodes, request, nextIdCounter);
  }
}
