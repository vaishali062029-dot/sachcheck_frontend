"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FolderSearch, Loader2, Search, SearchX, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { deleteInvestigation, listInvestigations } from "@/lib/api";
import type { InvestigationSummary, Verdict } from "@/lib/types";
import { VERDICTS } from "@/lib/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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
import { EmptyState, ErrorPanel } from "@/components/common/state-panels";
import { verdictStyle } from "@/lib/verdict";
import { HistoryCards, HistorySkeleton, HistoryTable } from "./history-items";

const PAGE_SIZE = 50;
/** Backend rejects limit > 200. */
const MAX_LIMIT = 200;

const VERDICT_ITEMS = [
  { value: "all", label: "All verdicts" },
  ...VERDICTS.map((v) => ({ value: v, label: verdictStyle(v).label })),
];

export function HistoryList() {
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [verdict, setVerdict] = useState<Verdict | "all">("all");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [items, setItems] = useState<InvestigationSummary[] | null>(null);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const [pendingDelete, setPendingDelete] = useState<InvestigationSummary | null>(null);
  const [deleting, setDeleting] = useState(false);
  const requestId = useRef(0);

  // Debounce typing; a new search always starts again from the first page.
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQ(q.trim());
      setLimit(PAGE_SIZE);
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const load = useCallback(async () => {
    const id = ++requestId.current;
    setLoading(true);
    setError(null);
    try {
      const res = await listInvestigations({
        limit,
        q: debouncedQ,
        verdict: verdict === "all" ? "" : verdict,
      });
      if (id !== requestId.current) return; // a newer request superseded this one
      setItems(res.items);
      setTotal(res.total);
    } catch (e) {
      if (id !== requestId.current) return;
      setError(e);
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [debouncedQ, verdict, limit]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch when filters change
    void load();
  }, [load]);

  function clearFilters() {
    setQ("");
    setDebouncedQ("");
    setVerdict("all");
    setLimit(PAGE_SIZE);
  }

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
  const canLoadMore = items !== null && items.length < total && limit < MAX_LIMIT;

  return (
    <div className="space-y-5">
      <div role="search" className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search claims, titles or text…"
            className="h-11 bg-card pl-9 pr-11 md:h-10 [&::-webkit-search-cancel-button]:hidden"
            aria-label="Search investigations"
          />
          {q !== "" && (
            <button
              type="button"
              onClick={() => setQ("")}
              className="absolute right-0 top-0 inline-flex size-11 items-center justify-center rounded-r-lg text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring md:size-10"
              aria-label="Clear search"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
        <Select
          items={VERDICT_ITEMS}
          value={verdict}
          onValueChange={(v) => {
            if (v === "all" || VERDICTS.includes(v as Verdict)) {
              setVerdict(v as Verdict | "all");
              setLimit(PAGE_SIZE);
            }
          }}
        >
          <SelectTrigger
            className="w-full bg-card data-[size=default]:h-11 sm:w-48 md:data-[size=default]:h-10"
            aria-label="Filter by verdict"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {VERDICT_ITEMS.map((i) => (
              <SelectItem key={i.value} value={i.value} className="min-h-10">
                {i.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div
        className="flex min-h-5 flex-wrap items-center justify-between gap-2 font-mono text-xs text-muted-foreground"
        aria-live="polite"
      >
        <span className="inline-flex items-center gap-2">
          {loading && <Loader2 className="size-3 motion-safe:animate-spin" aria-hidden />}
          {items === null || error != null
            ? loading
              ? "Loading investigations…"
              : ""
            : total === 0
              ? filtering
                ? "No matches"
                : "No investigations yet"
              : `Showing ${items.length} of ${total} ${filtering ? "matching " : ""}investigation${total === 1 ? "" : "s"}`}
        </span>
        {filtering && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex min-h-11 items-center text-cyan-300 outline-none hover:underline focus-visible:underline md:min-h-0"
          >
            Clear filters
          </button>
        )}
      </div>

      {error != null ? (
        <ErrorPanel error={error} title="Could not load investigations" onRetry={() => void load()} />
      ) : items === null ? (
        <HistorySkeleton />
      ) : items.length === 0 ? (
        filtering ? (
          <div className="flex flex-col items-center rounded-lg border border-dashed border-border bg-card/50 px-6 py-14 text-center">
            <SearchX className="size-7 text-muted-foreground" aria-hidden />
            <h3 className="mt-4 font-display text-xl">No matching investigations</h3>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              Nothing matches
              {debouncedQ && (
                <>
                  {" "}
                  &ldquo;<span className="text-foreground">{debouncedQ}</span>&rdquo;
                </>
              )}
              {verdict !== "all" && (
                <>
                  {" "}
                  with an overall verdict of <span className="text-foreground">{verdictStyle(verdict).label}</span>
                </>
              )}
              . Try a different search or clear the filters.
            </p>
            <Button variant="outline" className="mt-6 h-11 px-4 md:h-9" onClick={clearFilters}>
              Clear filters
            </Button>
          </div>
        ) : (
          <EmptyState
            icon={<FolderSearch className="size-8" />}
            title="No investigations yet"
            description="Every investigation you run is saved here with its verdicts and full evidence trail."
          />
        )
      ) : (
        <div className={loading ? "opacity-70 transition-opacity" : "transition-opacity"} aria-busy={loading}>
          <div className="md:hidden">
            <HistoryCards items={items} onDelete={setPendingDelete} />
          </div>
          <div className="hidden md:block">
            <HistoryTable items={items} onDelete={setPendingDelete} />
          </div>
          {canLoadMore && (
            <div className="mt-5 flex justify-center">
              <Button
                variant="outline"
                className="h-11 px-5 md:h-9"
                disabled={loading}
                onClick={() => setLimit((l) => Math.min(MAX_LIMIT, l + PAGE_SIZE))}
              >
                {loading && <Loader2 className="motion-safe:animate-spin" aria-hidden />}
                Load more ({total - items.length} remaining)
              </Button>
            </div>
          )}
        </div>
      )}

      <Dialog open={pendingDelete !== null} onOpenChange={(o) => !o && !deleting && setPendingDelete(null)}>
        <DialogContent className="border border-border bg-card sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete this investigation?</DialogTitle>
            <DialogDescription className="break-words">
              &ldquo;{pendingDelete?.title.slice(0, 100)}&rdquo; and all of its evidence will be permanently removed.
              This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="bg-transparent">
            <DialogClose render={<Button variant="outline" className="h-11 md:h-8" disabled={deleting} />}>
              Cancel
            </DialogClose>
            <Button
              variant="destructive"
              className="h-11 md:h-8"
              onClick={() => void confirmDelete()}
              disabled={deleting}
            >
              {deleting ? <Loader2 className="motion-safe:animate-spin" /> : <Trash2 />} Delete permanently
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
