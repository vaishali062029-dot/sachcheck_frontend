import { cn } from "@/lib/utils";
import { verdictStyle } from "@/lib/verdict";
import type { Verdict } from "@/lib/types";

export function VerdictBadge({
  verdict,
  size = "md",
  hindi = false,
  className,
}: {
  verdict: Verdict | null | undefined;
  size?: "sm" | "md" | "lg";
  hindi?: boolean;
  className?: string;
}) {
  const s = verdictStyle(verdict);
  const label = verdict ? s.label : "Pending";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border font-mono font-medium uppercase tracking-[0.12em]",
        verdict ? s.badge : "border-border bg-secondary text-muted-foreground",
        size === "sm" && "px-1.5 py-0.5 text-[0.62rem]",
        size === "md" && "px-2 py-1 text-[0.7rem]",
        size === "lg" && "px-3 py-1.5 text-sm",
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", verdict ? s.dot : "bg-muted-foreground")} aria-hidden />
      {label}
      {hindi && verdict && <span className="font-sans normal-case tracking-normal opacity-80">· {s.hindi}</span>}
    </span>
  );
}
