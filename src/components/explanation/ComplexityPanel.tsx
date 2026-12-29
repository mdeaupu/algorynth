import type { ComplexityInfo } from "../../models/types";
import { OPERATION_META } from "../labels";
import { COMPLEXITY_ROWS } from "../labels";
import { IconInfo } from "../icons";

export interface ComplexityPanelProps {
  readonly complexity: ComplexityInfo;
  readonly hasRun: boolean;
}

export function ComplexityPanel({ complexity, hasRun }: ComplexityPanelProps) {
  const operationLabel = OPERATION_META[complexity.operation]?.label ?? complexity.operation;
  const hasValues = hasRun && complexity.timeAverage !== "-";
  const columns: ReadonlyArray<{ readonly key: keyof ComplexityInfo; readonly label: string }> = COMPLEXITY_ROWS;

  return (
    <section aria-labelledby="complexity-heading" className="flex min-w-0 flex-col border border-border rounded-sm bg-surface">
      <header className="border-b border-border px-3 py-2">
        <div>
          <h2 id="complexity-heading" className="text-sm font-semibold text-ink">
            Big-O
          </h2>
          <p className="mt-0.5 text-[10px] text-ink-muted">
            {hasValues ? `Operasi: ${operationLabel}` : "Belum ada operasi aktif"}
            · Teoretis, bukan benchmark.
          </p>
        </div>
      </header>

      <div className="px-3 py-3">
        {hasValues ? (
          <table className="w-full text-sm">
            <caption className="sr-only">
              Tabel kompleksitas Big-O teoretis untuk operasi {operationLabel}
            </caption>
            <thead>
              <tr className="border-b border-border">
                {columns.map((row) => (
                  <th
                    key={row.key}
                    scope="col"
                    className="py-1.5 pr-3 text-[10px] uppercase tracking-wide font-semibold text-ink-muted text-right"
                  >
                    {row.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-border last:border-b-0">
                {columns.map((row) => (
                  <td
                    key={row.key}
                    className="py-1.5 pr-3 text-right"
                  >
                    <code className="font-mono tabular-nums text-sm font-semibold text-primary">
                      {complexity[row.key]}
                    </code>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        ) : (
          <p className="text-sm text-ink-muted text-center">
            Kompleksitas Big-O akan muncul di sini setelah operasi dijalankan.
          </p>
        )}

        <div className="mt-3 flex items-start gap-1.5 rounded-sm border border-info bg-info-soft p-2.5 text-info">
          <IconInfo width="14" height="14" className="mt-0.5 shrink-0" />
          <p className="text-[10px] leading-relaxed">
            Big-O adalah kompleksitas teoretis algoritma, bukan hasil
            benchmark atau waktu eksekusi aktual.
          </p>
        </div>
      </div>
    </section>
  );
}
