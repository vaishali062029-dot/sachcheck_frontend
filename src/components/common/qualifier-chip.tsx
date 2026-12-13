import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { QUALIFIER_LABELS, qualifierLabel } from "@/lib/verdict";

export function QualifierChip({ qualifier }: { qualifier: string }) {
  const desc = (QUALIFIER_LABELS as Record<string, { description: string }>)[qualifier]?.description;
  const chip = (
    <span className="inline-flex items-center rounded border border-dashed border-amber-400/40 px-1.5 py-0.5 font-mono text-[0.65rem] uppercase tracking-wider text-amber-200/90">
      {qualifierLabel(qualifier)}
    </span>
  );
  if (!desc) return chip;
  return (
    <Tooltip>
      <TooltipTrigger render={<span tabIndex={0} className="cursor-help outline-none" />}>{chip}</TooltipTrigger>
      <TooltipContent>{desc}</TooltipContent>
    </Tooltip>
  );
}
