"use client";

import Link from "next/link";
import { ChevronRight, FileText, ImageIcon, Link2, Trash2 } from "lucide-react";
import type { InvestigationSummary } from "@/lib/types";
import { VERDICTS } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { VerdictBadge } from "@/components/common/verdict-badge";
import { formatDateTime, inputTypeLabel, languageLabel, statusLabel, verdictStyle } from "@/lib/verdict";
import { relativeTime } from "./relative-time";

export function InputTypeIcon({ type, className = "size-3.5" }: { type: string; className?: string }) {
  if (type === "url") return <Link2 className={className} aria-hidden />;
  if (type === "image") return <ImageIcon className={className} aria-hidden />;
  return <FileText className={className} aria-hidden />;
}

function reportHref(id: string) {
  return `/investigations/${encodeURIComponent(id)}`;
}

function titleOf(it: InvestigationSummary) {
  return it.title?.trim() || "(untitled investigation)";
}

/** Per-verdict claim breakdown, e.g. "● 2 False ● 1 Unverified". Text is always present for AT. */
function VerdictBreakdown({ it, compact = false }: { it: InvestigationSummary; compact?: boolean }) {
  const parts = VERDICTS.filter((v) => (it.counts?.[v] ?? 0) > 0);
  if (parts.length === 0) return null;
  return (
    <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
      {parts.map((v) => {
        const s = verdictStyle(v);
        return (
          <span key={v} className="inline-flex items-center gap-1 font-mono text-[0.68rem] text-muted-foreground">
            <span className={`size-1.5 rounded-full ${s.dot}`} aria-hidden />
            <span className="text-foreground/90">{it.counts[v]}</span>
            {compact ? <span className="sr-only">{s.label}</span> : <span>{s.label}</span>}
          </span>
        );
      })}
    </span>
  );
}

function DateCell({ iso }: { iso: string }) {
  return (
    <time dateTime={iso} title={formatDateTime(iso)} className="block">
      <span className="block text-sm text-foreground/90">{relativeTime(iso)}</span>
      <span className="block font-mono text-[0.68rem] text-muted-foreground">{formatDateTime(iso)}</span>
    </time>
  );
}

function StatusNote({ status }: { status: string }) {
  if (status === "completed") return null;
  return (
    <span
      className={`font-mono text-[0.68rem] ${status === "failed" ? "text-rose-300" : "text-amber-300"}`}
    >
      {statusLabel(status)}
    </span>
  );
}

/* ---------------------------------------------------------------- desktop */

