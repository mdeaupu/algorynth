import { useRef, type KeyboardEvent } from "react";
import type { StructureType } from "../../models/types";
import { STRUCTURE_META } from "../labels";

export interface StructureSelectorProps {
  readonly value: StructureType;
  readonly onChange: (structure: StructureType) => void;
  /** Ringkas untuk header: hanya label, tanpa tagline. */
  readonly compact?: boolean;
}

const STRUCTURES: readonly StructureType[] = [
  "stack",
  "queue",
  "linked-list",
  "bst",
];

export function StructureSelector({
  value,
  onChange,
  compact = false,
}: StructureSelectorProps) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const focusTab = (index: number) => {
    const bounded = (index + STRUCTURES.length) % STRUCTURES.length;
    const nextStructure = STRUCTURES[bounded];
    tabRefs.current[bounded]?.focus();
    onChange(nextStructure);
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        event.preventDefault();
        focusTab(index + 1);
        break;
      case "ArrowLeft":
      case "ArrowUp":
        event.preventDefault();
        focusTab(index - 1);
        break;
      case "Home":
        event.preventDefault();
        focusTab(0);
        break;
      case "End":
        event.preventDefault();
        focusTab(STRUCTURES.length - 1);
        break;
      default:
        break;
    }
  };

  return (
    <div
      role="tablist"
      aria-label="Pilih struktur data"
      className="flex items-center gap-1 overflow-x-auto"
    >
      {STRUCTURES.map((structure, index) => {
        const meta = STRUCTURE_META[structure];
        const selected = structure === value;

        return (
          <button
            key={structure}
            ref={(element) => {
              tabRefs.current[index] = element;
            }}
            type="button"
            role="tab"
            id={`tab-${structure}`}
            aria-selected={selected}
            aria-controls={`panel-${structure}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(structure)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={[
              "shrink-0 rounded-sm border-b-2 px-2 py-1.5 text-left transition-colors",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
              selected
                ? "border-primary text-primary"
                : "border-transparent text-ink-muted hover:border-border-strong hover:text-ink",
            ].join(" ")}
          >
            <span
              className={[
                "block text-sm leading-tight whitespace-nowrap",
                selected ? "font-semibold" : "font-medium",
              ].join(" ")}
            >
              {meta.label}
            </span>
            {compact ? null : (
              <span className="mt-0.5 block text-[11px] leading-tight text-ink-muted">
                {meta.tagline}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
