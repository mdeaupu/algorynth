import type { NodeModel, NodeStatus } from "../../models/types";
import { layoutBST } from "../../core/layouts/bstLayout";

export interface BstViewProps {
  readonly nodes: readonly NodeModel[];
  /** Jika diisi, klik node akan menyalin nilai node ke input nilai form operasi. */
  readonly onPickValue?: (value: number) => void;
}

interface SvgStatusStyle {
  readonly fill: string;
  readonly stroke: string;
  readonly strokeWidth: number;
  readonly dash?: string;
  readonly symbol: string;
  readonly symbolFill: string;
  readonly symbolText: string;
  readonly label: string;
}

// Semua warna diturunkan dari variabel CSS tema agar SVG nyaman dibaca di
// tema terang dan gelap tanpa perlu kelas `dark:` di setiap elemen.
const SVG_STATUS: Readonly<Record<NodeStatus, SvgStatusStyle>> = {
  default: {
    fill: "var(--color-surface)",
    stroke: "var(--color-border-strong)",
    strokeWidth: 2,
    symbol: "",
    symbolFill: "var(--color-border-strong)",
    symbolText: "var(--color-ink)",
    label: "Default",
  },
  active: {
    fill: "var(--color-primary-soft)",
    stroke: "var(--color-primary)",
    strokeWidth: 3,
    symbol: "▶",
    symbolFill: "var(--color-primary)",
    symbolText: "var(--color-on-primary)",
    label: "Aktif",
  },
  highlight: {
    fill: "var(--color-warning-soft)",
    stroke: "var(--color-warning)",
    strokeWidth: 3,
    dash: "6 4",
    symbol: "?",
    symbolFill: "var(--color-warning)",
    symbolText: "var(--color-on-warning)",
    label: "Highlight",
  },
  found: {
    fill: "var(--color-success-soft)",
    stroke: "var(--color-success)",
    strokeWidth: 3,
    symbol: "✓",
    symbolFill: "var(--color-success)",
    symbolText: "var(--color-on-success)",
    label: "Ditemukan",
  },
  error: {
    fill: "var(--color-danger-soft)",
    stroke: "var(--color-danger)",
    strokeWidth: 3,
    dash: "2 3",
    symbol: "✕",
    symbolFill: "var(--color-danger)",
    symbolText: "var(--color-on-danger)",
    label: "Error",
  },
};

export function BstView({ nodes, onPickValue }: BstViewProps) {
  const layout = layoutBST(nodes);

  if (layout.positionedNodes.length === 0) {
    return null;
  }

  const svgWidth = Math.max(layout.width, 280);
  const svgHeight = Math.max(layout.height, 180);
  const positionById = new Map(
    layout.positionedNodes.map((node) => [node.id, node]),
  );
  const depthById = new Map(
    layout.positionedNodes.map((node) => [node.id, node.depth]),
  );

  const summary = layout.positionedNodes
    .map((node) => `${node.id} bernilai ${node.value} (${SVG_STATUS[node.status].label})`)
    .join(", ");

  return (
    <div className="overflow-x-auto py-4">
      <svg
        role="group"
        aria-label={`Visualisasi Binary Search Tree dengan ${layout.positionedNodes.length} node: ${summary}`}
        width={svgWidth}
        height={svgHeight}
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        className="mx-auto block max-w-none"
      >
        <g aria-hidden="true">
          {layout.edges.map((edge) => {
            const to = positionById.get(edge.toId);
            return (
              <line
                key={`${edge.fromId}-${edge.toId}`}
                x1={edge.x1}
                y1={edge.y1}
                x2={edge.x2}
                y2={edge.y2}
                stroke={
                  to?.status === "default"
                    ? "var(--color-border-strong)"
                    : "var(--color-ink-muted)"
                }
                strokeWidth="2"
                strokeLinecap="round"
                style={{ transition: "stroke 0.2s ease" }}
              />
            );
          })}
        </g>

        <g>
          {layout.positionedNodes.map((node) => {
            const style = SVG_STATUS[node.status];
            const radius = layout.nodeRadius;
            const badgeRadius = 8;
            const badgeX = node.x + radius * 0.72;
            const badgeY = node.y - radius * 0.72;

            return (
              <g
                key={node.id}
                role="button"
                tabIndex={0}
                className="svg-node"
                aria-label={`Node ${node.id} bernilai ${node.value}, status ${style.label}, depth ${depthById.get(node.id) ?? 0}`}
                onClick={() => {
                  onPickValue?.(node.value);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onPickValue?.(node.value);
                  }
                }}
                style={{ cursor: "pointer" }}
              >
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={radius}
                  fill={style.fill}
                  stroke={style.stroke}
                  strokeWidth={style.strokeWidth}
                  strokeDasharray={style.dash}
                  style={{
                    transition: "fill 0.2s ease, stroke 0.2s ease",
                    cursor: "pointer",
                  }}
                />
                <text
                  x={node.x}
                  y={node.y + 1}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="12.5"
                  fontWeight="700"
                  fill="var(--color-ink)"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  style={{ userSelect: "none" }}
                >
                  {node.value}
                </text>
                <text
                  x={node.x}
                  y={node.y + radius + 15}
                  textAnchor="middle"
                  fontSize="10"
                  fill="var(--color-ink-muted)"
                >
                  {node.id}
                </text>

                {style.symbol !== "" ? (
                  <>
                    <circle
                      cx={badgeX}
                      cy={badgeY}
                      r={badgeRadius}
                      fill={style.symbolFill}
                      stroke="var(--color-surface)"
                      strokeWidth="2"
                    />
                    <text
                      x={badgeX}
                      y={badgeY + 0.5}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize="9"
                      fontWeight="700"
                      fill={style.symbolText}
                    >
                      {style.symbol}
                    </text>
                  </>
                ) : null}
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
