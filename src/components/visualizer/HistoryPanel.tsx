import type { HistoryEntry } from "../../controller/simulation";
import { OPERATION_META, STRUCTURE_META } from "../labels";

export interface HistoryPanelProps {
  readonly history: readonly HistoryEntry[];
}

export function HistoryPanel({ history }: HistoryPanelProps) {
  const entries = [...history].reverse();

  return (
    <details className="min-w-0 border border-border rounded-sm bg-surface">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 text-xs font-semibold text-ink hover:bg-surface-muted">
        Riwayat Operasi Sesi
        <span className="font-mono tabular-nums text-ink-muted">({history.length})</span>
      </summary>

      {history.length === 0 ? (
        <p className="border-t border-border px-3 py-2 text-center text-[10px] text-ink-muted">
          Belum ada operasi pada sesi ini.
        </p>
      ) : (
        <ul className="max-h-48 divide-y divide-border overflow-y-auto border-t border-border">
          {entries.map((entry, index) => (
            <li key={index} className="px-3 py-1.5">
              <div className="flex flex-wrap items-center gap-1.5 text-[10px] leading-tight">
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
