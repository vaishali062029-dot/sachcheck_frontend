"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3, RefreshCw } from "lucide-react";
import { getStats } from "@/lib/api";
import type { StatsResponse } from "@/lib/types";
import { VERDICTS } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorPanel } from "@/components/common/state-panels";
import { VerdictBadge } from "@/components/common/verdict-badge";
import { categoryLabel, formatDateTime, inputTypeLabel, kindStyle, languageLabel, verdictStyle } from "@/lib/verdict";
import { DailyChart, HBarChart, VerdictDonut } from "./charts";
import { cn } from "@/lib/utils";

export function DashboardView() {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setStats(await getStats());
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

  const refresh = (
    <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}>
      <RefreshCw className={loading ? "animate-spin" : ""} /> Refresh
    </Button>
  );

  if (error) return <ErrorPanel error={error} onRetry={() => void load()} />;
  if (!stats)
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
        </div>
      </div>
    );

  if (stats.total_investigations === 0)
    return (
      <div className="space-y-4">
        <div className="flex justify-end">{refresh}</div>
        <EmptyState
          icon={<BarChart3 className="size-8" />}
          title="No investigations yet — start one"
          description="The dashboard only shows real aggregates from completed investigations. Run your first investigation to populate it."
        />
      </div>
    );

  const tiles: { label: string; value: number; cls?: string }[] = [
    { label: "Investigations", value: stats.total_investigations },
    { label: "Claims checked", value: stats.total_claims },
    ...VERDICTS.map((v) => ({ label: verdictStyle(v).label, value: stats.verdicts[v] ?? 0, cls: verdictStyle(v).text })),
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="font-mono text-xs text-muted-foreground">Real aggregates from the SachCheck database</p>
        {refresh}
      </div>

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-3 lg:grid-cols-6">
        {tiles.map((t) => (
          <div key={t.label} className="bg-card px-5 py-4">
            <p className="eyebrow">{t.label}</p>
            <p className={cn("mt-2 font-mono text-3xl tracking-tight", t.value > 0 ? t.cls : "text-muted-foreground/60")}>{t.value.toLocaleString()}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Verdict distribution" subtitle="Across all claims">
          <VerdictDonut verdicts={stats.verdicts} />
        </Panel>
        <Panel title="Investigations per day">
          <DailyChart daily={stats.daily} />
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Evidence by kind">
          <HBarChart data={stats.evidence_by_kind} color="#22D3EE" labelFor={(k) => kindStyle(k).label} />
        </Panel>
        <Panel title="Evidence by source category">
          <HBarChart data={stats.evidence_by_category} color="#2DD4BF" labelFor={categoryLabel} />
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Input type">
          <HBarChart data={stats.by_input_type} color="#818CF8" labelFor={inputTypeLabel} />
        </Panel>
        <Panel title="Detected language">
          <HBarChart data={stats.by_language} color="#818CF8" labelFor={languageLabel} />
        </Panel>
        <Panel title="Top source domains">
          {stats.top_domains.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No sources yet.</p>
          ) : (
            <ol className="space-y-2">
              {stats.top_domains.slice(0, 10).map((d, i) => {
                const max = stats.top_domains[0]?.count || 1;
                return (
                  <li key={d.domain} className="text-sm">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="truncate font-mono text-xs text-cyan-200/90">
                        <span className="mr-2 text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                        {d.domain}
                      </span>
                      <span className="font-mono text-xs">{d.count}</span>
                    </div>
                    <div className="mt-1 h-0.5 rounded-full bg-border">
                      <div className="h-full rounded-full bg-cyan-300/60" style={{ width: `${(d.count / max) * 100}%` }} />
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </Panel>
      </div>

      <Panel title="Recent investigations" action={<Link href="/history" className="text-xs text-cyan-300 hover:underline">View all →</Link>}>
        {stats.recent.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">Nothing recent.</p>
        ) : (
          <ul className="-mx-5 divide-y divide-border">
            {stats.recent.map((r) => (
              <li key={r.id}>
                <Link
                  href={`/investigations/${encodeURIComponent(r.id)}`}
                  className="flex items-center gap-4 px-5 py-3 transition-colors hover:bg-secondary/50"
                >
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-1 text-sm">{r.title || "(untitled)"}</span>
                    <span className="font-mono text-[0.68rem] text-muted-foreground">
                      {formatDateTime(r.created_at)} · {r.claim_count} claims
                    </span>
                  </span>
                  <VerdictBadge verdict={r.overall_verdict} size="sm" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}

function Panel({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-border bg-card p-5">
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <div>
          <h2 className="text-sm font-medium">{title}</h2>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
