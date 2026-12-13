"use client";

import { useMemo, useState } from "react";
import { AlertOctagon, ChevronDown, HelpCircle, Search } from "lucide-react";
import type { Claim, Evidence } from "@/lib/types";
import { VerdictBadge } from "@/components/common/verdict-badge";
import { QualifierChip } from "@/components/common/qualifier-chip";
import { ConfidenceMeter } from "@/components/common/confidence-meter";
import { EvidenceCard } from "./evidence-card";
import { languageLabel, verdictStyle } from "@/lib/verdict";
import { cn } from "@/lib/utils";

function splitEvidence(claim: Claim) {
  const sup = new Set(claim.supporting_ids);
  const con = new Set(claim.contradicting_ids);
  const supporting: Evidence[] = [];
  const contradicting: Evidence[] = [];
  const context: Evidence[] = [];
  const unrelated: Evidence[] = [];
  for (const e of claim.evidence) {
    if (sup.has(e.id) || (e.stance === "supports" && !con.has(e.id))) supporting.push(e);
    else if (con.has(e.id) || e.stance === "contradicts") contradicting.push(e);
    else if (e.stance === "context") context.push(e);
    else unrelated.push(e);
  }
  return { supporting, contradicting, context, unrelated };
}

export function ClaimCard({ claim, defaultOpen = false }: { claim: Claim; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const [showUnrelated, setShowUnrelated] = useState(false);
  const groups = useMemo(() => splitEvidence(claim), [claim]);
  const groupSizes = useMemo(() => {
    const m = new Map<string, number>();
    for (const e of claim.evidence) {
      if (!e.independence_group) continue;
      m.set(e.independence_group, (m.get(e.independence_group) ?? 0) + 1);
    }
    return m;
  }, [claim.evidence]);
  const size = (e: Evidence) => (e.independence_group ? groupSizes.get(e.independence_group) ?? 1 : 1);
  const vs = verdictStyle(claim.verdict);
  const meta = [
    ...claim.entities.map((x) => ({ k: "entity", v: x })),
    ...claim.dates.map((x) => ({ k: "date", v: x })),
    ...claim.locations.map((x) => ({ k: "place", v: x })),
  ];

  return (
    <article
      id={`claim-${claim.index}`}
      className="print-break scroll-mt-24 overflow-hidden rounded-lg border border-border bg-card"
    >
      <div className="relative">
        <span className={cn("absolute inset-y-0 left-0 w-0.5", vs.dot)} aria-hidden />
        <div className="p-5 pl-6 sm:p-6 sm:pl-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-cyan-300">CLAIM {String(claim.index + 1).padStart(2, "0")}</span>
            <span className="font-mono text-[0.65rem] uppercase tracking-wider text-muted-foreground">
              · {languageLabel(claim.language)}
              {!claim.checkworthy && " · low check-worthiness"}
            </span>
            <div className="ml-auto flex flex-wrap items-center gap-1.5">
              {claim.qualifiers.map((q) => (
                <QualifierChip key={q} qualifier={q} />
              ))}
              <VerdictBadge verdict={claim.verdict} />
            </div>
          </div>

          <blockquote className="mt-4 border-l border-border pl-3 text-sm italic leading-relaxed text-muted-foreground">
            &ldquo;{claim.original_text}&rdquo;
          </blockquote>
          <h3 className="mt-3 font-display text-xl leading-snug tracking-tight sm:text-[1.35rem]">
            {claim.normalized}
          </h3>

          <div className="mt-4">
            <ConfidenceMeter confidence={claim.confidence} />
          </div>

          <p className="mt-4 text-[0.95rem] leading-relaxed text-foreground/90">{claim.explanation}</p>

          {claim.contradiction_notes && (
            <div className="mt-4 flex gap-2.5 rounded-md border border-amber-400/30 bg-amber-400/5 p-3">
              <AlertOctagon className="mt-0.5 size-4 shrink-0 text-amber-300" />
              <div>
                <p className="font-mono text-[0.65rem] uppercase tracking-wider text-amber-200">Sources conflict</p>
                <p className="mt-1 text-sm leading-relaxed text-amber-50/90">{claim.contradiction_notes}</p>
              </div>
            </div>
          )}

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div className="rounded-md border border-border bg-background/40 p-3">
              <p className="flex items-center gap-1.5 font-mono text-[0.65rem] uppercase tracking-wider text-muted-foreground">
                <HelpCircle className="size-3" /> What is still unknown
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-foreground/85">{claim.what_is_unknown || "—"}</p>
            </div>
            <div className="rounded-md border border-border bg-background/40 p-3">
              <p className="flex items-center gap-1.5 font-mono text-[0.65rem] uppercase tracking-wider text-muted-foreground">
                <Search className="size-3" /> Evidence that would settle it
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-foreground/85">{claim.evidence_needed || "—"}</p>
            </div>
          </div>

          {meta.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {meta.map((m, i) => (
                <span
                  key={`${m.k}-${m.v}-${i}`}
                  className="inline-flex items-center gap-1 rounded border border-border bg-secondary/60 px-1.5 py-0.5 text-xs"
                >
                  <span className="font-mono text-[0.6rem] uppercase text-muted-foreground">{m.k}</span>
                  {m.v}
                </span>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="no-print flex w-full items-center justify-between gap-3 border-t border-border px-5 py-3 text-left text-sm transition-colors hover:bg-secondary/50 sm:px-6"
        >
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="text-foreground">Evidence comparison</span>
            <span className="font-mono text-[0.68rem] text-emerald-300">{groups.supporting.length} supporting</span>
            <span className="font-mono text-[0.68rem] text-rose-300">{groups.contradicting.length} contradicting</span>
            <span className="font-mono text-[0.68rem] text-amber-300">{groups.context.length} context</span>
          </span>
          <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", open && "rotate-180")} />
        </button>
      </div>

      <div className={cn("border-t border-border bg-background/30 p-4 sm:p-6", !open && "hidden print:block")}>
        {claim.evidence.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No evidence was retrieved for this claim. The verdict reflects that absence — see &ldquo;what is still
            unknown&rdquo; above.
          </p>
        ) : (
          <>
            <div className="grid gap-6 lg:grid-cols-2">
              <EvidenceColumn title="Supporting" tone="emerald" items={groups.supporting} size={size} />
              <EvidenceColumn title="Contradicting" tone="rose" items={groups.contradicting} size={size} />
            </div>
            <div className="mt-6">
              <EvidenceColumn title="Context" tone="amber" items={groups.context} size={size} grid />
            </div>
            {groups.unrelated.length > 0 && (
              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => setShowUnrelated((s) => !s)}
                  className="no-print text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  {showUnrelated ? "Hide" : "Show"} {groups.unrelated.length} retrieved result
                  {groups.unrelated.length > 1 ? "s" : ""} judged unrelated
                </button>
                {showUnrelated && (
                  <div className="mt-3 grid gap-3 lg:grid-cols-2">
                    {groups.unrelated.map((e) => (
                      <EvidenceCard key={e.id} evidence={e} groupSize={size(e)} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </article>
  );
}

function EvidenceColumn({
  title,
  tone,
  items,
  size,
  grid = false,
}: {
  title: string;
  tone: "emerald" | "rose" | "amber";
  items: Evidence[];
  size: (e: Evidence) => number;
  grid?: boolean;
}) {
  const dot = { emerald: "bg-emerald-400", rose: "bg-rose-400", amber: "bg-amber-400" }[tone];
  return (
    <section>
      <h4 className="mb-3 flex items-center gap-2 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-muted-foreground">
        <span className={cn("size-1.5 rounded-full", dot)} /> {title}
        <span className="text-foreground/60">({items.length})</span>
      </h4>
      {items.length === 0 ? (
        <p className="rounded-md border border-dashed border-border px-3 py-4 text-center text-xs text-muted-foreground">
          No {title.toLowerCase()} evidence found.
        </p>
      ) : (
        <div className={cn("grid gap-3", grid && "lg:grid-cols-2")}>
          {items.map((e) => (
            <EvidenceCard key={e.id} evidence={e} groupSize={size(e)} />
          ))}
        </div>
      )}
    </section>
  );
}
