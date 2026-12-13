import { CheckCircle2, CircleDashed, Loader2, MinusCircle, XCircle } from "lucide-react";
import Link from "next/link";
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
  compact = false,
}: {
  status: InvestigationStatus;
  events: ProgressEvent[];
  /** completed-report variant: no live copy, no internal scroll */
  compact?: boolean;
}) {
  const currentIdx = STAGES.findIndex((s) => s.key === status);
  const running = status !== "completed" && status !== "failed";
  const latest = events[events.length - 1];
  const stepNo = Math.max(1, Math.min(STAGES.length, currentIdx + 1));
  const elapsed =
    events.length > 1 ? Math.round((Date.parse(latest.at) - Date.parse(events[0].at)) / 1000) : null;
  return (
    <div className={cn("rounded-xl border border-border bg-card", compact && "rounded-lg border-0 bg-transparent")}>
      {/* one concise announcement per update for screen readers */}
      <p role="status" className="sr-only">
        {statusLabel(status)}
        {latest ? `. ${latest.message}` : ""}
      </p>
      <div className={cn("border-b border-border px-4 py-4 sm:px-5", compact && "px-0 pt-0")}>
        {!compact && (
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              {status === "failed" ? (
                <XCircle className="mt-0.5 size-5 shrink-0 text-rose-300" />
              ) : status === "completed" ? (
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-300" />
              ) : (
                <Loader2 className="mt-0.5 size-5 shrink-0 animate-spin text-cyan-300" />
              )}
              <div>
                <p className="text-base font-medium sm:text-sm">{statusLabel(status)}</p>
                {running && (
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    Running on the server — this page updates by itself. You can leave; the result will be saved in{" "}
                    <Link href="/history" className="text-cyan-300 underline-offset-4 hover:underline">
                      History
                    </Link>
                    .
                  </p>
                )}
              </div>
            </div>
            <span className="shrink-0 font-mono text-[0.68rem] text-muted-foreground">
              {events.length} events{elapsed != null ? ` · ${elapsed}s` : ""}
            </span>
          </div>
        )}
        {running && (
          <p className="mt-4 font-mono text-[0.7rem] uppercase tracking-wider text-cyan-200 sm:hidden">
            Step {stepNo} of {STAGES.length} · {STAGES[stepNo - 1]?.label}
          </p>
        )}
        <ol className={cn("mt-3 grid grid-cols-5 gap-1.5 sm:mt-5", compact && "mt-0 sm:mt-0")} aria-label="Pipeline stages">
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
                    "mt-2 hidden truncate text-xs sm:block",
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
      <ol className={cn("px-4 py-4 sm:px-5", !compact && "max-h-[28rem] overflow-y-auto", compact && "px-0 pb-0")}>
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
            <div className="min-w-0 flex-1 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-300">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <p className="font-mono text-[0.7rem] uppercase tracking-wider text-cyan-200/90">{humanize(e.stage)}</p>
                <time className="font-mono text-[0.65rem] text-muted-foreground">
                  {new Date(e.at).toLocaleTimeString()}
                </time>
              </div>
              <p className="mt-0.5 text-sm break-words text-foreground/90">{e.message}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
