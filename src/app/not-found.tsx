import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-28 text-center">
      <p className="eyebrow">404 · Unverified</p>
      <h1 className="mt-4 font-display text-4xl tracking-tight">We couldn&apos;t find evidence of this page.</h1>
      <p className="mt-3 text-sm text-muted-foreground">The link may be wrong, or the investigation may have been deleted.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="inline-flex h-9 items-center rounded-md border border-border px-4 text-sm hover:bg-secondary">
          Home
        </Link>
        <Link
          href="/investigate"
          className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-cyan-300"
        >
          Start an investigation
        </Link>
      </div>
    </div>
  );
}
