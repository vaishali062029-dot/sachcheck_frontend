import Link from "next/link";
import {
  ArrowRight,
  FileSearch,
  Globe2,
  ImageIcon,
  Languages,
  ListChecks,
  Network,
  Quote,
  ScanSearch,
  ShieldAlert,
  Scale,
  CircleHelp,
} from "lucide-react";
import { SystemStatus } from "@/components/landing/system-status";
import { VerdictBadge } from "@/components/common/verdict-badge";
import { QUALIFIER_LABELS, VERDICT_STYLES } from "@/lib/verdict";
import { VERDICTS, type Qualifier } from "@/lib/types";

const PIPELINE = [
  { n: "01", title: "Input", body: "Paste a forward, drop an article URL, or upload a screenshot. OCR and article text stay editable before analysis.", icon: FileSearch },
  { n: "02", title: "Claim extraction", body: "The message is split into atomic, check-worthy claims and each is rewritten to stand on its own.", icon: ListChecks },
  { n: "03", title: "Evidence retrieval", body: "Published fact-checks, live news search and reference sources are queried per claim — every hit keeps its URL.", icon: ScanSearch },
  { n: "04", title: "Stance analysis", body: "Each source is judged as supporting, contradicting or merely adding context, with the reason recorded.", icon: Scale },
  { n: "05", title: "Explainable verdict", body: "A verdict per claim with qualifiers, assessment confidence, what is still unknown, and every source cited.", icon: Quote },
];

