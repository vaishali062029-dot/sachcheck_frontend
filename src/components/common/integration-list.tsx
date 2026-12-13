import { integrationStyle } from "@/lib/verdict";
import type { Integration } from "@/lib/types";
import { cn } from "@/lib/utils";

export function IntegrationRow({ integration }: { integration: Integration }) {
  const s = integrationStyle(integration.status);
  return (
    <li className="flex items-start justify-between gap-4 py-2.5">
      <div className="min-w-0">
        <p className="text-sm text-foreground">{integration.name}</p>
        {integration.detail && (
          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{integration.detail}</p>
        )}
      </div>
      <span className={cn("inline-flex shrink-0 items-center gap-1.5 font-mono text-[0.68rem] uppercase tracking-wider", s.text)}>
        <span className={cn("size-1.5 rounded-full", s.dot, integration.status === "live" && "shadow-[0_0_8px] shadow-emerald-400/60")} />
        {s.label}
      </span>
    </li>
  );
}

export function IntegrationList({ integrations }: { integrations: Integration[] }) {
  if (!integrations.length)
    return <p className="text-sm text-muted-foreground">No integrations were reported by the backend.</p>;
  return (
    <ul className="divide-y divide-border">
      {integrations.map((i) => (
        <IntegrationRow key={i.name} integration={i} />
      ))}
    </ul>
  );
}
