"use client";

import { useMemo, useState } from "react";
import type { Claim, Evidence, Stance } from "@/lib/types";
import { categoryLabel, kindStyle, STANCE_STYLES, verdictStyle } from "@/lib/verdict";
import { VerdictBadge } from "@/components/common/verdict-badge";
import { SafeLink } from "@/components/common/safe-link";

const W = 980;
const H = 600;
const CX = W / 2;
const CY = H / 2;
const RX = 320;
const RY = 225;

const KIND_HEX: Record<string, string> = {
  fact_check: "#A78BFA",
  live_search: "#22D3EE",
  reference: "#7DD3FC",
};

interface ClaimNode {
  kind: "claim";
  id: string;
  x: number;
  y: number;
  claim: Claim;
}
interface SourceNode {
  kind: "source";
  id: string;
  x: number;
  y: number;
  angle: number;
  evidence: Evidence;
  links: { claimId: string; stance: Stance }[];
}
type GraphNode = ClaimNode | SourceNode;

function truncate(s: string, n: number) {
  return s.length > n ? s.slice(0, n - 1) + "…" : s;
}

function buildGraph(claims: Claim[]) {
  const sorted = [...claims].sort((a, b) => a.index - b.index);
  const n = sorted.length;
  const rc = n <= 1 ? 0 : Math.min(150, 60 + n * 14);
  const claimNodes: ClaimNode[] = sorted.map((c, i) => {
    const a = -Math.PI / 2 + (i / Math.max(n, 1)) * Math.PI * 2;
    return { kind: "claim", id: `c:${c.id}`, x: CX + rc * Math.cos(a), y: CY + rc * Math.sin(a), claim: c };
  });
  // Dedupe sources by URL so a source cited by several claims is a single node.
  const map = new Map<string, SourceNode>();
  const order: string[] = [];
  for (const c of sorted) {
    for (const e of c.evidence) {
      const key = e.url || e.id;
      let s = map.get(key);
      if (!s) {
        s = { kind: "source", id: `s:${key}`, x: 0, y: 0, angle: 0, evidence: e, links: [] };
        map.set(key, s);
        order.push(key);
      }
      s.links.push({ claimId: `c:${c.id}`, stance: e.stance });
    }
  }
  const m = order.length;
  const start = -Math.PI / 2 - (n > 1 ? Math.PI / n : 0);
  const sourceNodes: SourceNode[] = order.map((k, i) => {
    const s = map.get(k)!;
    const a = start + ((i + 0.5) / Math.max(m, 1)) * Math.PI * 2;
    return { ...s, angle: a, x: CX + RX * Math.cos(a), y: CY + RY * Math.sin(a) };
  });
  const byId = new Map<string, GraphNode>();
  claimNodes.forEach((c) => byId.set(c.id, c));
  sourceNodes.forEach((s) => byId.set(s.id, s));
  return { claimNodes, sourceNodes, byId };
}

