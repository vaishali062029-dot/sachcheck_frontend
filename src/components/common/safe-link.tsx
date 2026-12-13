import { ExternalLink } from "lucide-react";
import { safeHref } from "@/lib/api";
import { cn } from "@/lib/utils";

/** Renders an external link only if the URL is http(s); otherwise plain text. */
export function SafeLink({
  href,
  children,
  className,
  icon = true,
}: {
  href: string | null | undefined;
  children: React.ReactNode;
  className?: string;
  icon?: boolean;
}) {
  const safe = safeHref(href);
  if (!safe) return <span className={className}>{children}</span>;
  return (
    <a
      href={safe}
      target="_blank"
      rel="noopener noreferrer"
      className={cn("inline-flex items-baseline gap-1 hover:underline underline-offset-4", className)}
    >
      <span>{children}</span>
      {icon && <ExternalLink className="size-3 shrink-0 translate-y-0.5 opacity-60" aria-hidden />}
    </a>
  );
}
