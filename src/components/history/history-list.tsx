"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, FileText, ImageIcon, Link2, Loader2, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteInvestigation, listInvestigations } from "@/lib/api";
import type { InvestigationSummary, Verdict } from "@/lib/types";
import { VERDICTS } from "@/lib/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { VerdictBadge } from "@/components/common/verdict-badge";
import { EmptyState, ErrorPanel } from "@/components/common/state-panels";
import { formatDateTime, languageLabel, statusLabel, verdictStyle } from "@/lib/verdict";

const VERDICT_ITEMS = [
  { value: "all", label: "All verdicts" },
  ...VERDICTS.map((v) => ({ value: v, label: verdictStyle(v).label })),
];

function InputIcon({ type }: { type: string }) {
  const cls = "size-4 text-muted-foreground";
  if (type === "url") return <Link2 className={cls} />;
  if (type === "image") return <ImageIcon className={cls} />;
  return <FileText className={cls} />;
}

export function HistoryList() {
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [verdict, setVerdict] = useState<Verdict | "all">("all");
  const [items, setItems] = useState<InvestigationSummary[] | null>(null);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const [pendingDelete, setPendingDelete] = useState<InvestigationSummary | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q.trim()), 300);
    return () => clearTimeout(t);
  }, [q]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await listInvestigations({
        limit: 50,
        q: debouncedQ,
        verdict: verdict === "all" ? "" : verdict,
      });
      setItems(res.items);
      setTotal(res.total);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, [debouncedQ, verdict]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch when filters change
    void load();
  }, [load]);

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteInvestigation(pendingDelete.id);
      setItems((prev) => prev?.filter((i) => i.id !== pendingDelete.id) ?? null);
      setTotal((t) => Math.max(0, t - 1));
      toast.success("Investigation deleted");
      setPendingDelete(null);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  }

  const filtering = debouncedQ !== "" || verdict !== "all";

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search claims, titles or text…"
            className="h-10 bg-card pl-9"
            aria-label="Search investigations"
          />
        </div>
        <Select
          items={VERDICT_ITEMS}
          value={verdict}
          onValueChange={(v) => {
            if (v === "all" || VERDICTS.includes(v as Verdict)) setVerdict(v as Verdict | "all");
          }}
        >
          <SelectTrigger className="h-10 min-w-44 bg-card" aria-label="Filter by verdict">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {VERDICT_ITEMS.map((i) => (
              <SelectItem key={i.value} value={i.value}>
                {i.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {error != null ? (
        <ErrorPanel error={error} onRetry={() => void load()} />
      ) : items === null ? (
        <div className="space-y-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      ) : items.length === 0 ? (
        filtering ? (
          <div className="rounded-lg border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
            No investigations match these filters.
            <button
              type="button"
              className="ml-2 text-cyan-300 hover:underline"
              onClick={() => {
                setQ("");
                setVerdict("all");
              }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <EmptyState
            title="No investigations yet"
            description="Every investigation you run is saved here with its full evidence trail."
          />
        )
      ) : (
        <>
          <p className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
            {loading && <Loader2 className="size-3 animate-spin" />}
            Showing {items.length} of {total}
          </p>
          <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
            {items.map((it) => (
              <li key={it.id} className="group relative flex items-center gap-4 px-4 py-4 transition-colors hover:bg-secondary/50 sm:px-5">
                <InputIcon type={it.input_type} />
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/investigations/${encodeURIComponent(it.id)}`}
                    className="line-clamp-2 text-sm leading-snug text-foreground after:absolute after:inset-0"
                  >
                    {it.title || "(untitled investigation)"}
                  </Link>
                  <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[0.68rem] text-muted-foreground">
                    <span>{formatDateTime(it.created_at)}</span>
                    <span>{it.claim_count} claim{it.claim_count === 1 ? "" : "s"}</span>
                    <span>{languageLabel(it.detected_language)}</span>
                    {it.status !== "completed" && <span className="text-amber-300">{statusLabel(it.status)}</span>}
                  </p>
                </div>
                <div className="hidden items-center gap-1 md:flex" aria-label="Verdict counts">
                  {VERDICTS.map((v) =>
                    it.counts?.[v] ? (
                      <span key={v} className={`font-mono text-[0.68rem] ${verdictStyle(v).text}`} title={verdictStyle(v).label}>
                        {it.counts[v]}
                        {v[0]}
                      </span>
                    ) : null,
                  )}
                </div>
                <VerdictBadge verdict={it.overall_verdict} size="sm" />
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="relative z-10 text-muted-foreground hover:text-rose-300"
                  aria-label="Delete investigation"
                  onClick={() => setPendingDelete(it)}
                >
                  <Trash2 />
                </Button>
                <ChevronRight className="hidden size-4 text-muted-foreground sm:block" />
              </li>
            ))}
          </ul>
        </>
      )}

      <Dialog open={pendingDelete !== null} onOpenChange={(o) => !o && !deleting && setPendingDelete(null)}>
        <DialogContent className="border border-border bg-card sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete this investigation?</DialogTitle>
            <DialogDescription>
              &ldquo;{pendingDelete?.title.slice(0, 100)}&rdquo; and all of its evidence will be permanently removed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="bg-transparent">
            <DialogClose render={<Button variant="outline" disabled={deleting} />}>Cancel</DialogClose>
            <Button variant="destructive" onClick={() => void confirmDelete()} disabled={deleting}>
              {deleting ? <Loader2 className="animate-spin" /> : <Trash2 />} Delete permanently
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