export function KnowledgeGraph({ claims }: { claims: Claim[] }) {
  const [active, setActive] = useState<string | null>(null);
  const { claimNodes, sourceNodes, byId } = useMemo(() => buildGraph(claims), [claims]);

  if (claimNodes.length === 0)
    return (
      <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
        No claims were extracted, so there is no graph to draw.
      </p>
    );

  const activeNode = active ? byId.get(active) : undefined;
  const showLabels = sourceNodes.length <= 28;
  const edgeOn = (sourceId: string, claimId: string) => !active || active === sourceId || active === claimId;
  const sourceOn = (s: SourceNode) => !active || active === s.id || s.links.some((l) => l.claimId === active);
  const claimOn = (c: ClaimNode) => {
    if (!active || active === c.id) return true;
    const a = byId.get(active);
    return a?.kind === "source" && a.links.some((l) => l.claimId === c.id);
  };

  return (
    <div className="grid gap-4">
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label="Claim–evidence knowledge graph"
          onClick={() => setActive(null)}
        >
          <defs>
            <pattern id="kg-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M40 0H0V40" fill="none" stroke="rgba(148,163,184,0.05)" />
            </pattern>
          </defs>
          <rect width={W} height={H} fill="url(#kg-grid)" />
          <ellipse cx={CX} cy={CY} rx={RX} ry={RY} fill="none" stroke="#1C2530" strokeDasharray="2 6" />

          {sourceNodes.flatMap((s) =>
            s.links.map((l, i) => {
              const c = byId.get(l.claimId);
              if (!c) return null;
              const on = edgeOn(s.id, l.claimId);
              const st = STANCE_STYLES[l.stance] ?? STANCE_STYLES.unrelated;
              return (
                <line
                  key={`${s.id}-${l.claimId}-${i}`}
                  x1={c.x}
                  y1={c.y}
                  x2={s.x}
                  y2={s.y}
                  stroke={st.hex}
                  strokeWidth={on && active ? 1.8 : 1.1}
                  strokeOpacity={on ? (l.stance === "unrelated" ? 0.35 : 0.75) : 0.07}
                  strokeDasharray={l.stance === "unrelated" ? "3 4" : l.stance === "context" ? "6 3" : undefined}
                  style={{ transition: "stroke-opacity 200ms" }}
                />
              );
            }),
          )}

          {sourceNodes.map((s) => {
            const r = 5 + Math.max(0, Math.min(1, s.evidence.relevance || 0)) * 4;
            const right = Math.cos(s.angle) >= 0;
            return (
              <g
                key={s.id}
                tabIndex={0}
                role="button"
                aria-label={`Source ${s.evidence.domain}`}
                className="cursor-pointer outline-none"
                opacity={sourceOn(s) ? 1 : 0.25}
                style={{ transition: "opacity 200ms" }}
                onMouseEnter={() => setActive(s.id)}
                onFocus={() => setActive(s.id)}
                onClick={(e) => {
                  e.stopPropagation();
                  setActive(s.id);
                }}
              >
                <circle cx={s.x} cy={s.y} r={r + 5} fill="transparent" />
                <circle
                  cx={s.x}
                  cy={s.y}
                  r={r}
                  fill="#0B0F14"
                  stroke={KIND_HEX[s.evidence.kind] ?? "#94A3B8"}
                  strokeWidth={s.evidence.is_primary ? 2.6 : 1.4}
                />
                {showLabels && (
                  <text
                    x={s.x + (right ? r + 6 : -(r + 6))}
                    y={s.y + 3.5}
                    textAnchor={right ? "start" : "end"}
                    fill="#8B98A8"
                    fontSize={13}
                    style={{ fontFamily: "var(--font-jetbrains), monospace" }}
                  >
                    {truncate(s.evidence.domain, 18)}
                  </text>
                )}
              </g>
            );
          })}

          {claimNodes.map((c) => {
            const vs = verdictStyle(c.claim.verdict);
            return (
              <g
                key={c.id}
                tabIndex={0}
                role="button"
                aria-label={`Claim ${c.claim.index + 1}: ${c.claim.verdict}`}
                className="cursor-pointer outline-none"
                opacity={claimOn(c) ? 1 : 0.3}
                style={{ transition: "opacity 200ms" }}
                onMouseEnter={() => setActive(c.id)}
                onFocus={() => setActive(c.id)}
                onClick={(e) => {
                  e.stopPropagation();
                  setActive(c.id);
                }}
              >
                <circle cx={c.x} cy={c.y} r={30} fill="#0F1620" />
                <circle cx={c.x} cy={c.y} r={30} fill={vs.hex} fillOpacity={0.12} stroke={vs.hex} strokeWidth={1.5} />
                <text
                  x={c.x}
                  y={c.y + 4}
                  textAnchor="middle"
                  fontSize={14}
                  fill={vs.hex}
                  style={{ fontFamily: "var(--font-jetbrains), monospace" }}
                >
                  C{c.claim.index + 1}
                </text>
              </g>
            );
          })}
        </svg>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border px-4 py-3 text-[0.7rem] text-muted-foreground">
          <span className="eyebrow">Edges</span>
          {(["supports", "contradicts", "context", "unrelated"] as Stance[]).map((s) => (
            <span key={s} className="inline-flex items-center gap-1.5">
              <svg width="22" height="6" aria-hidden>
                <line
                  x1="0"
                  y1="3"
                  x2="22"
                  y2="3"
                  stroke={STANCE_STYLES[s].hex}
                  strokeWidth="2"
                  strokeDasharray={s === "unrelated" ? "3 4" : s === "context" ? "6 3" : undefined}
                />
              </svg>
              {STANCE_STYLES[s].label}
            </span>
          ))}
          <span className="eyebrow ml-2">Sources</span>
          {Object.entries(KIND_HEX).map(([k, hex]) => (
            <span key={k} className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full border-2" style={{ borderColor: hex }} />
              {kindStyle(k).label}
            </span>
          ))}
          <span>Thick ring = primary source · size = relevance · claims coloured by verdict</span>
        </div>
      </div>

      <aside className="rounded-lg border border-border bg-card p-4 text-sm">
        {!activeNode && (
          <div className="text-muted-foreground">
            <p className="eyebrow mb-2">Inspector</p>
            <p>
              Hover, focus or tap a node. Claims sit in the centre coloured by verdict; retrieved sources orbit outward,
              connected by their stance toward each claim.
            </p>
            <p className="mt-3 font-mono text-xs">
              {claimNodes.length} claims · {sourceNodes.length} unique sources
            </p>
          </div>
        )}
        {activeNode?.kind === "claim" && (
          <div className="space-y-3">
            <p className="eyebrow">Claim {activeNode.claim.index + 1}</p>
            <VerdictBadge verdict={activeNode.claim.verdict} />
            <p className="font-display text-base leading-snug">{activeNode.claim.normalized}</p>
            <p className="font-mono text-xs text-muted-foreground">
              {activeNode.claim.evidence.length} evidence items · confidence {activeNode.claim.confidence}
            </p>
            <a href={`#claim-${activeNode.claim.index}`} className="text-xs text-cyan-300 hover:underline">
              Jump to claim card →
            </a>
          </div>
        )}
        {activeNode?.kind === "source" && (
          <div className="space-y-3">
            <p className="eyebrow">{kindStyle(activeNode.evidence.kind).label}</p>
            <p className="font-medium leading-snug">
              <SafeLink href={activeNode.evidence.url}>{activeNode.evidence.title || activeNode.evidence.url}</SafeLink>
            </p>
            <p className="font-mono text-xs text-cyan-200/80">
              {activeNode.evidence.domain} · {categoryLabel(activeNode.evidence.source_category)} ·{" "}
              {activeNode.evidence.is_primary ? "primary" : "secondary"}
            </p>
            <ul className="space-y-1.5">
              {activeNode.links.map((l, i) => {
                const c = byId.get(l.claimId);
                const st = STANCE_STYLES[l.stance] ?? STANCE_STYLES.unrelated;
                return (
                  <li key={i} className="flex items-center gap-2 text-xs">
                    <span className="h-0.5 w-4 rounded" style={{ background: st.hex }} />
                    <span style={{ color: st.hex }}>{st.label}</span>
                    <span className="text-muted-foreground">claim {c?.kind === "claim" ? c.claim.index + 1 : "?"}</span>
                  </li>
                );
              })}
            </ul>
            {activeNode.evidence.excerpt && (
              <p className="line-clamp-6 border-l-2 border-border pl-2 text-xs text-muted-foreground">
                {activeNode.evidence.excerpt}
              </p>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
