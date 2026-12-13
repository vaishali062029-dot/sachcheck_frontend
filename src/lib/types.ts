// Types mirroring docs/architecture/API_CONTRACT.md (frozen v1).

export type Verdict = "TRUE" | "FALSE" | "MISLEADING" | "UNVERIFIED";
export type Qualifier = "PARTIALLY_TRUE" | "OUTDATED" | "MISSING_CONTEXT" | "DISPUTED";
export type Confidence = "low" | "medium" | "high";
export type Stance = "supports" | "contradicts" | "context" | "unrelated";
export type SourceCategory =
  | "government"
  | "fact_checker"
  | "wire"
  | "news"
  | "reference"
  | "user_generated"
  | "other";
export type EvidenceKind = "fact_check" | "live_search" | "reference";
export type InvestigationStatus =
  | "queued"
  | "extracting"
  | "retrieving"
  | "analyzing"
  | "completed"
  | "failed";
export type IntegrationStatus = "live" | "unavailable" | "error" | "skipped";
export type InputType = "text" | "url" | "image";
export type OutputLanguage = "en" | "hi";

export const VERDICTS: Verdict[] = ["TRUE", "FALSE", "MISLEADING", "UNVERIFIED"];

export interface Evidence {
  id: string;
  kind: EvidenceKind;
  provider: string;
  title: string;
  url: string;
  domain: string;
  publisher: string | null;
  published_at: string | null;
  retrieved_at: string;
  excerpt: string;
  /** Publisher's ORIGINAL textual rating (fact_check only), shown verbatim — not a SachCheck verdict. */
  fact_check_rating: string | null;
  /** fact_check only: the claim text the publisher reviewed (may differ from the investigated claim). */
  claim_reviewed?: string | null;
  claimant?: string | null;
  claim_date?: string | null;
  review_language?: string | null;
  stance: Stance;
  stance_reason: string | null;
  relevance: number;
  source_category: SourceCategory;
  is_primary: boolean;
  independence_group: string;
}

export interface Claim {
  id: string;
  index: number;
  original_text: string;
  normalized: string;
  language: "en" | "hi" | "hinglish" | "other";
  entities: string[];
  dates: string[];
  locations: string[];
  checkworthy: boolean;
  verdict: Verdict;
  qualifiers: Qualifier[];
  confidence: Confidence;
  explanation: string;
  what_is_unknown: string;
  evidence_needed: string;
  contradiction_notes: string | null;
  evidence: Evidence[];
  supporting_ids: string[];
  contradicting_ids: string[];
}

export type SignalType =
  | "sensational_language"
  | "artificial_urgency"
  | "missing_date"
  | "unsupported_statistic"
  | "emotional_manipulation"
  | "missing_attribution"
  | "forward_chain"
  | "recycled_content"
  | "misleading_headline"
  | "other";

export interface Signal {
  type: SignalType;
  label: string;
  severity: "low" | "medium" | "high";
  excerpt: string;
  explanation: string;
  detector: "rules" | "ai";
}

export interface Integration {
  name: string;
  status: IntegrationStatus;
  detail: string;
}

export interface ProgressEvent {
  stage: string;
  status: "running" | "done" | "error" | "skipped";
  message: string;
  at: string;
}

export interface VerdictCounts {
  TRUE: number;
  FALSE: number;
  MISLEADING: number;
  UNVERIFIED: number;
}

export interface Investigation {
  id: string;
  created_at: string;
  updated_at: string;
  status: InvestigationStatus;
  input_type: InputType;
  original_input: string;
  analyzed_text: string;
  source_url: string | null;
  source_title: string | null;
  detected_language: string;
  output_language: OutputLanguage;
  overall_verdict: Verdict | null;
  overall_summary: string | null;
  counts: VerdictCounts;
  claims: Claim[];
  signals: Signal[];
  integrations: Integration[];
  progress: ProgressEvent[];
  error: string | null;
  disclaimer: string;
}

export interface InvestigationSummary {
  id: string;
  created_at: string;
  status: InvestigationStatus;
  input_type: string;
  title: string;
  overall_verdict: Verdict | null;
  claim_count: number;
  counts: VerdictCounts;
  detected_language: string;
}

export interface HealthResponse {
  status: "ok";
  ai_engine: Integration;
  integrations: Integration[];
  version: string;
}

export interface ExtractResponse {
  text: string;
  title: string | null;
  source_url: string | null;
  language: string;
  method: string;
  warnings: string[];
}

export interface CreateInvestigationResponse {
  id: string;
}

export interface InvestigationListResponse {
  items: InvestigationSummary[];
  total: number;
}

export interface StatsResponse {
  total_investigations: number;
  total_claims: number;
  verdicts: VerdictCounts;
  by_input_type: Record<string, number>;
  by_language: Record<string, number>;
  evidence_by_kind: Record<string, number>;
  evidence_by_category: Record<string, number>;
  top_domains: { domain: string; count: number }[];
  daily: { date: string; count: number }[];
  recent: InvestigationSummary[];
}
