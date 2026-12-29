import type { ReactNode } from "react";
import type {
  OperationName,
  OperationOutput,
  StructureType,
} from "../../models/types";
import { IconSuccess, IconWarning } from "../icons";
import { PseudocodePanel } from "./PseudocodePanel";

export interface ExplanationPanelProps {
  readonly structure: StructureType;
  readonly operation: OperationName;
  readonly pseudocodeLine: number | null;
  readonly description: string;
  readonly output: OperationOutput;
  readonly message: string | null;
  readonly isWarning: boolean;
  readonly hasRun: boolean;
}

export function ExplanationPanel({
  structure,
  operation,
  pseudocodeLine,
  description,
  output,
  message,
  isWarning,
  hasRun,
}: ExplanationPanelProps) {
  function renderOperationOutput(output: OperationOutput): ReactNode {
    if (output.kind === "none") {
      return (
        <span className="text-xs text-ink-muted">
          Tidak ada nilai output untuk operasi ini.
        </span>
      );
    }

    if (output.kind === "value") {
      return (
        <span className="flex items-baseline gap-1">
          <span className="text-xs font-bold uppercase tracking-wide text-ink-muted">
            Nilai
          </span>
          <code className="font-mono text-sm font-semibold text-ink">
            {output.value}
          </code>
        </span>
      );
    }

    if (output.values.length === 0) {
      return (
        <span className="text-xs text-ink-muted">
          Belum ada nilai yang dikunjungi.
        </span>
      );
    }

    return (
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold uppercase tracking-wide text-ink-muted">
          Hasil traversal
        </span>
        {output.values.map((value) => (
          <span
            key={value}
            className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2 py-0.5 text-[10px] font-medium text-ink tabular-nums"
          >
            {value}
          </span>
        ))}
        <span className="ml-2 text-[10px] text-ink-muted">
          {output.values.length} nilai
        </span>
      </div>
    );
  }
  return (
    <section aria-labelledby="explanation-heading" className="flex min-w-0 flex-col rounded-2xl border border-border bg-surface shadow-sm">
      <header className="border-b border-border px-4 py-3">
        <h2 id="explanation-heading" className="text-base font-semibold text-ink">
          Penjelasan Langkah
        </h2>
      </header>

      <div className="flex flex-col gap-3 px-4 py-4">
        {hasRun ? (
          <>
            <div className="rounded-lg border border-border bg-surface-muted p-3">
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                Langkah aktif
              </p>
              <p className="text-sm leading-relaxed text-ink" aria-live="polite" aria-atomic="true">
                {description || "Tidak ada deskripsi langkah yang tersedia."}
              </p>
            </div>

            {message ? (
              <div
                role="status"
                aria-live="polite"
                className={[
                  "flex items-start gap-2 rounded-lg border border-solid p-3 text-sm leading-relaxed",
                  isWarning
                    ? "border-warning bg-warning-soft text-warning"
                    : "border-success bg-success-soft text-success",
                ].join(" ")}
              >
                {isWarning ? (
                  <IconWarning width="16" height="16" className="mt-0.5 shrink-0" />
                ) : (
                  <IconSuccess width="16" height="16" className="mt-0.5 shrink-0" />
                )}
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wide">
                    {isWarning ? "Peringatan · nilai tidak ditemukan" : "Hasil operasi"}
                  </p>
                  <p className="mt-0.5 text-ink break-words">{message}</p>
                </div>
              </div>
            ) : null}

            <div className="rounded-lg border border-border bg-surface p-3">
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                Output
              </p>
              <div className="text-sm leading-relaxed">{renderOperationOutput(output)}</div>
            </div>
          </>
        ) : (
          <div className="rounded-lg border border-border bg-surface-muted p-3 text-center">
            <p className="text-sm text-ink-muted leading-relaxed">
              Belum ada operasi yang dijalankan pada struktur ini. Pilih operasi
              di panel Operasi &amp; Kontrol, lalu tekan "Jalankan Operasi" untuk
              melihat penjelasan langkah demi langkah.
            </p>
          </div>
        )}

        <PseudocodePanel
          structure={structure}
          operation={operation}
          activeLine={pseudocodeLine}
        />
      </div>
    </section>
  );
}
