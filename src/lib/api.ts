import type {
  CreateInvestigationResponse,
  ExtractResponse,
  HealthResponse,
  Investigation,
  InvestigationListResponse,
  OutputLanguage,
  StatsResponse,
  Verdict,
} from "./types";

export const API_BASE = (
  process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000"
).replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;
  /** true when the backend could not be reached at all (network / CORS / down). */
  unreachable: boolean;
  constructor(message: string, status: number, unreachable = false) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.unreachable = unreachable;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, { cache: "no-store", ...init });
  } catch {
    throw new ApiError(
      `Cannot reach the SachCheck backend at ${API_BASE}. Is the API server running?`,
      0,
      true,
    );
  }
  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const body: unknown = await res.json();
      if (body && typeof body === "object" && "detail" in body) {
        const d = (body as { detail: unknown }).detail;
        if (typeof d === "string") detail = d;
        else if (Array.isArray(d))
          detail = d
            .map((x) =>
              x && typeof x === "object" && "msg" in x ? String((x as { msg: unknown }).msg) : String(x),
            )
            .join("; ");
      }
    } catch {
      /* non-JSON error body */
    }
    if (res.status === 429) detail = `Rate limited: ${detail}`;
    throw new ApiError(detail, res.status);
  }
  return (await res.json()) as T;
}

export function getHealth(): Promise<HealthResponse> {
  return request<HealthResponse>("/api/health");
}

export function extractFromUrl(url: string): Promise<ExtractResponse> {
  const fd = new FormData();
  fd.append("mode", "url");
  fd.append("url", url);
  return request<ExtractResponse>("/api/extract", { method: "POST", body: fd });
}

export function extractFromImage(file: File): Promise<ExtractResponse> {
  const fd = new FormData();
  fd.append("mode", "image");
  fd.append("file", file);
  return request<ExtractResponse>("/api/extract", { method: "POST", body: fd });
}

export interface CreateInvestigationInput {
  mode: "text" | "url" | "image";
  text?: string;
  url?: string;
  file?: File | null;
  output_language: OutputLanguage;
}

export function createInvestigation(
  input: CreateInvestigationInput,
): Promise<CreateInvestigationResponse> {
  const fd = new FormData();
  fd.append("mode", input.mode);
  if (input.text) fd.append("text", input.text);
  if (input.url) fd.append("url", input.url);
  if (input.file) fd.append("file", input.file);
  fd.append("output_language", input.output_language);
  return request<CreateInvestigationResponse>("/api/investigations", {
    method: "POST",
    body: fd,
  });
}

export function getInvestigation(id: string): Promise<Investigation> {
  return request<Investigation>(`/api/investigations/${encodeURIComponent(id)}`);
}

export function listInvestigations(params: {
  limit?: number;
  q?: string;
  verdict?: Verdict | "";
} = {}): Promise<InvestigationListResponse> {
  const sp = new URLSearchParams();
  sp.set("limit", String(params.limit ?? 50));
  if (params.q) sp.set("q", params.q);
  if (params.verdict) sp.set("verdict", params.verdict);
  return request<InvestigationListResponse>(`/api/investigations?${sp.toString()}`);
}

export function deleteInvestigation(id: string): Promise<{ ok: true }> {
  return request<{ ok: true }>(`/api/investigations/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export function getStats(): Promise<StatsResponse> {
  return request<StatsResponse>("/api/stats");
}

export function reportUrl(id: string): string {
  return `${API_BASE}/api/investigations/${encodeURIComponent(id)}/report.md`;
}

/** Only allow http(s) links from backend/source data. */
export function safeHref(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === "http:" || u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}
