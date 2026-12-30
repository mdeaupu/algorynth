import type { OperationName, StructureType } from "../../models/types";
import { getPseudocode } from "../../core/pseudocode";

export interface PseudocodePanelProps {
  readonly structure: StructureType;
  readonly operation: OperationName;
  /**
   * Nomor baris pseudocode (1-based) dari `OperationStep` aktif, atau `null`
   * jika belum ada operasi yang dijalankan.
   */
  readonly activeLine: number | null;
}

const ROW_BASE =
  "flex items-start gap-1.5 px-2 py-1.5 text-sm leading-relaxed";
const NUMBER_BASE = "w-5 text-meta font-mono font-semibold tabular-nums";

export function PseudocodePanel({
  structure,
  operation,
  activeLine,
}: PseudocodePanelProps) {
  const lines = getPseudocode(structure, operation);
  const hasLines = lines !== undefined && lines.length > 0;
  const isActive = activeLine !== null;

  return (
    <section aria-labelledby="pseudocode-heading" className="flex min-w-0 flex-col rounded-sm">
      <h2 id="pseudocode-heading" className="sr-only">
        Pseudocode
      </h2>
      <div className="space-y-1">
        {!isActive || !hasLines ? (
          <p className="text-sm text-ink-muted leading-relaxed">
            Jalankan operasi untuk melihat pseudocode.
          </p>
        ) : (
          <ol className="divide-y divide-border">
            {lines.map((line, index) => {
              const number = index + 1;
              const current = activeLine === number;
              return (
                <li
                  key={number}
                  aria-current={current ? "step" : undefined}
                  className={[
                    ROW_BASE,
                    current
                      ? "bg-primary-soft text-primary font-semibold border border-primary/40"
                      : "text-ink",
                  ].join(" ")}
                >
                  <span
                    className={[
                      NUMBER_BASE,
                      current ? "text-primary" : "text-ink-muted",
                    ].join(" ")}
                  >
                    {number}
                  </span>
                  {current ? (
                    <span aria-hidden="true" className="ml-1 shrink-0 font-bold">
                      ▶
                    </span>
                  ) : null}
                  <span>{line}</span>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </section>
  );
}
