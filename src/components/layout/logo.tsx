import Link from "next/link";

export function LogoMark({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect x="0.5" y="0.5" width="31" height="31" rx="7" fill="#0F1620" stroke="#1C2530" />
      <circle cx="14" cy="14" r="6.5" fill="none" stroke="#22D3EE" strokeWidth="2" />
      <path d="M18.8 18.8 L24 24" stroke="#22D3EE" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M11 14.2 l2.1 2.1 L17.2 12" fill="none" stroke="#2DD4BF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label="SachCheck AI home">
      <LogoMark />
      <span className="flex items-baseline gap-1.5">
        <span className="font-display text-[1.15rem] font-medium tracking-tight text-foreground">
          SachCheck
        </span>
        <span className="font-mono text-[0.65rem] tracking-widest text-cyan-300/80">AI</span>
      </span>
    </Link>
  );
}
