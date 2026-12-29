import type { NodeStatus } from "../../models/types";

/**
 * Pemetaan status NodeModel ke gaya visual. Tiap status dibedakan dengan
 * warna, label teks, simbol, serta gaya border (solid/garis putus) supaya
 * tidak bergantung pada warna saja.
 */
export interface StatusVisual {
  readonly label: string;
  readonly symbol: string;
  readonly boxClass: string;
  readonly badgeClass: string;
}

export const STATUS_VISUAL: Readonly<Record<NodeStatus, StatusVisual>> = {
  default: {
    label: "Default",
    symbol: "",
    boxClass: "border-2 border-border-strong bg-surface text-ink rounded-sm",
    badgeClass: "",
  },
  active: {
    label: "Aktif",
    symbol: "▶",
    boxClass:
      "border-2 border-primary bg-primary-soft text-primary ring-1 ring-primary/30 rounded-sm",
    badgeClass:
      "rounded-sm bg-primary text-on-primary [font-variant:small-caps] text-[10px] font-bold",
  },
  highlight: {
    label: "Highlight",
    symbol: "?",
    boxClass:
      "border-2 border-warning bg-warning-soft text-warning border-dashed rounded-sm",
    badgeClass:
      "rounded-sm bg-warning text-on-warning [font-variant:small-caps] text-[10px] font-bold",
  },
  found: {
    label: "Ditemukan",
    symbol: "✓",
    boxClass:
      "border-2 border-success bg-success-soft text-success rounded-sm",
    badgeClass:
      "rounded-sm bg-success text-on-success [font-variant:small-caps] text-[10px] font-bold",
  },
  error: {
    label: "Error",
    symbol: "✕",
    boxClass:
      "border-2 border-danger bg-danger-soft text-danger border-dotted rounded-sm",
    badgeClass:
      "rounded-sm bg-danger text-on-danger [font-variant:small-caps] text-[10px] font-bold",
  },
} as const satisfies Readonly<Record<NodeStatus, StatusVisual>>;

export function getStatusVisual(status: NodeStatus): StatusVisual {
  return STATUS_VISUAL[status] ?? STATUS_VISUAL.default;
}

export const STATUS_ORDER: readonly NodeStatus[] = [
  "default",
  "active",
  "highlight",
  "found",
  "error",
];
