"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Link2, Loader2, Printer, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Investigation } from "@/lib/types";
import { VERDICTS } from "@/lib/types";
import { deleteInvestigation, reportUrl } from "@/lib/api";
import { VerdictBadge } from "@/components/common/verdict-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDateTime, inputTypeLabel, languageLabel, verdictStyle } from "@/lib/verdict";
import { cn } from "@/lib/utils";

export function ReportHeader({ inv }: { inv: Investigation }) {
  const router = useRouter();
  const [downloading, setDownloading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const vs = verdictStyle(inv.overall_verdict);
  const total = VERDICTS.reduce((n, v) => n + (inv.counts?.[v] ?? 0), 0);

  async function download() {
    setDownloading(true);
    try {
      const res = await fetch(reportUrl(inv.id), { cache: "no-store" });
      if (!res.ok) throw new Error(`Report request failed (${res.status})`);
      const blob = new Blob([await res.text()], { type: "text/markdown;charset=utf-8" });
      const href = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = href;
      a.download = `sachcheck-report-${inv.id}.md`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(href);
      toast.success("Report downloaded");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not download report — is the backend reachable?");
    } finally {
      setDownloading(false);
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Share link copied");
    } catch {
      toast.error("Clipboard unavailable — copy the URL from the address bar.");
    }
  }

  async function doDelete() {
    setDeleting(true);
    try {
      await deleteInvestigation(inv.id);
      toast.success("Investigation deleted");
      setConfirmOpen(false);
      router.push("/history");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Delete failed");
      setDeleting(false);
    }
  }

  return (
    <header className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="relative p-4 sm:p-7">
        <span className={cn("absolute inset-x-0 top-0 h-px", vs.dot)} aria-hidden />
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:flex-wrap">
          <div className="space-y-1">
            <p className="eyebrow">Overall assessment</p>
            <div className="pt-1">
              <VerdictBadge verdict={inv.overall_verdict} size="lg" hindi={inv.output_language === "hi"} />
            </div>
          </div>
          <div className="no-print grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap">
            <Button variant="outline" size="sm" className="h-10 sm:h-8" onClick={() => void download()} disabled={downloading}>
              {downloading ? <Loader2 className="animate-spin" /> : <Download />} Download report
            </Button>
            <Button variant="outline" size="sm" className="h-10 sm:h-8" onClick={() => window.print()}>
              <Printer /> Print / PDF
            </Button>
            <Button variant="outline" size="sm" className="h-10 sm:h-8" onClick={() => void copyLink()}>
              <Link2 /> Copy link
            </Button>
            <Button variant="destructive" size="sm" className="h-10 sm:h-8" onClick={() => setConfirmOpen(true)}>
              <Trash2 /> Delete
            </Button>
          </div>
        </div>

        {inv.source_title && (
          <p className="mt-5 text-sm text-muted-foreground">{inv.source_title}</p>
        )}
        <h1 className="mt-3 max-w-4xl font-display text-xl leading-snug tracking-tight break-words sm:text-2xl">
          <span className="sr-only">Investigation report: </span>
          {inv.overall_summary || "No overall summary was produced for this investigation."}
        </h1>

        <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-4">
          {VERDICTS.map((v) => {
            const s = verdictStyle(v);
            const n = inv.counts?.[v] ?? 0;
            return (
              <div key={v} className="bg-card px-3 py-2.5 sm:px-4 sm:py-3">
                <p className="flex items-center gap-1.5 font-mono text-[0.62rem] uppercase tracking-widest text-muted-foreground">
                  <span className={cn("size-1.5 rounded-full", s.dot)} /> {s.label}
                </p>
                <p className={cn("mt-1 font-mono text-2xl", n > 0 ? s.text : "text-muted-foreground/60")}>{n}</p>
              </div>
            );
          })}
        </div>
        {total > 0 && (
          <div className="mt-3 flex h-1.5 overflow-hidden rounded-full bg-border" aria-hidden>
            {VERDICTS.map((v) => {
              const n = inv.counts?.[v] ?? 0;
              return n ? (
                <span key={v} className={verdictStyle(v).dot} style={{ width: `${(n / total) * 100}%` }} />
              ) : null;
            })}
          </div>
        )}
      </div>
      <dl className="grid grid-cols-2 gap-px border-t border-border bg-border sm:grid-cols-4">
        {[
          ["Detected language", languageLabel(inv.detected_language)],
          ["Input type", inputTypeLabel(inv.input_type)],
          ["Created", formatDateTime(inv.created_at)],
          ["Investigation ID", inv.id],
        ].map(([k, v]) => (
          <div key={k} className="min-w-0 bg-card px-4 py-3 sm:px-5">
            <dt className="eyebrow">{k}</dt>
            <dd className="mt-1 truncate font-mono text-xs text-foreground/90" title={v}>
              {v}
            </dd>
          </div>
        ))}
      </dl>

      <Dialog open={confirmOpen} onOpenChange={(o) => !deleting && setConfirmOpen(o)}>
        <DialogContent className="border border-border bg-card sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete this investigation?</DialogTitle>
            <DialogDescription>
              The report, its claims and all retrieved evidence will be permanently removed from history. This cannot
              be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="bg-transparent">
            <DialogClose render={<Button variant="outline" disabled={deleting} />}>Cancel</DialogClose>
            <Button variant="destructive" onClick={() => void doDelete()} disabled={deleting}>
              {deleting ? <Loader2 className="animate-spin" /> : <Trash2 />} Delete permanently
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </header>
  );
}
