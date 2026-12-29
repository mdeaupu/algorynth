import { MAX_VALUE, MIN_VALUE } from "../constants";

export type InputValidationResult =
  | { readonly ok: true; readonly value: number }
  | {
      readonly ok: false;
      readonly errorCode: "INVALID_VALUE";
      readonly message: string;
    };

const EMPTY_VALUE_MESSAGE = "Nilai tidak boleh kosong.";
const INTEGER_FORMAT_MESSAGE =
  "Nilai harus berupa bilangan bulat tanpa desimal, notasi eksponen, atau karakter lain.";
const RANGE_MESSAGE = `Nilai harus berada dalam rentang ${MIN_VALUE} sampai ${MAX_VALUE}.`;

function invalid(message: string): InputValidationResult {
  return {
    ok: false,
    errorCode: "INVALID_VALUE",
    message,
  };
}

function normalizeInRange(value: number): InputValidationResult {
  if (value < MIN_VALUE || value > MAX_VALUE) {
    return invalid(RANGE_MESSAGE);
  }

  return {
    ok: true,
    value: value === 0 ? 0 : value,
  };
}

export function parseInputValue(raw: unknown): InputValidationResult {
  if (typeof raw === "number") {
    if (!Number.isFinite(raw)) {
      return invalid(INTEGER_FORMAT_MESSAGE);
    }

    if (!Number.isInteger(raw)) {
      return invalid(INTEGER_FORMAT_MESSAGE);
    }

    return normalizeInRange(raw);
  }

  if (typeof raw === "string") {
    const trimmed = raw.trim();

    if (trimmed.length === 0) {
      return invalid(EMPTY_VALUE_MESSAGE);
    }

    if (!/^-?\d+$/.test(trimmed)) {
      return invalid(INTEGER_FORMAT_MESSAGE);
    }

    return normalizeInRange(Number(trimmed));
  }

  return invalid(INTEGER_FORMAT_MESSAGE);
}
