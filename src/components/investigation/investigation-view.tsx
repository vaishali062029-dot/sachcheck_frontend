"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, FileText, Info, Network, PlugZap, RotateCcw, Table2, XCircle } from "lucide-react";
import { ApiError, getInvestigation } from "@/lib/api";
import type { Investigation } from "@/lib/types";
import { ErrorPanel } from "@/components/common/state-panels";
import { IntegrationList } from "@/components/common/integration-list";
import { SafeLink } from "@/components/common/safe-link";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProgressTimeline } from "./progress-timeline";
import { Disclosure } from "@/components/common/disclosure";
import { ReportHeader } from "./report-header";
import { ClaimCard } from "./claim-card";
import { SourceIntelligence } from "./source-intelligence";
import { KnowledgeGraph } from "./knowledge-graph";
import { SignalsPanel } from "./signals-panel";
import { inputTypeLabel } from "@/lib/verdict";

const POLL_MS = 1500;

function isTerminal(inv: Investigation | null) {
  return !!inv && (inv.status === "completed" || inv.status === "failed");
}

export function InvestigationView({ id }: { id: string }) {
  const [inv, setInv] = useState<Investigation | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [attempt, setAttempt] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const retry = useCallback(() => {
    setError(null);
    setAttempt((a) => a + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    let failures = 0;
    async function tick() {
      try {
        const data = await getInvestigation(id);
        if (cancelled) return;
        failures = 0;
        setInv(data);
        setError(null);
        if (!isTerminal(data)) timer.current = setTimeout(tick, POLL_MS);
      } catch (e) {
        if (cancelled) return;
        failures += 1;
        // 404s are final; transient network errors retry a few times before surfacing.
        if (e instanceof ApiError && e.status === 404) {
          setError(e);
          return;
        }
        if (failures >= 3) {
          setError(e);
          return;
        }
        timer.current = setTimeout(tick, POLL_MS * 2);
      }
    }
    void tick();
    return () => {
      cancelled = true;
      if (timer.current) clearTimeout(timer.current);
    };
  }, [id, attempt]);

  if (error && !inv) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <div className="space-y-4">
        <ErrorPanel
          error={error}
          title={notFound ? "Investigation not found" : undefined}
          onRetry={notFound ? undefined : retry}
        />
        <BackLinks />
      </div>
    );
  }

  if (!inv) return <LoadingSkeleton />;

  if (inv.status === "failed") {
    return (
      <div className="space-y-6">
        <div className="rounded-lg border border-rose-500/30 bg-card p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <XCircle className="mt-0.5 size-6 shrink-0 text-rose-300" />
            <div className="space-y-2">
              <h2 className="font-display text-2xl">This investigation could not be completed</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {inv.error || "The backend reported a failure without further detail."}
              </p>
              <Link
                href="/investigate"
                className="mt-2 inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-cyan-300"
              >
                <RotateCcw className="size-4" /> Start a new investigation
              </Link>
            </div>
          </div>
        </div>
        <ProgressTimeline status={inv.status} events={inv.progress ?? []} />
        {inv.integrations?.length > 0 && <IntegrationsPanel inv={inv} />}
      </div>
    );
  }

  if (inv.status !== "completed") {
    return (
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <ProgressTimeline status={inv.status} events={inv.progress ?? []} />
        <div className="space-y-4">
          <SubmissionPanel inv={inv} />
          {error != null && (
            <div className="flex items-center justify-between gap-3 rounded-md border border-amber-400/30 bg-amber-400/5 px-3 py-2 text-xs text-amber-100">
              <span className="flex items-center gap-2">
                <PlugZap className="size-3.5" /> Lost contact with the backend. Live updates paused.
              </span>
              <button type="button" onClick={retry} className="font-medium text-amber-50 underline-offset-4 hover:underline">
                Resume
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  const claims = [...(inv.claims ?? [])].sort((a, b) => a.index - b.index);

  return (
    <div className="space-y-6 print-expand sm:space-y-8">
      <ReportHeader inv={inv} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
        <div className="min-w-0">
          <Tabs defaultValue="claims" className="gap-4 sm:gap-5">
            <TabsList
              variant="line"
              className="no-print h-11 w-full justify-start gap-4 overflow-x-auto overflow-y-hidden border-b border-border [scrollbar-width:none]"
            >
              <TabsTrigger value="claims" className="flex-none px-1">
                <FileText /> Claims <span className="font-mono text-xs text-muted-foreground">{claims.length}</span>
              </TabsTrigger>
              <TabsTrigger value="sources" className="flex-none px-1">
                <Table2 /> Source intelligence
              </TabsTrigger>
              <TabsTrigger value="graph" className="flex-none px-1">
                <Network /> Knowledge graph
              </TabsTrigger>
            </TabsList>
            <TabsContent value="claims" className="space-y-4 sm:space-y-5">
              {claims.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                  No check-worthy factual claims were found in this input. Opinions, greetings and questions are not
                  fact-checked.
                </p>
              ) : (
                claims.map((c, i) => <ClaimCard key={c.id} claim={c} defaultOpen={i === 0} />)
              )}
            </TabsContent>
            <TabsContent value="sources">
              <SourceIntelligence claims={claims} />
            </TabsContent>
            <TabsContent value="graph">
              <KnowledgeGraph claims={claims} />
            </TabsContent>
          </Tabs>
        </div>

        <aside className="space-y-6">
          <SubmissionPanel inv={inv} />
          <SignalsPanel signals={inv.signals ?? []} />
          <section className="rounded-lg border border-border bg-card px-5">
            <Disclosure
              buttonClassName="py-3"
              summary={
                <span className="flex items-baseline justify-between gap-3">
                  <span className="text-sm font-medium">Investigation timeline</span>
                  <span className="font-mono text-[0.65rem] text-muted-foreground">
                    {(inv.progress ?? []).length} events
                  </span>
                </span>
              }
              panelClassName="pb-4"
            >
              <ProgressTimeline status={inv.status} events={inv.progress ?? []} compact />
            </Disclosure>
          </section>
          <IntegrationsPanel inv={inv} />
        </aside>
      </div>

      {inv.disclaimer && (
        <p className="flex items-start gap-2.5 rounded-lg border border-border px-5 py-4 text-xs leading-relaxed text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0 text-cyan-300" />
          <span>{inv.disclaimer}</span>
        </p>
      )}
      <BackLinks />
    </div>
  );
}

function SubmissionPanel({ inv }: { inv: Investigation }) {
  const [expanded, setExpanded] = useState(false);
  const text = inv.analyzed_text || inv.original_input || "";
  const long = text.length > 600;
  return (
    <section className="rounded-lg border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
        <h2 className="text-sm font-medium">Original submission</h2>
        <span className="font-mono text-[0.65rem] uppercase tracking-wider text-muted-foreground">
          {inputTypeLabel(inv.input_type)}
        </span>
      </div>
      <div className="space-y-3 px-5 py-4">
        {inv.source_url && (
          <p className="break-all font-mono text-xs text-cyan-200">
            <SafeLink href={inv.source_url}>{inv.source_url}</SafeLink>
          </p>
        )}
        {inv.input_type === "image" && inv.original_input && (
          <p className="font-mono text-xs text-muted-foreground">file: {inv.original_input}</p>
        )}
        {text ? (
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/85">
            {long && !expanded ? text.slice(0, 600) + "…" : text}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">Text will appear once extraction completes.</p>
        )}
        {long && (
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="no-print text-xs text-cyan-300 hover:underline"
          >
            {expanded ? "Show less" : "Show full text"}
          </button>
        )}
      </div>
    </section>
  );
}

function IntegrationsPanel({ inv }: { inv: Investigation }) {
  return (
    <section className="rounded-lg border border-border bg-card">
      <div className="border-b border-border px-5 py-3.5">
        <h2 className="text-sm font-medium">Integrations used</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">Which evidence sources were actually available for this run.</p>
      </div>
      <div className="px-5 py-1">
        <IntegrationList integrations={inv.integrations ?? []} />
      </div>
    </section>
  );
}

function BackLinks() {
  return (
    <div className="no-print flex flex-wrap gap-4 text-sm">
      <Link href="/history" className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> All investigations
      </Link>
      <Link href="/investigate" className="text-cyan-300 hover:underline">
        New investigation
      </Link>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading investigation">
      <Skeleton className="h-56 w-full" />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
        <Skeleton className="h-96 w-full" />
      </div>
    </div>
  );
}
