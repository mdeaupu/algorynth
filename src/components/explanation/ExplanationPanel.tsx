import type { ReactNode } from "react";
import type { OperationOutput } from "../../models/types";
import { IconSuccess, IconWarning } from "../icons";

export interface ExplanationPanelProps {
  readonly description: string;
  readonly output: OperationOutput;
  readonly message: string | null;
  readonly isWarning: boolean;
  readonly hasRun: boolean;
}

export function ExplanationPanel({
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
          Tanpa nilai output untuk operasi ini.
        </span>
      );
    }

    if (output.kind === "value") {
      return (
        <span className="flex items-baseline gap-1">
          <span className="text-[10px] font-bold uppercase tracking-wide text-ink-muted">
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
        <span className="text-[10px] font-bold uppercase tracking-wide text-ink-muted">
          Hasil kunjungan
        </span>
        {output.values.map((value) => (
          <span
            key={value}
            className="inline-flex items-center gap-1 rounded-sm border border-border bg-surface px-2 py-0.5 text-[10px] font-medium text-ink tabular-nums"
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
    <section aria-labelledby="explanation-heading" className="flex min-w-0 flex-col border border-border rounded-sm bg-surface">
      <header className="border-b border-border px-3 py-2">
        <h2 id="explanation-heading" className="text-sm font-semibold text-ink">
          Penjelasan Langkah
        </h2>
      </header>

      <div className="px-3 py-3 space-y-3">
        {hasRun ? (
          <>
            <div className="border border-border rounded-sm bg-surface-muted p-2.5">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-ink-muted">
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
                  "flex items-start gap-1.5 rounded-sm border p-2.5 text-sm leading-relaxed",
                  isWarning
                    ? "border-warning bg-warning-soft text-warning"
                    : "border-success bg-success-soft text-success",
                ].join(" ")}
              >
                {isWarning ? (
                  <IconWarning width="15" height="15" className="mt-0.5 shrink-0" />
                ) : (
                  <IconSuccess width="15" height="15" className="mt-0.5 shrink-0" />
                )}
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wide">
                    {isWarning ? "Peringatan · nilai tidak ditemukan" : "Hasil operasi"}
                  </p>
                  <p className="mt-0.5 text-ink break-words">{message}</p>
                </div>
              </div>
            ) : null}

            <div className="border border-border rounded-sm p-2.5">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-ink-muted">
                Output
              </p>
              <div className="text-sm leading-relaxed">{renderOperationOutput(output)}</div>
            </div>
          </>
        ) : (
          <div className="border border-border rounded-sm bg-surface-muted p-3 text-center">
            <p className="text-sm text-ink-muted leading-relaxed">
              Belum ada operasi yang dijalankan pada struktur ini. Pilih
              operasi di sebelah kanan, lalu jalankan untuk melihat penjelasan
              setiap langkah.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
