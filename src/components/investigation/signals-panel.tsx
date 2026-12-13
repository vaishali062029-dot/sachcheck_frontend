import { ShieldAlert } from "lucide-react";
import type { Signal } from "@/lib/types";
import { cn } from "@/lib/utils";

const SEVERITY: Record<Signal["severity"], string> = {
  high: "border-rose-500/40 bg-rose-500/10 text-rose-200",
  medium: "border-amber-500/40 bg-amber-500/10 text-amber-200",
  low: "border-slate-500/40 bg-slate-500/10 text-slate-300",
};

export function SignalsPanel({ signals }: { signals: Signal[] }) {
  return (
    <section className="rounded-lg border border-border bg-card">
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3.5">
        <h2 className="flex items-center gap-2 text-sm font-medium">
          <ShieldAlert className="size-4 text-amber-300" /> Manipulation signals
        </h2>
        <span className="font-mono text-[0.68rem] text-muted-foreground">{signals.length} detected</span>
      </div>
      <p className="border-b border-border bg-amber-400/5 px-5 py-2.5 text-xs text-amber-100/90">
        Warning signals are not proof that information is false.
      </p>
      {signals.length === 0 ? (
        <p className="px-5 py-5 text-sm text-muted-foreground">No manipulation signals were detected in this input.</p>
      ) : (
        <ul className="divide-y divide-border">
          {signals.map((s, i) => (
            <li key={`${s.type}-${i}`} className="print-break px-5 py-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn("rounded border px-1.5 py-0.5 font-mono text-[0.6rem] uppercase tracking-wider", SEVERITY[s.severity] ?? SEVERITY.low)}>
                  {s.severity}
                </span>
                <span className="text-sm font-medium">{s.label}</span>
                <span className="ml-auto font-mono text-[0.6rem] uppercase tracking-wider text-muted-foreground">
                  {s.detector === "ai" ? "AI detector" : "Rule-based"}
                </span>
              </div>
              {s.excerpt && (
                <blockquote className="mt-2 border-l-2 border-amber-400/30 pl-3 text-sm italic text-foreground/80">
                  &ldquo;{s.excerpt}&rdquo;
                </blockquote>
              )}
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{s.explanation}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
