import type { OperationName, StructureType } from "../../models/types";
import { getPseudocode } from "../../core/pseudocode";
import { IconEmpty } from "../icons";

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
  "flex items-start gap-1.5 px-2 py-1.5 rounded-lg text-sm leading-relaxed";
const NUMBER_BASE = "w-5 text-[11px] font-mono font-semibold";

export function PseudocodePanel({
  structure,
  operation,
  activeLine,
}: PseudocodePanelProps) {
  const lines = getPseudocode(structure, operation);
  const hasLines = lines !== undefined && lines.length > 0;
  const isActive = activeLine !== null;

  return (
    <section aria-labelledby="pseudocode-heading" className="flex min-w-0 flex-col rounded-2xl border border-border bg-surface shadow-sm">
      <header className="border-b border-border px-4 py-3">
        <h2 id="pseudocode-heading" className="text-base font-semibold text-ink">
          Pseudocode
        </h2>
      </header>

      <div className="flex min-w-0 flex-col gap-3 px-4 py-4">
        {!isActive || !hasLines ? (
          <div className="rounded-lg border border-border bg-surface-muted p-3 text-center">
            <IconEmpty
              width="20"
              height="20"
              className="mx-auto mb-2 shrink-0 text-ink-muted"
              aria-hidden="true"
            />
            <p className="text-sm text-ink-muted leading-relaxed">
              Belum ada operasi aktif. Pilih struktur dan operasi di panel
              sebelah kiri, lalu jalankan operasi untuk melihat pseudocode
              langkah demi langkahnya.
            </p>
          </div>
        ) : (
          <ol role="list" className="divide-y divide-border">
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
                      ? "bg-primary-soft border border-primary/40 text-primary font-semibold"
                      : "text-ink",
                  ].join(" ")}
                >
                  <span
                    className={[
                      NUMBER_BASE,
                      current ? "text-primary font-bold" : "text-ink-muted",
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
