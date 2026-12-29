import { useRef, type KeyboardEvent } from "react";
import type { StructureType } from "../../models/types";
import { STRUCTURE_META } from "../labels";

export interface StructureSelectorProps {
  readonly value: StructureType;
  readonly onChange: (structure: StructureType) => void;
}

const STRUCTURES: readonly StructureType[] = [
  "stack",
  "queue",
  "linked-list",
  "bst",
];

export function StructureSelector({ value, onChange }: StructureSelectorProps) {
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
      className="flex flex-wrap gap-2 rounded-xl border border-border bg-surface p-2 shadow-sm sm:flex-nowrap"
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
              "flex-1 basis-40 rounded-lg border px-3 py-2 text-left transition-colors sm:basis-auto",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
              selected
                ? "border-primary bg-primary text-on-primary shadow-sm"
                : "border-transparent bg-surface text-ink hover:border-border-strong hover:bg-surface-muted",
            ].join(" ")}
          >
            <span className="block text-sm font-semibold leading-tight">
              {meta.label}
            </span>
            <span
              className={[
                "mt-0.5 block text-[11px] leading-tight",
                selected ? "text-on-primary/85" : "text-ink-muted",
              ].join(" ")}
            >
              {meta.tagline}
            </span>
          </button>
        );
      })}
    </div>
  );
}