const DIFFERENTIATORS = [
  { title: "Claim-level, not message-level", body: "A forward can mix a true fact with a false number. We verdict each claim separately.", icon: ListChecks },
  { title: "Every verdict is cited", body: "Sources link to the real page, with publisher, date retrieved and the exact excerpt used.", icon: Quote },
  { title: "Honest uncertainty", body: "UNVERIFIED is a first-class answer. We say what is unknown and what evidence would settle it.", icon: CircleHelp },
  { title: "Hindi · English · Hinglish", body: "Built for how India actually forwards news — including Romanised Hindi — with Hindi explanations on request.", icon: Languages },
  { title: "Screenshot OCR", body: "Most misinformation travels as images. Upload a screenshot and correct the extracted text before checking.", icon: ImageIcon },
  { title: "Manipulation signals", body: "Urgency, missing dates, unsourced statistics and forward-chain patterns are flagged — as warnings, never as proof.", icon: ShieldAlert },
];

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 pb-20 pt-16 sm:px-6 md:pt-24 lg:grid-cols-[1.25fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow mb-6 flex items-center gap-2">
              <span className="inline-block size-1.5 rounded-full bg-cyan-300" /> SachCheck AI · Evidence before belief
            </p>
            <h1 className="font-display text-[2.6rem] leading-[1.05] tracking-tight text-balance sm:text-6xl lg:text-[4.25rem]">
              Don&apos;t just detect fake news.{" "}
              <span className="italic text-cyan-200">Investigate the truth.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              SachCheck breaks a message into individual claims, retrieves real evidence for each one, and shows
              you exactly why it reached a verdict — including when the honest answer is &ldquo;not enough
              evidence yet&rdquo;.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/investigate"
                className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-cyan-300"
              >
                Start an investigation <ArrowRight className="size-4" />
              </Link>
              <Link
                href="#how"
                className="inline-flex h-11 items-center rounded-md border border-border px-5 text-sm text-foreground transition-colors hover:bg-secondary"
              >
                How it works
              </Link>
            </div>
            <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-border pt-6">
              {[
                ["Input modes", "Text · URL · Image"],
                ["Languages", "EN · हिन्दी · Hinglish"],
                ["Verdicts", "4 + qualifiers"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="eyebrow">{k}</dt>
                  <dd className="mt-1.5 text-sm text-foreground">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <HeroSpecimen />
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 sm:px-6">
        <SectionHeading eyebrow="How it works" title="A five-stage investigation, not a single guess" />
        <ol className="mt-10 grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-5">
          {PIPELINE.map((s, i) => (
            <li key={s.n} className="relative bg-card p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-cyan-300">{s.n}</span>
                <s.icon className="size-4 text-muted-foreground" />
              </div>
              <h3 className="mt-6 text-base font-medium">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
              {i < PIPELINE.length - 1 && (
                <ArrowRight className="absolute -right-2 top-5 z-10 hidden size-4 rounded-full bg-background text-cyan-300/70 md:block" />
              )}
            </li>
          ))}
        </ol>
      </section>

      {/* Differentiators */}
      <section className="border-y border-border bg-card/40">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <SectionHeading eyebrow="Why SachCheck" title="Built for scrutiny, not for a confident-sounding label" />
          <div className="mt-10 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {DIFFERENTIATORS.map((d) => (
              <div key={d.title} className="border-t border-border pt-5">
                <d.icon className="size-5 text-cyan-300" />
                <h3 className="mt-4 text-base font-medium">{d.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Verdict taxonomy */}
      <section id="verdicts" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 sm:px-6">
        <SectionHeading eyebrow="Verdict taxonomy" title="Four verdicts. Precise qualifiers. No false certainty." />
        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {VERDICTS.map((v) => (
            <div key={v} className="rounded-lg border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <VerdictBadge verdict={v} />
                <span className="text-sm text-muted-foreground">{VERDICT_STYLES[v].hindi}</span>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{VERDICT_STYLES[v].description}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 rounded-lg border border-border p-5">
          <p className="eyebrow">Qualifiers refine a verdict</p>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {(Object.keys(QUALIFIER_LABELS) as Qualifier[]).map((q) => (
              <div key={q}>
                <dt className="font-mono text-xs uppercase tracking-wider text-amber-200/90">{QUALIFIER_LABELS[q].label}</dt>
                <dd className="mt-1 text-sm text-muted-foreground">{QUALIFIER_LABELS[q].description}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 border-t border-border pt-4 text-sm text-muted-foreground">
            <span className="text-foreground">Assessment confidence</span> (low / medium / high) describes how well the
            available evidence supports <em>our assessment</em> — it is not the probability that the claim is true.
          </p>
        </div>
      </section>

      {/* System status */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <SectionHeading eyebrow="Live system status" title="We show you what is actually connected" />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
              When an evidence source is unavailable — no API key, a rate limit, an outage — SachCheck says so,
              here and inside every report. A verdict built on fewer sources should be read with that in mind.
            </p>
            <div className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
              <Network className="size-4 text-cyan-300" />
              <Globe2 className="size-4 text-cyan-300" />
              Status is fetched live from the API, never cached or simulated.
            </div>
          </div>
          <SystemStatus />
        </div>
      </section>
    </div>
  );
}

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="max-w-2xl">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-3 font-display text-3xl tracking-tight text-balance sm:text-4xl">
        {title}
      </h2>
    </div>
  );
}

/** Static illustration of the report anatomy — labelled as an illustration, not a result. */
function HeroSpecimen() {
  return (
    <figure className="relative">
      <div className="rounded-lg border border-border bg-card shadow-2xl shadow-black/40">
        <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
          <span className="font-mono text-[0.68rem] text-muted-foreground">anatomy of a report</span>
          <span className="font-mono text-[0.62rem] uppercase tracking-widest text-muted-foreground/70">illustration</span>
        </div>
        <div className="space-y-4 p-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[0.68rem] text-cyan-300">CLAIM 01</span>
              <span className="h-px flex-1 bg-border" />
            </div>
            <div className="h-2.5 w-11/12 rounded bg-secondary" />
            <div className="h-2.5 w-3/4 rounded bg-secondary" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded border border-border px-2 py-1 font-mono text-[0.62rem] uppercase tracking-widest text-muted-foreground">verdict</span>
            <span className="rounded border border-dashed border-amber-400/40 px-1.5 py-0.5 font-mono text-[0.6rem] uppercase tracking-wider text-amber-200/80">qualifier</span>
            <span className="ml-auto font-mono text-[0.62rem] text-muted-foreground">assessment confidence ▮▮▯</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              ["Supporting", "border-emerald-500/30", "bg-emerald-400"],
              ["Contradicting", "border-rose-500/30", "bg-rose-400"],
            ].map(([label, border, dot]) => (
              <div key={label} className={`rounded-md border ${border} p-3`}>
                <p className="flex items-center gap-1.5 font-mono text-[0.62rem] uppercase tracking-widest text-muted-foreground">
                  <span className={`size-1.5 rounded-full ${dot}`} /> {label}
                </p>
                <div className="mt-3 space-y-1.5">
                  <div className="h-2 w-full rounded bg-secondary" />
                  <div className="h-2 w-2/3 rounded bg-secondary" />
                  <p className="pt-1 font-mono text-[0.6rem] text-muted-foreground/70">source · domain · date</p>
                </div>
              </div>
            ))}
          </div>
          <div className="rounded-md border border-border bg-background/60 p-3">
            <p className="font-mono text-[0.62rem] uppercase tracking-widest text-muted-foreground">What is still unknown</p>
            <div className="mt-2 h-2 w-4/5 rounded bg-secondary" />
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-center font-mono text-[0.68rem] text-muted-foreground">
        Every report: claims → evidence → stance → verdict, with sources you can open.
      </figcaption>
    </figure>
  );
}
