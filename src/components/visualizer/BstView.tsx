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

const SVG_TRANSITION =
  "fill var(--duration-base) var(--ease-standard), stroke var(--duration-base) var(--ease-standard), opacity var(--duration-base) var(--ease-standard), transform var(--duration-base) var(--ease-standard)";

export function BstView({ nodes, onPickValue }: BstViewProps) {
  const layout = layoutBST(nodes);

  if (layout.positionedNodes.length === 0) {
    return null;
  }

  // layout sudah menyisakan padding 32px di sekeliling node; margin tambahan di
  // sini memberi ruang untuk ring fokus/badge di tepi dan label mikro
  // `d:{depth}` di baris daun (sampai depth 5 / Rantai Miring).
  const viewPadding = { top: 12, right: 16, bottom: 34, left: 12 } as const;
  const svgWidth = Math.max(
    layout.width + viewPadding.left + viewPadding.right,
    280,
  );
  const svgHeight = Math.max(
    layout.height + viewPadding.top + viewPadding.bottom,
    180,
  );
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
    <div className="py-4">
      <svg
        role="group"
        aria-label={`Visualisasi Binary Search Tree dengan ${layout.positionedNodes.length} node: ${summary}`}
        width={svgWidth}
        height={svgHeight}
        viewBox={`${-viewPadding.left} ${-viewPadding.top} ${svgWidth} ${svgHeight}`}
        className="mx-auto block max-w-none overflow-visible"
      >
        <g aria-hidden="true">
          <defs>
            <marker
              id="bst-edge-arrow"
              markerWidth="8"
              markerHeight="8"
              refX="4"
              refY="4"
              orient="auto-start-reverse"
            >
              <path d="M0 0 L8 4 L0 8 Z" fill="var(--color-border-strong)" />
            </marker>
          </defs>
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
                strokeWidth="1.5"
                strokeLinecap="round"
                markerEnd="url(#bst-edge-arrow)"
                style={{ transition: SVG_TRANSITION }}
              />
            );
          })}
        </g>

        <g>
          {layout.positionedNodes.map((node) => {
            const style = SVG_STATUS[node.status];
            const radius = layout.nodeRadius;
            const badgeRadius = 9;
            const badgeX = node.x + radius * 0.72;
            const badgeY = node.y - radius * 0.72;
            const isPulsing =
              node.status === "active" || node.status === "highlight";

            return (
              <g
                key={node.id}
                role="button"
                tabIndex={0}
                className="svg-node"
                aria-label={`Node bernilai ${node.value}, status ${style.label}, depth ${depthById.get(node.id) ?? 0}`}
                onClick={() => {
                  onPickValue?.(node.value);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onPickValue?.(node.value);
                  }
                }}
                style={{
                  cursor: "pointer",
                  transition: SVG_TRANSITION,
                }}
              >
                {isPulsing ? (
                  <circle
                    className="node-pulse-ring"
                    cx={node.x}
                    cy={node.y}
                    r={radius}
                    fill="none"
                    stroke={style.stroke}
                    strokeWidth="2"
                    aria-hidden="true"
                  />
                ) : null}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={radius}
                  fill={style.fill}
                  stroke={style.stroke}
                  strokeWidth={style.strokeWidth}
                  strokeDasharray={style.dash}
                  style={{
                    transition: SVG_TRANSITION,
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
                  y={node.y + radius + 16}
                  textAnchor="middle"
                  fontSize="12"
                  fill="var(--color-ink-muted)"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  letterSpacing="0.2"
                >
                  d:{depthById.get(node.id) ?? 0}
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
                      fontSize="11"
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
