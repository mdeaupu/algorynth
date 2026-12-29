import { useState, type FormEvent } from "react";
import type {
  OperationName,
  OperationRequest,
  StructureType,
} from "../../models/types";
import {
  isValueRequired,
  OPERATIONS_BY_STRUCTURE,
} from "../../core/constants";
import { OPERATION_META } from "../labels";
import {
  IconPlay,
  IconSample,
  IconClear,
  IconWarning,
  IconError,
} from "../icons";

export interface OperationFormProps {
  readonly structure: StructureType;
  readonly selectedOperation: OperationName;
  readonly onSelectOperation: (operation: OperationName) => void;
  readonly onRun: (request: OperationRequest) => void;
  readonly onLoadSample: () => void;
  readonly onClear: () => void;
  readonly canClear: boolean;
  /** Pesan error validasi dari core (feedback sesi). */
  readonly feedback: string | null;
  /** Pesan peringatan VALUE_NOT_FOUND dari run terakhir. */
  readonly warning: string | null;
}

const INTEGER_PATTERN = /^-?\d+$/;

export function OperationForm({
  structure,
  selectedOperation,
  onSelectOperation,
  onRun,
  onLoadSample,
  onClear,
  canClear,
  feedback,
  warning,
}: OperationFormProps) {
  const operations = OPERATIONS_BY_STRUCTURE[structure];
  const [valueText, setValueText] = useState("");
  const needsValue = isValueRequired(selectedOperation);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // UI hanya meneruskan input apa adanya; validasi ketat tetap di core.
    // Nilai non-integer dikirim sebagai NaN agar core menolak dengan
    // INVALID_VALUE, dan input kosong dikirim tanpa field `value`.
    let value: number | undefined;
    if (needsValue) {
      const trimmed = valueText.trim();
      if (trimmed.length > 0) {
        value = INTEGER_PATTERN.test(trimmed)
          ? Number(trimmed)
          : Number.NaN;
      }
    }

    const request: OperationRequest =
      value === undefined
        ? { structure, operation: selectedOperation }
        : { structure, operation: selectedOperation, value };

    onRun(request);
  };

  const handleSelectOperation = (operation: OperationName) => {
    onSelectOperation(operation);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3" noValidate>
      <div>
        <p
          id={`operation-label-${structure}`}
          className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-ink-muted"
        >
          Operasi yang didukung
        </p>
        <div
          role="radiogroup"
          aria-labelledby={`operation-label-${structure}`}
          className="grid grid-cols-3 gap-1.5 sm:gap-2"
        >
          {operations.map((operation) => {
            const active = operation === selectedOperation;
            const meta = OPERATION_META[operation];

            return (
              <button
                key={operation}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => handleSelectOperation(operation)}
                className={[
                  "min-h-10 rounded-lg border px-2 py-2 text-sm font-medium leading-tight transition-colors",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                  active
                    ? "border-primary bg-primary text-white shadow-sm"
                    : "border-border bg-surface text-ink hover:border-border-strong hover:bg-surface-muted",
                ].join(" ")}
              >
                {meta.label}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs leading-relaxed text-ink-muted">
          {OPERATION_META[selectedOperation].hint}
        </p>
      </div>

      {needsValue ? (
        <div className="space-y-1">
          <label
            htmlFor={`value-${structure}`}
            className="block text-sm font-medium text-ink"
          >
            Nilai{" "}
            <span className="font-normal text-ink-muted">
              (bilangan bulat -999 sampai 999)
            </span>
          </label>
          <input
            id={`value-${structure}`}
            name="value"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={valueText}
            onChange={(event) => setValueText(event.currentTarget.value)}
            placeholder="Contoh: 42"
            aria-describedby={`value-help-${structure}`}
            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-ink placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:max-w-56"
          />
          <p
            id={`value-help-${structure}`}
            className="text-xs text-ink-muted"
          >
            Hanya bilangan bulat biasa (bukan desimal atau notasi eksponen).
          </p>
        </div>
      ) : null}

      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-primary bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <IconPlay width="14" height="14" />
          Jalankan Operasi
        </button>
        <button
          type="button"
          onClick={onLoadSample}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <IconSample width="15" height="15" />
          Contoh Data
        </button>
        <button
          type="button"
          onClick={onClear}
          disabled={!canClear}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-danger hover:bg-danger-soft hover:text-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
        >
          <IconClear width="15" height="15" />
          Kosongkan Struktur
        </button>
      </div>

      {feedback !== null ? (
        <div
          role="alert"
          aria-live="assertive"
          className="flex items-start gap-2 rounded-lg border border-danger bg-danger-soft p-3 text-danger"
        >
          <IconError width="16" height="16" className="mt-0.5 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wide">
              Kesalahan validasi
            </p>
            <p className="mt-0.5 text-sm leading-relaxed break-words">
              {feedback}
            </p>
          </div>
        </div>
      ) : null}

      {warning !== null ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2 rounded-lg border border-warning bg-warning-soft p-3 text-warning"
        >
          <IconWarning width="16" height="16" className="mt-0.5 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wide">
              Peringatan · nilai tidak ditemukan
            </p>
            <p className="mt-0.5 text-sm leading-relaxed break-words">
              {warning}
            </p>
          </div>
        </div>
      ) : null}
    </form>
  );
}
