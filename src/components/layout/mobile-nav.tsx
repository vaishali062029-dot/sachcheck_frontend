"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { History, Home, LayoutDashboard, ScanSearch } from "lucide-react";
import { cn } from "@/lib/utils";

export const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/investigate", label: "Investigate", icon: ScanSearch },
  { href: "/history", label: "History", icon: History },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
] as const;

export function isNavActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return (
    pathname === href ||
    pathname.startsWith(href + "/") ||
    (href === "/history" && pathname.startsWith("/investigations/"))
  );
}

/** True while a text field has focus — the on-screen keyboard is likely open, so the bar steps aside. */
function useTypingFocus(): boolean {
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const isField = (el: EventTarget | null) =>
      el instanceof HTMLTextAreaElement ||
      (el instanceof HTMLInputElement && !["checkbox", "radio", "button", "submit", "file"].includes(el.type));
    const onIn = (e: FocusEvent) => setTyping(isField(e.target));
    const onOut = () => setTyping(false);
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => {
      document.removeEventListener("focusin", onIn);
      document.removeEventListener("focusout", onOut);
    };
  }, []);
  return typing;
}

/** Fixed app-style bottom navigation for phones and small tablets (< md). */
export function MobileBottomNavigation() {
  const pathname = usePathname();
  const typing = useTypingFocus();

  return (
    <nav
      aria-label="Primary"
      className={cn(
        "no-print fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85 md:hidden",
        "pb-[env(safe-area-inset-bottom)] motion-safe:transition-transform motion-safe:duration-200",
        typing && "pointer-events-none translate-y-full",
      )}
    >
      <ul className="mx-auto grid h-16 max-w-md grid-cols-4">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = isNavActive(pathname, href);
          return (
            <li key={href} className="flex">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex flex-1 flex-col items-center justify-center gap-1 text-[0.68rem] font-medium outline-none",
                  "focus-visible:bg-secondary/70 focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-inset",
                  active ? "text-cyan-300" : "text-muted-foreground active:text-foreground",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-0 h-0.5 w-8 rounded-full bg-cyan-300 motion-safe:transition-opacity",
                    active ? "opacity-100" : "opacity-0",
                  )}
                />
                <span
                  className={cn(
                    "flex h-7 w-12 items-center justify-center rounded-full motion-safe:transition-colors",
                    active && "bg-cyan-400/10",
                  )}
                >
                  <Icon className="size-[1.15rem]" strokeWidth={active ? 2.2 : 1.8} />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
