import { CheckCircle2, CircleDashed, Loader2, MinusCircle, XCircle } from "lucide-react";
import type { InvestigationStatus, ProgressEvent } from "@/lib/types";
import { humanize, statusLabel } from "@/lib/verdict";
import { cn } from "@/lib/utils";

const STAGES: { key: InvestigationStatus; label: string }[] = [
  { key: "queued", label: "Queued" },
  { key: "extracting", label: "Claim extraction" },
  { key: "retrieving", label: "Evidence retrieval" },
  { key: "analyzing", label: "Stance & verdict" },
  { key: "completed", label: "Report ready" },
];

function EventIcon({ status }: { status: ProgressEvent["status"] }) {
  switch (status) {
    case "done":
      return <CheckCircle2 className="size-4 text-emerald-300" />;
    case "error":
      return <XCircle className="size-4 text-rose-300" />;
    case "skipped":
      return <MinusCircle className="size-4 text-amber-300" />;
    default:
      return <Loader2 className="size-4 animate-spin text-cyan-300" />;
  }
}

export function ProgressTimeline({
  status,
  events,
}: {
  status: InvestigationStatus;
  events: ProgressEvent[];
}) {
  const currentIdx = STAGES.findIndex((s) => s.key === status);
  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="border-b border-border px-5 py-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {status === "failed" ? (
              <XCircle className="size-5 text-rose-300" />
            ) : (
              <Loader2 className="size-5 animate-spin text-cyan-300" />
            )}
            <div>
              <p className="text-sm font-medium">{statusLabel(status)}</p>
              <p className="text-xs text-muted-foreground">Live analysis — this page updates automatically.</p>
            </div>
          </div>
          <span className="font-mono text-[0.68rem] text-muted-foreground">{events.length} events</span>
        </div>
        <ol className="mt-5 grid grid-cols-5 gap-1.5" aria-label="Pipeline stages">
          {STAGES.map((s, i) => {
            const done = currentIdx > i || status === "completed";
            const active = currentIdx === i && status !== "completed";
            return (
              <li key={s.key} className="min-w-0">
                <div
                  className={cn(
                    "h-1 rounded-full transition-colors duration-500",
                    done ? "bg-cyan-300" : active ? "animate-pulse bg-cyan-300/60" : "bg-border",
                  )}
                />
                <p
                  className={cn(
                    "mt-2 truncate text-[0.68rem] sm:text-xs",
                    done || active ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {s.label}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
      <ol className="max-h-[28rem] overflow-y-auto px-5 py-4" aria-live="polite">
        {events.length === 0 && (
          <li className="flex items-center gap-3 py-2 text-sm text-muted-foreground">
            <CircleDashed className="size-4 animate-spin" /> Waiting for the first pipeline event…
          </li>
        )}
        {events.map((e, i) => (
          <li key={`${e.at}-${i}`} className="relative flex gap-3 pb-4 last:pb-0">
            {i < events.length - 1 && (
              <span className="absolute left-[7.5px] top-5 h-[calc(100%-12px)] w-px bg-border" aria-hidden />
            )}
            <span className="relative mt-0.5 bg-card">
              <EventIcon status={e.status} />
            </span>
            <div className="min-w-0 flex-1 animate-in fade-in slide-in-from-bottom-1 duration-300">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <p className="font-mono text-[0.7rem] uppercase tracking-wider text-cyan-200/90">{humanize(e.stage)}</p>
                <time className="font-mono text-[0.65rem] text-muted-foreground">
                  {new Date(e.at).toLocaleTimeString()}
                </time>
              </div>
              <p className="mt-0.5 text-sm text-foreground/90">{e.message}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
