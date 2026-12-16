import { motion, useReducedMotion } from "motion/react";
import { kindColor, type System, type SystemEdge, type SystemNode } from "../systems";

const SCALE = 66;
const NODE_W = 158;
const NODE_H = 58;
const MARGIN = 36;

type Pt = { x: number; y: number };

/** Point where the segment c -> toward crosses c's node-box border. */
function border(c: Pt, toward: Pt): Pt {
  const dx = toward.x - c.x;
  const dy = toward.y - c.y;
  if (dx === 0 && dy === 0) return c;
  const sx = dx !== 0 ? NODE_W / 2 / Math.abs(dx) : Infinity;
  const sy = dy !== 0 ? NODE_H / 2 / Math.abs(dy) : Infinity;
  const s = Math.min(sx, sy);
  return { x: c.x + dx * s, y: c.y + dy * s };
}

export function SystemDiagram({ system, activeNodes }: { system: System; activeNodes: string[] }) {
  const reduce = useReducedMotion();
  const active = new Set(activeNodes);

  const center = new Map<string, Pt>();
  system.nodes.forEach((n) => center.set(n.id, { x: n.pos[0] * SCALE, y: n.pos[1] * SCALE }));

  // viewBox bounds from node boxes + zones
  const xs: number[] = [];
  const ys: number[] = [];
  center.forEach((c) => {
    xs.push(c.x - NODE_W / 2, c.x + NODE_W / 2);
    ys.push(c.y - NODE_H / 2, c.y + NODE_H / 2);
  });
  (system.zones ?? []).forEach((z) => {
    xs.push(z.from[0] * SCALE, z.to[0] * SCALE);
    ys.push(z.from[1] * SCALE, z.to[1] * SCALE);
  });
  const minX = Math.min(...xs) - MARGIN;
  const minY = Math.min(...ys) - MARGIN;
  const vbW = Math.max(...xs) - minX + MARGIN;
  const vbH = Math.max(...ys) - minY + MARGIN;

  const isActiveEdge = (e: SystemEdge) => active.has(e.from) && active.has(e.to);

  return (
    <svg
      viewBox={`${minX} ${minY} ${vbW} ${vbH}`}
      preserveAspectRatio="xMidYMid meet"
      className="h-full w-full"
      role="img"
      aria-label={`Architecture diagram for ${system.project}`}
    >
      <defs>
        {(["muted", "accent", "danger"] as const).map((tone) => (
          <marker
            key={tone}
            id={`arrow-${system.id}-${tone}`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path
              d="M0,0 L10,5 L0,10 z"
              style={{
                fill:
                  tone === "accent" ? "var(--accent)" : tone === "danger" ? "var(--danger)" : "var(--rule-strong)",
              }}
            />
          </marker>
        ))}
      </defs>

      {/* zones */}
      {(system.zones ?? []).map((z) => {
        const x = Math.min(z.from[0], z.to[0]) * SCALE - 14;
        const y = Math.min(z.from[1], z.to[1]) * SCALE - 14;
        const w = Math.abs(z.to[0] - z.from[0]) * SCALE + 28;
        const h = Math.abs(z.to[1] - z.from[1]) * SCALE + 28;
        return (
          <g key={z.label}>
            <rect
              x={x}
              y={y}
              width={w}
              height={h}
              rx={16}
              fill="var(--accent)"
              fillOpacity={0.035}
              stroke="var(--rule-strong)"
              strokeWidth={1}
              strokeDasharray="5 6"
            />
            <text
              x={x + 14}
              y={y + 20}
              style={{ fill: "var(--muted)", fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.04em" }}
            >
              {z.label}
            </text>
          </g>
        );
      })}

      {/* edges */}
      {system.edges.map((e, i) => {
        const a = center.get(e.from)!;
        const b = center.get(e.to)!;
        const from = border(a, b);
        const to = border(b, a);
        const on = isActiveEdge(e);
        const err = e.tone === "error";
        const dim = !on && active.size > 0;
        const color = on ? "var(--accent)" : err ? "var(--danger)" : "var(--rule-strong)";
        const tone = on ? "accent" : err ? "danger" : "muted";
        const mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
        return (
          <g key={i} style={{ opacity: dim ? 0.35 : 1, transition: "opacity 0.35s" }}>
            <line
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke={color}
              strokeWidth={on ? 2 : 1.5}
              strokeDasharray={err ? "5 5" : undefined}
              markerEnd={`url(#arrow-${system.id}-${tone})`}
            />
            {on && !reduce && (
              <motion.line
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke="var(--paper)"
                strokeWidth={2}
                strokeLinecap="round"
                strokeDasharray="1 14"
                initial={{ strokeDashoffset: 0 }}
                animate={{ strokeDashoffset: -30 }}
                transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
                style={{ opacity: 0.9 }}
              />
            )}
            {e.label && (
              <g>
                <rect
                  x={mid.x - e.label.length * 3.2 - 6}
                  y={mid.y - 9}
                  width={e.label.length * 6.4 + 12}
                  height={18}
                  rx={9}
                  fill="var(--paper)"
                  stroke="var(--rule)"
                  strokeWidth={1}
                />
                <text
                  x={mid.x}
                  y={mid.y + 3.5}
                  textAnchor="middle"
                  style={{ fill: "var(--muted)", fontFamily: "var(--font-mono)", fontSize: 10 }}
                >
                  {e.label}
                </text>
              </g>
            )}
          </g>
        );
      })}

      {/* nodes */}
      {system.nodes.map((n) => (
        <Node key={n.id} node={n} c={center.get(n.id)!} on={active.has(n.id)} dim={!active.has(n.id) && active.size > 0} />
      ))}
    </svg>
  );
}

function Node({ node, c, on, dim }: { node: SystemNode; c: Pt; on: boolean; dim: boolean }) {
  const x = c.x - NODE_W / 2;
  const y = c.y - NODE_H / 2;
  const bar = node.tone === "error" ? "var(--danger)" : kindColor[node.kind];
  return (
    <g style={{ opacity: dim ? 0.5 : 1, transition: "opacity 0.35s" }}>
      {on && (
        <rect
          x={x - 4}
          y={y - 4}
          width={NODE_W + 8}
          height={NODE_H + 8}
          rx={14}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={1}
          strokeOpacity={0.3}
        />
      )}
      <rect
        x={x}
        y={y}
        width={NODE_W}
        height={NODE_H}
        rx={11}
        fill="var(--paper)"
        stroke={on ? "var(--accent)" : "var(--rule-strong)"}
        strokeWidth={on ? 1.75 : 1}
      />
      <rect x={x + 8} y={y + 12} width={3.5} height={NODE_H - 24} rx={1.75} fill={bar} />
      <text
        x={x + 20}
        y={y + 25}
        style={{ fill: "var(--ink)", fontFamily: "var(--font-sans)", fontSize: 13, fontWeight: 600 }}
      >
        {node.label}
      </text>
      <text
        x={x + 20}
        y={y + 41}
        style={{ fill: "var(--muted)", fontFamily: "var(--font-mono)", fontSize: 10 }}
      >
        {node.service}
      </text>
    </g>
  );
}