export function HistoryTable({
  items,
  onDelete,
}: {
  items: InvestigationSummary[];
  onDelete: (it: InvestigationSummary) => void;
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <table className="w-full table-fixed border-collapse text-left">
        <caption className="sr-only">Saved investigations, newest first</caption>
        <thead className="border-b border-border bg-secondary/30">
          <tr>
            <th scope="col" className="eyebrow px-5 py-3 font-normal">Investigation</th>
            <th scope="col" className="eyebrow w-32 px-3 py-3 font-normal">Verdict</th>
            <th scope="col" className="eyebrow w-28 px-3 py-3 font-normal lg:w-36">Claims</th>
            <th scope="col" className="eyebrow hidden w-28 px-3 py-3 font-normal lg:table-cell">Language</th>
            <th scope="col" className="eyebrow w-36 px-3 py-3 font-normal lg:w-44">Created</th>
            <th scope="col" className="w-20 px-3 py-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {items.map((it) => (
            <tr key={it.id} className="group relative align-top transition-colors hover:bg-secondary/40">
              <td className="px-5 py-4">
                <Link
                  href={reportHref(it.id)}
                  className="line-clamp-2 text-sm leading-snug text-foreground outline-none after:absolute after:inset-0 after:rounded-sm focus-visible:after:ring-2 focus-visible:after:ring-ring group-hover:text-cyan-100"
                >
                  {titleOf(it)}
                </Link>
                <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.68rem] text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <InputTypeIcon type={it.input_type} className="size-3" />
                    {inputTypeLabel(it.input_type)}
                  </span>
                  <span className="lg:hidden">{languageLabel(it.detected_language)}</span>
                  <StatusNote status={it.status} />
                </span>
              </td>
              <td className="px-3 py-4">
                <VerdictBadge verdict={it.overall_verdict} size="sm" />
              </td>
              <td className="px-3 py-4">
                <span className="block font-mono text-sm">
                  {it.claim_count}
                  <span className="sr-only"> claim{it.claim_count === 1 ? "" : "s"}</span>
                </span>
                <span className="mt-1 block">
                  <VerdictBreakdown it={it} compact />
                </span>
              </td>
              <td className="hidden px-3 py-4 text-sm text-muted-foreground lg:table-cell">
                {languageLabel(it.detected_language)}
              </td>
              <td className="px-3 py-4">
                <DateCell iso={it.created_at} />
              </td>
              <td className="px-3 py-3.5">
                <div className="flex items-center justify-end gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="relative z-10 text-muted-foreground hover:text-rose-300"
                    aria-label={`Delete investigation: ${titleOf(it).slice(0, 60)}`}
                    onClick={() => onDelete(it)}
                  >
                    <Trash2 />
                  </Button>
                  <ChevronRight
                    className="size-4 text-muted-foreground transition-transform motion-safe:group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ----------------------------------------------------------------- mobile */

export function HistoryCards({
  items,
  onDelete,
}: {
  items: InvestigationSummary[];
  onDelete: (it: InvestigationSummary) => void;
}) {
  return (
    <ul className="space-y-3" aria-label="Saved investigations, newest first">
      {items.map((it) => (
        <li
          key={it.id}
          className="relative rounded-lg border border-border bg-card p-4 transition-colors active:bg-secondary/40"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-wrap items-center gap-2 pt-2.5">
              <VerdictBadge verdict={it.overall_verdict} size="sm" />
              <StatusNote status={it.status} />
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="relative z-10 -mr-2 -mt-1 size-11 shrink-0 text-muted-foreground hover:text-rose-300"
              aria-label={`Delete investigation: ${titleOf(it).slice(0, 60)}`}
              onClick={() => onDelete(it)}
            >
              <Trash2 />
            </Button>
          </div>
          <Link
            href={reportHref(it.id)}
            className="mt-1 line-clamp-3 break-words text-[0.95rem] leading-snug text-foreground outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-ring"
          >
            {titleOf(it)}
          </Link>
          <div className="mt-3">
            <VerdictBreakdown it={it} />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border pt-3 font-mono text-[0.7rem] text-muted-foreground">
            <span>
              {it.claim_count} claim{it.claim_count === 1 ? "" : "s"}
            </span>
            <span>{languageLabel(it.detected_language)}</span>
            <span className="inline-flex items-center gap-1">
              <InputTypeIcon type={it.input_type} className="size-3" />
              {inputTypeLabel(it.input_type)}
            </span>
            <time dateTime={it.created_at} title={formatDateTime(it.created_at)} className="ml-auto">
              {relativeTime(it.created_at)}
            </time>
          </div>
        </li>
      ))}
    </ul>
  );
}

/* --------------------------------------------------------------- skeleton */

export function HistorySkeleton() {
  return (
    <div aria-hidden>
      <ul className="space-y-3 md:hidden">
        {[0, 1, 2, 3].map((i) => (
          <li key={i} className="rounded-lg border border-border bg-card p-4">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="mt-3 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-3/4" />
            <Skeleton className="mt-4 h-3 w-1/2" />
          </li>
        ))}
      </ul>
      <div className="hidden overflow-hidden rounded-lg border border-border bg-card md:block">
        <div className="border-b border-border bg-secondary/30 px-5 py-3">
          <Skeleton className="h-3 w-32" />
        </div>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center gap-6 border-b border-border px-5 py-4 last:border-b-0">
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-4 w-full max-w-lg" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-8 w-28" />
          </div>
        ))}
      </div>
    </div>
  );
}
