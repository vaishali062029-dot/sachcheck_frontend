import { Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { CONFIDENCE_STYLES } from "@/lib/verdict";
import type { Confidence } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ConfidenceMeter({ confidence }: { confidence: Confidence }) {
  const c = CONFIDENCE_STYLES[confidence] ?? CONFIDENCE_STYLES.low;
  const level = confidence === "high" ? 3 : confidence === "medium" ? 2 : 1;
  return (
    <div className="flex items-center gap-2.5">
      <Tooltip>
        <TooltipTrigger
          render={
            <span
              tabIndex={0}
              className="inline-flex cursor-help items-center gap-1 text-xs text-muted-foreground outline-none hover:text-foreground"
            />
          }
        >
          Assessment confidence <Info className="size-3" />
        </TooltipTrigger>
        <TooltipContent className="max-w-64">
          Confidence in this assessment given available evidence — not the probability the claim is true.
        </TooltipContent>
      </Tooltip>
      <span className="flex items-center gap-0.5" aria-hidden>
        {[1, 2, 3].map((i) => (
          <span
            key={i}
            className={cn("h-2.5 w-1.5 rounded-[1px]", i <= level ? "bg-cyan-300" : "bg-border")}
          />
        ))}
      </span>
      <span className={cn("font-mono text-xs uppercase tracking-wider", c.cls)}>{c.label}</span>
    </div>
  );
}
