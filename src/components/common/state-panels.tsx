import Link from "next/link";
import { AlertTriangle, PlugZap, RefreshCw } from "lucide-react";
import { API_BASE, ApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";

export function ErrorPanel({
  error,
  onRetry,
  title,
}: {
  error: unknown;
  onRetry?: () => void;
  title?: string;
}) {
  const unreachable = error instanceof ApiError && error.unreachable;
  const message = error instanceof Error ? error.message : String(error);
  return (
    <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
      <div className="flex items-start gap-4">
        <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-secondary">
          {unreachable ? (
            <PlugZap className="size-4 text-amber-300" />
          ) : (
            <AlertTriangle className="size-4 text-rose-300" />
          )}
        </span>
        <div className="min-w-0 space-y-2">
          <h3 className="text-base font-medium">
            {title ?? (unreachable ? "Backend unreachable" : "Something went wrong")}
          </h3>
          <p className="text-sm leading-relaxed text-muted-foreground">{message}</p>
          {unreachable && (
            <p className="text-sm text-muted-foreground">
              Expected API at <code className="font-mono text-xs text-cyan-200">{API_BASE}</code>. Nothing is
              shown here until the real service responds — SachCheck never displays placeholder data.
            </p>
          )}
          {onRetry && (
            <Button variant="outline" size="sm" className="mt-2" onClick={onRetry}>
              <RefreshCw /> Retry
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  ctaHref = "/investigate",
  ctaLabel = "Start an investigation",
  icon,
}: {
  title: string;
  description?: string;
  ctaHref?: string;
  ctaLabel?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card/50 px-6 py-16 text-center">
      {icon && <div className="mb-4 text-muted-foreground">{icon}</div>}
      <h3 className="font-display text-xl">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm text-muted-foreground">{description}</p>}
      <Link
        href={ctaHref}
        className="mt-6 inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-cyan-300"
      >
        {ctaLabel}
      </Link>
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-border pb-5 sm:pb-6 md:flex-row md:items-end md:justify-between">
      <div className="space-y-2">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="text-balance font-display text-[1.75rem] leading-tight tracking-tight sm:text-4xl">{title}</h1>
        {description && <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
