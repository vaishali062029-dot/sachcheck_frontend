import type {
  Confidence,
  EvidenceKind,
  IntegrationStatus,
  InvestigationStatus,
  Qualifier,
  SourceCategory,
  Stance,
  Verdict,
} from "./types";

export interface VerdictStyle {
  label: string;
  hindi: string;
  /** badge classes */
  badge: string;
  /** text colour */
  text: string;
  /** solid dot / bar colour */
  dot: string;
  /** hex for charts / svg */
  hex: string;
  description: string;
}

export const VERDICT_STYLES: Record<Verdict, VerdictStyle> = {
  TRUE: {
    label: "True",
    hindi: "सत्य",
    badge: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
    text: "text-emerald-300",
    dot: "bg-emerald-400",
    hex: "#34D399",
    description:
      "Independent, credible evidence supports the claim as stated, and no credible source contradicts it.",
  },
  FALSE: {
    label: "False",
    hindi: "असत्य",
    badge: "border-rose-500/40 bg-rose-500/10 text-rose-300",
    text: "text-rose-300",
    dot: "bg-rose-400",
    hex: "#FB7185",
    description:
      "Credible evidence — often a published fact-check or primary source — directly contradicts the claim.",
  },
  MISLEADING: {
    label: "Misleading",
    hindi: "भ्रामक",
    badge: "border-amber-500/40 bg-amber-500/10 text-amber-300",
    text: "text-amber-300",
    dot: "bg-amber-400",
    hex: "#FBBF24",
    description:
      "Contains some accurate elements but is framed, cropped or outdated in a way that creates a false impression.",
  },
  UNVERIFIED: {
    label: "Unverified",
    hindi: "असत्यापित",
    badge: "border-slate-400/40 bg-slate-400/10 text-slate-300",
    text: "text-slate-300",
    dot: "bg-slate-400",
    hex: "#94A3B8",
    description:
      "Not enough independent evidence was found to confirm or refute it. This is an honest 'we don't know yet', not a soft 'false'.",
  },
};

export function verdictStyle(v: Verdict | null | undefined): VerdictStyle {
  return v && v in VERDICT_STYLES ? VERDICT_STYLES[v] : VERDICT_STYLES.UNVERIFIED;
}

export const QUALIFIER_LABELS: Record<Qualifier, { label: string; description: string }> = {
  PARTIALLY_TRUE: {
    label: "Partially true",
    description: "Some parts hold up, others do not.",
  },
  OUTDATED: {
    label: "Outdated",
    description: "Was accurate at some point but is no longer current.",
  },
  MISSING_CONTEXT: {
    label: "Missing context",
    description: "Omits information needed to interpret it correctly.",
  },
  DISPUTED: {
    label: "Disputed",
    description: "Credible sources disagree with each other.",
  },
};

export function qualifierLabel(q: string): string {
  return (QUALIFIER_LABELS as Record<string, { label: string }>)[q]?.label ?? humanize(q);
}

export const CONFIDENCE_STYLES: Record<Confidence, { label: string; value: number; cls: string }> = {
  low: { label: "Low", value: 33, cls: "text-slate-300" },
  medium: { label: "Medium", value: 66, cls: "text-cyan-200" },
  high: { label: "High", value: 100, cls: "text-cyan-300" },
};

export const STANCE_STYLES: Record<Stance, { label: string; hex: string; cls: string }> = {
  supports: { label: "Supports", hex: "#34D399", cls: "text-emerald-300 border-emerald-500/40 bg-emerald-500/10" },
  contradicts: { label: "Contradicts", hex: "#FB7185", cls: "text-rose-300 border-rose-500/40 bg-rose-500/10" },
  context: { label: "Context", hex: "#FBBF24", cls: "text-amber-300 border-amber-500/40 bg-amber-500/10" },
  unrelated: { label: "Unrelated", hex: "#64748B", cls: "text-slate-400 border-slate-500/40 bg-slate-500/10" },
};

export const KIND_STYLES: Record<EvidenceKind, { label: string; cls: string }> = {
  fact_check: {
    label: "Published fact-check",
    cls: "border-violet-400/40 bg-violet-500/10 text-violet-200",
  },
  live_search: {
    label: "Live search",
    cls: "border-cyan-400/40 bg-cyan-500/10 text-cyan-200",
  },
  reference: {
    label: "Reference",
    cls: "border-sky-300/30 bg-sky-400/5 text-sky-200",
  },
};

export function kindStyle(k: string) {
  return (KIND_STYLES as Record<string, { label: string; cls: string }>)[k] ?? {
    label: humanize(k),
    cls: "border-slate-500/40 bg-slate-500/10 text-slate-300",
  };
}

export const CATEGORY_LABELS: Record<SourceCategory, string> = {
  government: "Government",
  fact_checker: "Fact-checker",
  wire: "Wire service",
  news: "News",
  reference: "Reference",
  user_generated: "User-generated",
  other: "Other",
};

export function categoryLabel(c: string): string {
  return (CATEGORY_LABELS as Record<string, string>)[c] ?? humanize(c);
}

export const INTEGRATION_STATUS_STYLES: Record<IntegrationStatus, { label: string; dot: string; text: string }> = {
  live: { label: "Live", dot: "bg-emerald-400", text: "text-emerald-300" },
  unavailable: { label: "Unavailable", dot: "bg-slate-500", text: "text-slate-400" },
  error: { label: "Error", dot: "bg-rose-400", text: "text-rose-300" },
  skipped: { label: "Skipped", dot: "bg-amber-400", text: "text-amber-300" },
};

export function integrationStyle(s: string) {
  return (INTEGRATION_STATUS_STYLES as Record<string, { label: string; dot: string; text: string }>)[s] ??
    INTEGRATION_STATUS_STYLES.unavailable;
}

export const STATUS_LABELS: Record<InvestigationStatus, string> = {
  queued: "Queued",
  extracting: "Extracting claims",
  retrieving: "Retrieving evidence",
  analyzing: "Analysing stance",
  completed: "Completed",
  failed: "Failed",
};

export function statusLabel(s: string): string {
  return (STATUS_LABELS as Record<string, string>)[s] ?? humanize(s);
}

export const LANGUAGE_LABELS: Record<string, string> = {
  en: "English",
  hi: "Hindi",
  hinglish: "Hinglish",
  other: "Other",
};

export function languageLabel(l: string | null | undefined): string {
  if (!l) return "Unknown";
  return LANGUAGE_LABELS[l] ?? humanize(l);
}

export const INPUT_TYPE_LABELS: Record<string, string> = {
  text: "Text",
  url: "Article URL",
  image: "Screenshot",
};

export function inputTypeLabel(t: string): string {
  return INPUT_TYPE_LABELS[t] ?? humanize(t);
}

export function humanize(s: string): string {
  return s
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^\w/, (c) => c.toUpperCase());
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}
