"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BarChart3, ChevronRight, RefreshCw } from "lucide-react";
import { getStats } from "@/lib/api";
import type { StatsResponse } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorPanel } from "@/components/common/state-panels";
import { VerdictBadge } from "@/components/common/verdict-badge";
import { categoryLabel, formatDateTime, inputTypeLabel, kindStyle, languageLabel } from "@/lib/verdict";
import { relativeTime } from "@/components/history/relative-time";
import { BarList, DailyChart, VerdictDonut, toRows } from "./charts";

export function DashboardView() {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setStats(await getStats());
      setUpdatedAt(new Date());
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch
    void load();
  }, [load]);

  const toolbar = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="font-mono text-xs text-muted-foreground" aria-live="polite">
        {loading
          ? "Fetching live aggregates…"
          : updatedAt
            ? `Live from /api/stats · updated ${updatedAt.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}`
            : "Live from /api/stats"}
      </p>
      <Button variant="outline" className="h-11 px-4 md:h-8 md:px-3" onClick={() => void load()} disabled={loading}>
        <RefreshCw className={loading ? "motion-safe:animate-spin" : ""} aria-hidden /> Refresh
      </Button>
    </div>
  );

  if (error != null && !stats) return <ErrorPanel error={error} title="Could not load statistics" onRetry={() => void load()} />;
  if (!stats) return <DashboardSkeleton />;

  if (stats.total_investigations === 0)
    return (
      <div className="space-y-4">
        {toolbar}
        <EmptyState
          icon={<BarChart3 className="size-8" />}
          title="No investigations yet"
          description="The dashboard only shows real aggregates from saved investigations. Run your first investigation to populate it."
        />
      </div>
    );

  const evidenceTotal = Object.values(stats.evidence_by_kind).reduce((n, v) => n + v, 0);
  const factChecks = stats.evidence_by_kind.fact_check ?? 0;
  const languages = toRows(stats.by_language, languageLabel);
  const falseCount = stats.verdicts.FALSE ?? 0;

  const tiles: { label: string; value: string; sub?: string }[] = [
    {
      label: "Investigations",
      value: stats.total_investigations.toLocaleString(),
      sub:
        stats.total_investigations > 0
          ? `${(stats.total_claims / stats.total_investigations).toFixed(1)} claims on average`
          : undefined,
    },
    {
      label: "Claims checked",
      value: stats.total_claims.toLocaleString(),
      sub:
        stats.total_claims > 0
          ? `${falseCount.toLocaleString()} rated false (${Math.round((falseCount / stats.total_claims) * 100)}%)`
          : undefined,
    },
    {
      label: "Evidence items",
      value: evidenceTotal.toLocaleString(),
      sub: factChecks > 0 ? `${factChecks.toLocaleString()} published fact-checks` : undefined,
    },
    {
      label: "Languages",
      value: languages.length.toLocaleString(),
      sub: languages.length > 0 ? languages.map((l) => l.label).join(" · ") : undefined,
    },
  ];

  return (
    <div className="space-y-6" aria-busy={loading}>
      {toolbar}

      {error != null && <ErrorPanel error={error} title="Refresh failed — showing the last loaded figures" onRetry={() => void load()} />}

      <section aria-label="Key figures">
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {tiles.map((t) => (
            <div key={t.label} className="min-w-0 rounded-lg border border-border bg-card p-3.5 sm:p-5">
              <dt className="eyebrow break-words text-[0.625rem] tracking-[0.08em] sm:text-[0.6875rem] sm:tracking-[0.14em]">
                {t.label}
              </dt>
              <dd className="mt-2 font-display text-3xl tabular-nums tracking-tight sm:text-4xl">{t.value}</dd>
              {t.sub && <dd className="mt-1 text-xs leading-snug text-muted-foreground">{t.sub}</dd>}
            </div>
          ))}
        </dl>
      </section>

      <div className="grid gap-4 lg:grid-cols-12">
        <Panel id="verdicts" title="Verdict distribution" subtitle="Final verdict per checked claim" className="lg:col-span-5">
          <VerdictDonut verdicts={stats.verdicts} />
        </Panel>
        <Panel id="daily" title="Daily activity" subtitle="Investigations started per day" className="lg:col-span-7">
          <DailyChart daily={stats.daily} />
        </Panel>
      </div>

      <section aria-labelledby="sources-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="sources-heading" className="font-display text-2xl tracking-tight">
            Evidence sources
          </h2>
          <p className="font-mono text-xs text-muted-foreground">
            {evidenceTotal.toLocaleString()} evidence item{evidenceTotal === 1 ? "" : "s"} retrieved
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Panel id="by-category" level={3} title="By source category" subtitle="Who published the evidence">
            <BarList
              label="Evidence items by source category"
              rows={toRows(stats.evidence_by_category, categoryLabel)}
              emptyText="No evidence collected yet."
            />
          </Panel>
          <Panel id="by-kind" level={3} title="By retrieval method" subtitle="How the evidence was found">
            <BarList
              label="Evidence items by retrieval method"
              rows={toRows(stats.evidence_by_kind, (k) => kindStyle(k).label)}
              barClassName="bg-teal-300/70"
              emptyText="No evidence collected yet."
            />
          </Panel>
          <Panel
            id="domains"
            level={3}
            title="Most-cited domains"
            subtitle={`Top ${Math.min(10, stats.top_domains.length)} by evidence items`}
            className="md:col-span-2 lg:col-span-1"
          >
            <BarList
              label="Most-cited source domains"
              rows={stats.top_domains.slice(0, 10).map((d) => ({ key: d.domain, label: d.domain, value: d.count }))}
              ranked
              monoLabels
              showShare={false}
              emptyText="No sources cited yet."
            />
          </Panel>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          id="recent"
          title="Recent investigations"
          className="lg:col-span-2"
          flush
          action={
            <Link
              href="/history"
              className="inline-flex min-h-11 shrink-0 items-center gap-1 whitespace-nowrap text-sm text-cyan-300 outline-none hover:underline focus-visible:underline md:min-h-0 md:text-xs"
            >
              View all <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          }
        >
          {stats.recent.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground sm:px-5">Nothing recent.</p>
          ) : (
            <ul className="divide-y divide-border border-t border-border">
              {stats.recent.map((r) => (
                <li key={r.id}>
                  <Link
                    href={`/investigations/${encodeURIComponent(r.id)}`}
                    className="group flex min-h-14 items-center gap-3 px-4 py-3 outline-none transition-colors hover:bg-secondary/40 focus-visible:bg-secondary/40 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-5"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 break-words text-sm leading-snug sm:line-clamp-1">
                        {r.title?.trim() || "(untitled investigation)"}
                      </span>
                      <span className="mt-1 flex flex-wrap gap-x-2 font-mono text-[0.68rem] text-muted-foreground">
                        <time dateTime={r.created_at} title={formatDateTime(r.created_at)}>
                          {relativeTime(r.created_at)}
                        </time>
                        <span aria-hidden>·</span>
                        <span>
                          {r.claim_count} claim{r.claim_count === 1 ? "" : "s"}
                        </span>
                        <span aria-hidden>·</span>
                        <span>{languageLabel(r.detected_language)}</span>
                      </span>
                    </span>
                    <VerdictBadge verdict={r.overall_verdict} size="sm" className="shrink-0" />
                    <ChevronRight
                      className="hidden size-4 shrink-0 text-muted-foreground transition-transform motion-safe:group-hover:translate-x-0.5 sm:block"
                      aria-hidden
                    />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-1 lg:content-start">
          <Panel id="by-language" title="Detected language">
            <BarList label="Investigations by detected language" rows={languages} barClassName="bg-sky-300/60" />
          </Panel>
          <Panel id="by-input" title="Input type">
            <BarList
              label="Investigations by input type"
              rows={toRows(stats.by_input_type, inputTypeLabel)}
              barClassName="bg-sky-300/60"
            />
          </Panel>
        </div>
      </div>
    </div>
  );
}

function Panel({
  id,
  title,
  subtitle,
  action,
  className,
  flush = false,
  level = 2,
  children,
}: {
  id: string;
  /** Heading level: 2 for top-level panels, 3 when nested under a section h2. */
  level?: 2 | 3;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
  /** Let children run edge-to-edge (lists with their own padding). */
  flush?: boolean;
  children: React.ReactNode;
}) {
  const headingId = `panel-${id}`;
  const Heading = level === 3 ? "h3" : "h2";
  return (
    <section
      aria-labelledby={headingId}
      className={`min-w-0 rounded-lg border border-border bg-card ${flush ? "pt-4 sm:pt-5" : "p-4 sm:p-5"} ${className ?? ""}`}
    >
      <div className={`mb-4 flex items-start justify-between gap-3 ${flush ? "px-4 sm:px-5" : ""}`}>
        <div className="min-w-0">
          <Heading id={headingId} className="font-display text-lg leading-tight">
            {title}
          </Heading>
          {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading statistics">
      <div className="flex justify-between">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-11 w-24 md:h-8" />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-lg" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-12">
        <Skeleton className="h-72 rounded-lg lg:col-span-5" />
        <Skeleton className="h-72 rounded-lg lg:col-span-7" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-64 rounded-lg" />
        <Skeleton className="h-64 rounded-lg" />
        <Skeleton className="h-64 rounded-lg md:col-span-2 lg:col-span-1" />
      </div>
    </div>
  );
}
