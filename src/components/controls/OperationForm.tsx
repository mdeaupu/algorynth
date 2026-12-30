import { useState, type ChangeEvent, type FormEvent } from "react";
import type {
  OperationName,
  OperationRequest,
  StructureType,
} from "../../models/types";
import {
  isValueRequired,
  OPERATIONS_BY_STRUCTURE,
} from "../../core/constants";
import { loadSamplePresets, type Preset } from "../../core/samples";
import { OPERATION_META } from "../labels";
import {
  IconPlay,
  IconClear,
  IconWarning,
  IconError,
} from "../icons";

export interface OperationFormProps {
  readonly structure: StructureType;
  readonly selectedOperation: OperationName;
  readonly onSelectOperation: (operation: OperationName) => void;
  readonly onRun: (request: OperationRequest) => void;
  readonly onLoadPreset: (preset: Preset) => void;
  readonly onBatchAdd: (values: readonly number[]) => void;
  readonly onClear: () => void;
  readonly canClear: boolean;
  /** Nilai input saat ini (dikontrol dari luar agar dapat diisi lewat klik node). */
  readonly valueText: string;
  /** Dipanggil saat teks input nilai berubah. */
  readonly onValueChange: (value: string) => void;
  /** Pesan error validasi dari core (feedback sesi). */
  readonly feedback: string | null;
  /** Pesan peringatan VALUE_NOT_FOUND dari run terakhir. */
  readonly warning: string | null;
}

const INTEGER_PATTERN = /^-?\d+$/;

/** Operasi penambahan yang mendukung batch build (input cepat). */
const BATCH_OPERATIONS: ReadonlySet<OperationName> = new Set([
  "push",
  "enqueue",
  "insertHead",
  "insertTail",
  "insert",
]);

