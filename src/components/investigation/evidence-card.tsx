import { CalendarDays, Clock, Users } from "lucide-react";
import type { Evidence } from "@/lib/types";
import { categoryLabel, formatDate, formatDateTime, kindStyle, STANCE_STYLES } from "@/lib/verdict";
import { SafeLink } from "@/components/common/safe-link";
import { cn } from "@/lib/utils";

export function EvidenceCard({ evidence: e, groupSize }: { evidence: Evidence; groupSize: number }) {
  const kind = kindStyle(e.kind);
  const stance = STANCE_STYLES[e.stance] ?? STANCE_STYLES.unrelated;
  const relevance = Math.max(0, Math.min(1, Number.isFinite(e.relevance) ? e.relevance : 0));
  return (
    <article className="print-break rounded-md border border-border bg-background/50 p-4">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className={cn("rounded border px-1.5 py-0.5 font-mono text-[0.62rem] uppercase tracking-wider", kind.cls)}>
          {kind.label}
        </span>
        {e.kind === "fact_check" && e.fact_check_rating && (
          <span
            className="rounded border border-violet-400/30 px-1.5 py-0.5 text-[0.68rem] text-violet-100"
            title="The fact-checker's own rating of the claim they reviewed, shown verbatim. It is not SachCheck's verdict."
          >
            Publisher&apos;s original rating: <strong className="font-medium">{e.fact_check_rating}</strong>
          </span>
        )}
        <span className={cn("rounded border px-1.5 py-0.5 font-mono text-[0.62rem] uppercase tracking-wider", stance.cls)}>
          {stance.label}
        </span>
        <span className="rounded border border-border px-1.5 py-0.5 font-mono text-[0.62rem] uppercase tracking-wider text-muted-foreground">
          {e.is_primary ? "Primary" : "Secondary"}
        </span>
      </div>
      <h4 className="mt-3 text-sm font-medium leading-snug">
        <SafeLink href={e.url} className="text-foreground hover:text-cyan-200">
          {e.title || e.url}
        </SafeLink>
      </h4>
      <p className="mt-1 flex flex-wrap gap-x-2 font-mono text-[0.68rem] text-muted-foreground">
        <span className="text-cyan-200/80">{e.domain}</span>
        {e.publisher && e.publisher !== e.domain && <span>· {e.publisher}</span>}
        <span>· {categoryLabel(e.source_category)}</span>
        <span>· via {e.provider}</span>
      </p>
      {e.kind === "fact_check" && e.claim_reviewed && (
        <div className="mt-3 rounded border border-violet-400/20 bg-violet-400/5 px-3 py-2 text-[0.78rem] leading-relaxed">
          <p className="font-mono text-[0.6rem] uppercase tracking-wider text-violet-200/80">
            Previously published fact-check · claim it reviewed
          </p>
          <p className="mt-1 text-foreground/85">&ldquo;{e.claim_reviewed}&rdquo;</p>
          {(e.claimant || e.claim_date || e.review_language) && (
            <p className="mt-1 font-mono text-[0.62rem] text-muted-foreground">
              {e.claimant && <>claimant: {e.claimant} </>}
              {e.claim_date && <>· claim date: {formatDate(e.claim_date)} </>}
              {e.review_language && <>· review language: {e.review_language}</>}
            </p>
          )}
        </div>
      )}
      {e.excerpt && (
        <blockquote className="mt-3 border-l-2 border-border pl-3 text-[0.82rem] leading-relaxed text-foreground/80">
          {e.excerpt}
        </blockquote>
      )}
      {e.stance_reason && (
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          <span className="text-foreground/80">Why {stance.label.toLowerCase()}: </span>
          {e.stance_reason}
        </p>
      )}
      <div className="mt-3 flex items-center gap-2">
        <span className="w-16 shrink-0 font-mono text-[0.62rem] uppercase tracking-wider text-muted-foreground">
          Relevance
        </span>
        <span className="h-1 flex-1 overflow-hidden rounded-full bg-border">
          <span className="block h-full rounded-full bg-cyan-300/80" style={{ width: `${relevance * 100}%` }} />
        </span>
        <span className="w-8 text-right font-mono text-[0.65rem] text-muted-foreground">{Math.round(relevance * 100)}%</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[0.65rem] text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <CalendarDays className="size-3" /> published {e.published_at ? formatDate(e.published_at) : "date not reported"}
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock className="size-3" /> retrieved {formatDateTime(e.retrieved_at)}
        </span>
      </div>
      {groupSize > 1 && (
        <p className="mt-3 flex items-start gap-1.5 rounded border border-amber-400/20 bg-amber-400/5 px-2 py-1.5 text-[0.7rem] text-amber-100/90">
          <Users className="mt-0.5 size-3 shrink-0" />
          Same origin as {groupSize - 1} other source{groupSize > 2 ? "s" : ""} here ({e.independence_group}) — not
          independent corroboration.
        </p>
      )}
    </article>
  );
}
