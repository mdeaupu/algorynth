import type { NodeStatus } from "../../models/types";
import { getStatusVisual } from "./status";

export interface StatusBadgeProps {
  readonly status: NodeStatus;
}

/**
 * Lencana kecil berisi simbol status (▶, ?, ✓, ✕). Status "default" tidak
 * memiliki simbol sehingga tidak menampilkan lencana.
 */
export function StatusBadge({ status }: StatusBadgeProps) {
  const visual = getStatusVisual(status);

  if (visual.symbol === "") {
    return null;
  }

  return (
    <span
      className={[
        "node-transition absolute -right-2 -top-2 z-10 flex h-5 w-5 items-center justify-center rounded-sm text-meta font-bold",
        visual.badgeClass,
      ].join(" ")}
      aria-hidden="true"
    >
      {visual.symbol}
    </span>
  );
}