export function OperationForm({
  structure,
  selectedOperation,
  onSelectOperation,
  onRun,
  onLoadPreset,
  onBatchAdd,
  onClear,
  canClear,
  valueText,
  onValueChange,
  feedback,
  warning,
}: OperationFormProps) {
  const operations = OPERATIONS_BY_STRUCTURE[structure];
  const presets = loadSamplePresets(structure);
  const needsValue = isValueRequired(selectedOperation);
  const canBatch =
    needsValue && BATCH_OPERATIONS.has(selectedOperation);
  const [batchText, setBatchText] = useState("");
  const [batchOpen, setBatchOpen] = useState(false);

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

  const handlePresetChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const preset = presets.find((item) => item.id === event.currentTarget.value);
    if (preset) {
      onLoadPreset(preset);
    }
  };

  const handleBatchSubmit = () => {
    const values = batchText
      .split(",")
      .map((token) => token.trim())
      .filter((token) => token.length > 0)
      // Token non-integer dikirim sebagai NaN agar core menolak dengan INVALID_VALUE.
      .map((token) => (INTEGER_PATTERN.test(token) ? Number(token) : Number.NaN));

    if (values.length > 0) {
      onBatchAdd(values);
    }
    setBatchText("");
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
          className="grid grid-cols-2 gap-1.5 sm:grid-cols-3"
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
                  "min-h-10 min-w-0 rounded-sm border px-2 py-2 text-sm font-medium leading-tight transition-colors",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                  active
                    ? "border-primary bg-primary-soft text-primary font-semibold"
                    : "border-border bg-surface text-ink hover:border-border-strong hover:bg-surface-muted",
                ].join(" ")}
              >
                {meta.label}
              </button>
            );
          })}
        </div>
        <p className="mt-1.5 text-meta leading-snug text-ink-muted">
          {OPERATION_META[selectedOperation].hint}
        </p>
      </div>

      {needsValue ? (
        <div className="flex flex-col gap-1">
          <label
            htmlFor={`value-${structure}`}
            className="text-sm font-medium text-ink"
          >
            Nilai{" "}
            <span className="font-normal text-ink-muted">
              (bilangan bulat −999 sampai 999)
            </span>
          </label>
          <input
            id={`value-${structure}`}
            name="value"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={valueText}
            onChange={(event) => onValueChange(event.currentTarget.value)}
            placeholder="Contoh: 42"
            aria-describedby={`value-help-${structure}`}
            className="w-full rounded-sm border border-border bg-surface px-3 py-2 text-ink placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          />
          <p id={`value-help-${structure}`} className="text-meta text-ink-muted">
            Hanya bilangan bulat biasa (bukan desimal atau notasi eksponen).
          </p>
        </div>
      ) : null}

      {canBatch ? (
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => setBatchOpen((open) => !open)}
            className="inline-flex items-center gap-1 rounded-sm border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span aria-hidden="true">{batchOpen ? "▾" : "▸"}</span>
            Input Cepat / Batch Build
          </button>
          {batchOpen && (
            <div className="space-y-1.5 rounded-sm border border-border bg-surface-muted p-2.5">
              <label
                htmlFor={`batch-${structure}`}
                className="text-sm font-medium text-ink"
              >
                Masukkan beberapa nilai sekaligus
              </label>
              <input
                id={`batch-${structure}`}
                name="batch"
                type="text"
                autoComplete="off"
                value={batchText}
                onChange={(event) => setBatchText(event.currentTarget.value)}
                placeholder="50, 30, 70, 20, 40"
                className="w-full rounded-sm border border-border bg-surface px-3 py-2 text-ink placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              />
              <p className="text-meta text-ink-muted">
                Untuk input cepat beberapa angka sekaligus (dipisahkan koma);
                tombol <strong>Tambah Semua</strong> hanya memproses daftar ini.
                Proses berhenti pada angka pertama yang tidak valid.
              </p>
              <button
                type="button"
                disabled={batchText.trim().length === 0}
                onClick={handleBatchSubmit}
                className="w-full inline-flex items-center justify-center gap-2 rounded-sm border border-border bg-surface px-4 py-2 text-xs font-medium text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                Tambah Semua
              </button>
            </div>
          )}
        </div>
      ) : null}

      <div className="space-y-1.5">
        <div className="flex gap-2 sm:flex-row">
          <button
            type="submit"
            className="flex-1 min-w-0 inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm border border-primary bg-primary px-4 py-2 text-xs font-semibold text-on-primary transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-sm"
          >
            <IconPlay width="13" height="13" />
            Jalankan
          </button>
          <button
            type="button"
            onClick={onClear}
            disabled={!canClear}
            className="flex-1 min-w-0 inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm border border-border bg-surface px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-danger hover:bg-danger-soft hover:text-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
          >
            <IconClear width="14" height="14" />
            Kosongkan
          </button>
        </div>
        <div className="flex flex-col gap-1">
          <label
            htmlFor={`preset-${structure}`}
            className="text-xs font-medium text-ink-muted"
          >
            Contoh Data
          </label>
          <select
            id={`preset-${structure}`}
            value=""
            onChange={handlePresetChange}
            className="w-full rounded-sm border border-border bg-surface px-3 py-2 text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <option value="" disabled>
              Pilih preset…
            </option>
            {presets.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {feedback !== null ? (
        <div
          role="alert"
          aria-live="assertive"
          className="flex items-start gap-1.5 rounded-sm border border-danger bg-danger-soft p-2.5 text-danger"
        >
          <IconError width="15" height="15" className="mt-0.5 shrink-0" />
          <div className="min-w-0">
            <p className="text-meta font-bold uppercase tracking-wide">
              Tidak bisa dijalankan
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
          className="flex items-start gap-1.5 rounded-sm border border-warning bg-warning-soft p-2.5 text-warning"
        >
          <IconWarning width="15" height="15" className="mt-0.5 shrink-0" />
          <div className="min-w-0">
            <p className="text-meta font-bold uppercase tracking-wide">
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
