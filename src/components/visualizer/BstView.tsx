import type { NodeModel, NodeStatus } from "../../models/types";
import { layoutBST } from "../../core/layouts/bstLayout";

export interface BstViewProps {
  readonly nodes: readonly NodeModel[];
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

const SVG_STATUS: Readonly<Record<NodeStatus, SvgStatusStyle>> = {
  default: {
    fill: "#ffffff",
    stroke: "#64748b",
    strokeWidth: 2,
    symbol: "",
    symbolFill: "#64748b",
    symbolText: "#ffffff",
    label: "Default",
  },
  active: {
    fill: "#e8eaff",
    stroke: "#3f33d9",
    strokeWidth: 3,
    symbol: "▶",
    symbolFill: "#3f33d9",
    symbolText: "#ffffff",
    label: "Aktif",
  },
  highlight: {
    fill: "#fef3c7",
    stroke: "#b45309",
    strokeWidth: 3,
    dash: "6 4",
    symbol: "?",
    symbolFill: "#b45309",
    symbolText: "#ffffff",
    label: "Highlight",
  },
  found: {
    fill: "#dcfce7",
    stroke: "#15803d",
    strokeWidth: 3,
    symbol: "✓",
    symbolFill: "#15803d",
    symbolText: "#ffffff",
    label: "Ditemukan",
  },
  error: {
    fill: "#fee2e2",
    stroke: "#b91c1c",
    strokeWidth: 3,
    dash: "2 3",
    symbol: "✕",
    symbolFill: "#b91c1c",
    symbolText: "#ffffff",
    label: "Error",
  },
};

export function BstView({ nodes }: BstViewProps) {
  const layout = layoutBST(nodes);

  if (layout.positionedNodes.length === 0) {
    return null;
  }

  const svgWidth = Math.max(layout.width, 280);
  const svgHeight = Math.max(layout.height, 180);
  const positionById = new Map(
    layout.positionedNodes.map((node) => [node.id, node]),
  );

  const summary = layout.positionedNodes
    .map((node) => `${node.id} bernilai ${node.value} (${SVG_STATUS[node.status].label})`)
    .join(", ");

  return (
    <div className="overflow-x-auto py-4">
      <svg
        role="img"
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
                stroke={to?.status === "default" ? "#94a3b8" : "#64748b"}
                strokeWidth="2"
                strokeLinecap="round"
              />
            );
          })}
        </g>

        <g aria-hidden="true">
          {layout.positionedNodes.map((node) => {
            const style = SVG_STATUS[node.status];
            const radius = layout.nodeRadius;
            const badgeRadius = 8;
            const badgeX = node.x + radius * 0.72;
            const badgeY = node.y - radius * 0.72;

            return (
              <g key={node.id}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={radius}
                  fill={style.fill}
                  stroke={style.stroke}
                  strokeWidth={style.strokeWidth}
                  strokeDasharray={style.dash}
                />
                <text
                  x={node.x}
                  y={node.y + 1}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="12.5"
                  fontWeight="700"
                  fill="#0f172a"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                >
                  {node.value}
                </text>
                <text
                  x={node.x}
                  y={node.y + radius + 15}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#475569"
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
                      stroke="#ffffff"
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
