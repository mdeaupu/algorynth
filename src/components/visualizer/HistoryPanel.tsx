import type { HistoryEntry } from "../../controller/simulation";
import { OPERATION_META, STRUCTURE_META } from "../labels";

export interface HistoryPanelProps {
  readonly history: readonly HistoryEntry[];
}

export function HistoryPanel({ history }: HistoryPanelProps) {
  const entries = [...history].reverse();

  return (
    <details
      className="mt-4 min-w-0 rounded-xl border border-border bg-surface shadow-sm"
    >
      <summary
        className="flex items-center justify-between gap-2 cursor-pointer list-none px-4 py-2.5 text-xs font-semibold text-ink hover:bg-surface-muted"
      >
        Riwayat Operasi Sesi
        <span className="text-ink-muted">({history.length})</span>
      </summary>

      {history.length === 0 ? (
        <p className="px-4 py-3 text-xs text-ink-muted text-center">
          Belum ada operasi yang disimpan dalam riwayat sesi ini.
        </p>
      ) : (
        <ul className="divide-y divide-border max-h-48 overflow-y-auto">
          {entries.map((entry, index) => (
            <li key={index} className="px-4 py-2">
              <div className="flex flex-wrap items-center gap-1.5 text-xs leading-tight">
                <span className="font-medium text-ink">
                  {STRUCTURE_META[entry.structure].label}
                </span>
                <span className="text-ink-muted">·</span>
                <span className="font-mono tabular-nums text-ink">
                  {OPERATION_META[entry.operation].label}
                </span>
                {entry.value !== undefined ? (
                  <>
                    <span className="text-ink-muted">·</span>
                    <span className="font-mono tabular-nums text-primary">
                      {entry.value}
                    </span>
                  </>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </details>
  );
}
