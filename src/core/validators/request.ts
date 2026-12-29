import type {
  OperationName,
  OperationRequest,
  StructureType,
} from "../../models/types";
import {
  MAX_CAPACITY,
  isOperationSupported,
  isValueRequired,
} from "../constants";
import { parseInputValue } from "./input";

export type RequestValidationErrorCode =
  | "INVALID_VALUE"
  | "UNSUPPORTED_OPERATION"
  | "EMPTY_STRUCTURE"
  | "CAPACITY_EXCEEDED";

export type RequestValidationResult =
  | { readonly ok: true; readonly request: OperationRequest }
  | {
      readonly ok: false;
      readonly errorCode: RequestValidationErrorCode;
      readonly message: string;
    };

export type EmptyStructureCheckResult =
  | { readonly ok: true }
  | {
      readonly ok: false;
      readonly errorCode: "EMPTY_STRUCTURE";
      readonly message: string;
    };

const STRUCTURE_LABELS: Readonly<Record<StructureType, string>> = {
  stack: "Stack",
  queue: "Queue",
  "linked-list": "Singly Linked List",
  bst: "BST",
};

const UNDERFLOW_OPERATIONS: ReadonlySet<OperationName> = new Set([
  "pop",
  "peek",
  "dequeue",
  "peekFront",
]);

const ADDING_OPERATIONS: ReadonlySet<OperationName> = new Set([
  "push",
  "enqueue",
  "insertHead",
  "insertTail",
  "insert",
]);

function getStructureLabel(structure: StructureType): string {
  return STRUCTURE_LABELS[structure] ?? structure;
}

export function checkStructureNotEmpty(
  structure: StructureType,
  operation: OperationName,
  currentSize: number,
): EmptyStructureCheckResult {
  if (!UNDERFLOW_OPERATIONS.has(operation)) {
    return { ok: true };
  }

  if (currentSize <= 0) {
    return {
      ok: false,
      errorCode: "EMPTY_STRUCTURE",
      message: `${getStructureLabel(structure)} masih kosong. Operasi ${operation} tidak dapat dijalankan.`,
    };
  }

  return { ok: true };
}

export function validateOperationRequest(
  request: OperationRequest,
  currentSize: number,
): RequestValidationResult {
  const { structure, operation } = request;

  if (!isOperationSupported(structure, operation)) {
    return {
      ok: false,
      errorCode: "UNSUPPORTED_OPERATION",
      message: `Operasi ${operation} tidak didukung untuk struktur ${getStructureLabel(structure)}.`,
    };
  }

  let normalizedValue: number | undefined;

  if (isValueRequired(operation)) {
    if (request.value === undefined) {
      return {
        ok: false,
        errorCode: "INVALID_VALUE",
        message: `Nilai wajib diisi untuk operasi ${operation}.`,
      };
    }

    const valueResult = parseInputValue(request.value);

    if (!valueResult.ok) {
      return valueResult;
    }

    normalizedValue = valueResult.value;
  }

  const emptyCheck = checkStructureNotEmpty(
    structure,
    operation,
    currentSize,
  );

  if (!emptyCheck.ok) {
    return emptyCheck;
  }

  if (
    ADDING_OPERATIONS.has(operation) &&
    currentSize >= MAX_CAPACITY[structure]
  ) {
    return {
      ok: false,
      errorCode: "CAPACITY_EXCEEDED",
      message: `${getStructureLabel(structure)} sudah penuh (maksimal ${MAX_CAPACITY[structure]} node). Operasi ${operation} tidak dapat dijalankan.`,
    };
  }

  return {
    ok: true,
    request:
      normalizedValue === undefined
        ? request
        : { ...request, value: normalizedValue },
  };
}
