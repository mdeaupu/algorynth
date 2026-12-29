import type { ComplexityInfo } from "../../models/types";
import { OPERATION_META } from "../labels";
import { COMPLEXITY_ROWS } from "../labels";
import { IconInfo } from "../icons";

export interface ComplexityPanelProps {
  readonly complexity: ComplexityInfo;
  readonly hasRun: boolean;
}

const CELL_LABELS: Record<string, string> = {
  timeBest: "Best",
  timeAverage: "Average",
  timeWorst: "Worst",
  space: "Space",
};

export function ComplexityPanel({ complexity, hasRun }: ComplexityPanelProps) {
  const operationLabel = OPERATION_META[complexity.operation]?.label ?? complexity.operation;
  const hasValues = hasRun && complexity.timeAverage !== "-";

  return (
    <section aria-labelledby="complexity-heading" className="flex min-w-0 flex-col rounded-2xl border border-border bg-surface shadow-sm">
      <header className="flex items-start justify-between gap-2 border-b border-border px-4 py-3">
        <div>
          <h2 id="complexity-heading" className="text-base font-semibold text-ink">
            Kompleksitas Big-O
          </h2>
          <p className="text-xs text-ink-muted">
            {hasValues ? `Operasi aktif: ${operationLabel}` : "Belum ada operasi aktif"}
          </p>
        </div>
      </header>

      <div className="px-4 py-4">
        {hasValues ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">
                Tabel kompleksitas Big-O teoretis untuk operasi {operationLabel}
              </caption>
              <thead>
                <tr className="border-b border-border text-[11px] uppercase tracking-wide text-ink-muted">
                  <th scope="col" className="py-2 pr-3 font-semibold">
                    Ukuran
                  </th>
                  <th scope="col" className="py-2 pr-3 font-semibold">
                    Notasi
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMPLEXITY_ROWS.map((row) => (
                  <tr key={row.key} className="border-b border-border last:border-b-0">
                    <th scope="row" className="py-2 pr-3 text-left font-medium text-ink">
                      {CELL_LABELS[row.key] ?? row.label}
                    </th>
                    <td className="py-2 pr-3">
                      <code className="rounded-md border border-border bg-surface-muted px-2 py-0.5 font-mono text-xs font-semibold text-primary">
                        {complexity[row.key]}
                      </code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-lg border border-border bg-surface-muted p-3 text-center">
            <p className="text-sm text-ink-muted leading-relaxed">
              Kompleksitas Big-O akan muncul di sini setelah operasi dijalankan.
            </p>
          </div>
        )}

        <div className="mt-3 flex items-start gap-2 rounded-lg border border-info bg-info-soft p-3 text-info">
          <IconInfo width="16" height="16" className="mt-0.5 shrink-0" />
          <p className="text-xs leading-relaxed">
            Catatan: nilai Big-O di panel ini adalah <strong>kompleksitas
            teoretis</strong> dari algoritma, bukan hasil benchmark atau waktu
            eksekusi aktual.
          </p>
        </div>
      </div>
    </section>
  );
}
