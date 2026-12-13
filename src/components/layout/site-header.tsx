"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import { Logo } from "./logo";
import { NAV_ITEMS, isNavActive } from "./mobile-nav";
import { cn } from "@/lib/utils";

/** App header. Desktop: inline primary nav. Mobile: compact brand bar — navigation lives in the bottom bar. */
export function SiteHeader() {
  const pathname = usePathname();
  const onInvestigate = pathname === "/investigate";

  return (
    <header className="no-print sticky top-0 z-40 border-b border-border bg-background/90 pt-[env(safe-area-inset-top)] backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {NAV_ITEMS.filter((n) => n.href !== "/").map((n) => {
            const active = isNavActive(pathname, n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-md px-3 py-1.5 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none",
                  active ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {n.label}
              </Link>
            );
          })}
          <Link
            href="/investigate"
            className="ml-3 inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-cyan-300 focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
          >
            <Plus className="size-4" /> New investigation
          </Link>
        </nav>
        {!onInvestigate && (
          <Link
            href="/investigate"
            aria-label="New investigation"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3.5 text-sm font-medium text-cyan-200 focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none md:hidden"
          >
            <Plus className="size-4" /> New
          </Link>
        )}
      </div>
    </header>
  );
}
