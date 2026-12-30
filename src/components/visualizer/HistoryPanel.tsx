import type { HistoryEntry } from "../../controller/simulation";
import { OPERATION_META, STRUCTURE_META } from "../labels";

export interface HistoryPanelProps {
  readonly history: readonly HistoryEntry[];
}

export function HistoryPanel({ history }: HistoryPanelProps) {
  const entries = [...history].reverse();

  return (
    <div className="min-w-0">
      {history.length === 0 ? (
        <p className="py-2 text-center text-meta text-ink-muted">
          Belum ada operasi pada sesi ini.
        </p>
      ) : (
        <ul className="max-h-48 divide-y divide-border overflow-y-auto">
          {entries.map((entry, index) => (
            <li key={index} className="py-1.5">
              <div className="flex flex-wrap items-center gap-1.5 text-meta leading-tight">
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
    </div>
  );
}
