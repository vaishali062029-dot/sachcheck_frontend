import Link from "next/link";
import { LogoMark } from "./logo";

export function SiteFooter() {
  return (
    <footer className="no-print mt-12 border-t border-border md:mt-24">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:py-10 md:items-start md:justify-between">
        <div className="max-w-md space-y-3">
          <div className="flex items-center gap-2">
            <LogoMark className="size-6" />
            <span className="font-display text-base">SachCheck AI</span>
            <span className="font-mono text-[0.65rem] tracking-widest text-muted-foreground">
              EVIDENCE BEFORE BELIEF
            </span>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            SachCheck is an investigation aid, not an oracle. Verdicts reflect the evidence that could be
            retrieved at the time of analysis. Always read the cited sources before sharing.
          </p>
        </div>
        <nav className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm" aria-label="Footer">
          <Link className="text-muted-foreground hover:text-foreground" href="/investigate">Investigate</Link>
          <Link className="text-muted-foreground hover:text-foreground" href="/history">History</Link>
          <Link className="text-muted-foreground hover:text-foreground" href="/dashboard">Dashboard</Link>
          <Link className="text-muted-foreground hover:text-foreground" href="/#verdicts">Verdict taxonomy</Link>
        </nav>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-7xl px-4 py-4 font-mono text-[0.7rem] text-muted-foreground sm:px-6">
          Technofest · PS02 Fake News Detection
        </p>
      </div>
    </footer>
  );
}
