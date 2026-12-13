"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  FileText,
  ImageIcon,
  Link2,
  Loader2,
  ScanText,
  Sparkles,
  Upload,
  X,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createInvestigation, extractFromImage, extractFromUrl, safeHref } from "@/lib/api";
import type { ExtractResponse, OutputLanguage } from "@/lib/types";
import { SAMPLE_INPUTS } from "./samples";
import { cn } from "@/lib/utils";
import { languageLabel } from "@/lib/verdict";

const MAX_CHARS = 6000;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];
type Mode = "text" | "url" | "image";

const LANG_ITEMS = [
  { value: "en", label: "English" },
  { value: "hi", label: "हिन्दी (Hindi)" },
];

function errMsg(e: unknown) {
  return e instanceof Error ? e.message : String(e);
}

export function InvestigateWorkspace() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("text");
  const [lang, setLang] = useState<OutputLanguage>("en");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // text
  const [text, setText] = useState("");

  // url
  const [url, setUrl] = useState("");
  const [urlExtract, setUrlExtract] = useState<ExtractResponse | null>(null);
  const [urlText, setUrlText] = useState("");
  const [urlLoading, setUrlLoading] = useState(false);
  const [urlError, setUrlError] = useState<string | null>(null);

  // image
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [imgExtract, setImgExtract] = useState<ExtractResponse | null>(null);
  const [imgText, setImgText] = useState("");
  const [imgLoading, setImgLoading] = useState(false);
  const [imgError, setImgError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const urlValid = (() => {
    const h = safeHref(url.trim());
    return !!h;
  })();

  function pickFile(f: File | null | undefined) {
    setImgError(null);
    if (!f) return;
    if (!ACCEPTED_TYPES.includes(f.type)) {
      setImgError("Only PNG, JPEG or WebP images are supported.");
      return;
    }
    if (f.size > MAX_FILE_BYTES) {
      setImgError(`Image is ${(f.size / 1024 / 1024).toFixed(1)} MB — the limit is 5 MB.`);
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setImgExtract(null);
    setImgText("");
  }

  function clearFile() {
    setFile(null);
    setPreview(null);
    setImgExtract(null);
    setImgText("");
    setImgError(null);
    if (fileInput.current) fileInput.current.value = "";
  }

  async function fetchArticle() {
    if (!urlValid) {
      setUrlError("Enter a valid http(s) URL.");
      return;
    }
    setUrlLoading(true);
    setUrlError(null);
    try {
      const res = await extractFromUrl(url.trim());
      setUrlExtract(res);
      setUrlText(res.text.slice(0, MAX_CHARS));
      if (res.text.length > MAX_CHARS)
        toast.warning(`Article text was trimmed to ${MAX_CHARS.toLocaleString()} characters.`);
    } catch (e) {
      setUrlError(errMsg(e));
    } finally {
      setUrlLoading(false);
    }
  }

  async function runOcr() {
    if (!file) return;
    setImgLoading(true);
    setImgError(null);
    try {
      const res = await extractFromImage(file);
      setImgExtract(res);
      setImgText(res.text.slice(0, MAX_CHARS));
    } catch (e) {
      setImgError(errMsg(e));
    } finally {
      setImgLoading(false);
    }
  }

  const canSubmit =
    !submitting &&
    ((mode === "text" && text.trim().length > 0 && text.length <= MAX_CHARS) ||
      (mode === "url" && urlValid && urlText.length <= MAX_CHARS) ||
      (mode === "image" && !!file && imgText.length <= MAX_CHARS));

  async function submit() {
    if (!canSubmit) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await createInvestigation(
        mode === "text"
          ? { mode, text: text.trim(), output_language: lang }
          : mode === "url"
            ? { mode, url: url.trim(), text: urlText.trim() || undefined, output_language: lang }
            : { mode, file, text: imgText.trim() || undefined, output_language: lang },
      );
      router.push(`/investigations/${encodeURIComponent(res.id)}`);
    } catch (e) {
      setSubmitError(errMsg(e));
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div className="min-w-0 self-start rounded-lg border border-border bg-card">
        <Tabs value={mode} onValueChange={(v) => setMode(v as Mode)} className="gap-0">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
            <TabsList className="h-9">
              <TabsTrigger value="text" className="px-3">
                <FileText /> Text
              </TabsTrigger>
              <TabsTrigger value="url" className="px-3">
                <Link2 /> URL
              </TabsTrigger>
              <TabsTrigger value="image" className="px-3">
                <ImageIcon /> Screenshot
              </TabsTrigger>
            </TabsList>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Explain in</span>
              <Select
                items={LANG_ITEMS}
                value={lang}
                onValueChange={(v) => {
                  if (v === "en" || v === "hi") setLang(v);
                }}
              >
                <SelectTrigger className="h-8 min-w-36" aria-label="Output language">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LANG_ITEMS.map((l) => (
                    <SelectItem key={l.value} value={l.value}>
                      {l.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <TabsContent value="text" className="p-4 sm:p-5">
            <label htmlFor="claim-text" className="eyebrow">
              Message, forward or claim
            </label>
            <Textarea
              id="claim-text"
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, MAX_CHARS))}
              placeholder="Paste a WhatsApp forward, a social media post or a claim you want investigated…"
              className="mt-2 min-h-64 resize-y bg-background/50 text-[0.95rem] leading-relaxed"
            />
            <CharCounter n={text.length} />
          </TabsContent>

          <TabsContent value="url" className="space-y-4 p-4 sm:p-5">
            <div>
              <label htmlFor="article-url" className="eyebrow">
                Article URL
              </label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <Input
                  id="article-url"
                  type="url"
                  inputMode="url"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    setUrlError(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") void fetchArticle();
                  }}
                  placeholder="https://example.com/news/article"
                  className="h-10 bg-background/50 font-mono text-sm"
                />
                <Button
                  variant="outline"
                  className="h-10 px-4"
                  onClick={() => void fetchArticle()}
                  disabled={!urlValid || urlLoading}
                >
                  {urlLoading ? <Loader2 className="animate-spin" /> : <ScanText />} Fetch article
                </Button>
              </div>
              {urlError && <InlineError message={urlError} />}
            </div>
            {urlExtract ? (
              <div>
                <ExtractMeta res={urlExtract} />
                <label htmlFor="url-text" className="eyebrow mt-4 block">
                  Extracted text — review and correct before verifying
                </label>
                <Textarea
                  id="url-text"
                  value={urlText}
                  onChange={(e) => setUrlText(e.target.value.slice(0, MAX_CHARS))}
                  className="mt-2 min-h-56 resize-y bg-background/50 leading-relaxed"
                />
                <CharCounter n={urlText.length} />
              </div>
            ) : (
              <p className="rounded-md border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
                Fetch the article to preview and edit its text. You can also verify the URL directly — the backend
                will extract it for you.
              </p>
            )}
          </TabsContent>

          <TabsContent value="image" className="space-y-4 p-4 sm:p-5">
            {!file ? (
              <div
                role="button"
                tabIndex={0}
                onClick={() => fileInput.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    fileInput.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  pickFile(e.dataTransfer.files?.[0]);
                }}
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-6 py-14 text-center transition-colors outline-none focus-visible:border-cyan-300",
                  dragOver ? "border-cyan-300 bg-cyan-400/5" : "border-border hover:border-muted-foreground/50",
                )}
              >
                <Upload className="size-6 text-cyan-300" />
                <p className="mt-3 text-sm">Drop a screenshot here, or click to browse</p>
                <p className="mt-1 font-mono text-xs text-muted-foreground">PNG · JPEG · WebP · max 5 MB</p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-[220px_1fr]">
                <div className="relative overflow-hidden rounded-md border border-border bg-background">
                  {preview && (
                    // eslint-disable-next-line @next/next/no-img-element -- local object URL preview
                    <img src={preview} alt="Uploaded screenshot preview" className="max-h-80 w-full object-contain" />
                  )}
                  <button
                    type="button"
                    onClick={clearFile}
                    className="absolute right-2 top-2 inline-flex size-7 items-center justify-center rounded-md border border-border bg-background/90 text-muted-foreground hover:text-foreground"
                    aria-label="Remove image"
                  >
                    <X className="size-4" />
                  </button>
                  <p className="truncate border-t border-border px-2 py-1.5 font-mono text-[0.68rem] text-muted-foreground">
                    {file.name} · {(file.size / 1024).toFixed(0)} KB
                  </p>
                </div>
                <div className="min-w-0">
                  {!imgExtract ? (
                    <div className="flex h-full flex-col items-start justify-center gap-3 rounded-md border border-dashed border-border p-5">
                      <p className="text-sm text-muted-foreground">
                        Extract the text first so you can correct OCR mistakes — or verify the image directly.
                      </p>
                      <Button variant="outline" onClick={() => void runOcr()} disabled={imgLoading}>
                        {imgLoading ? <Loader2 className="animate-spin" /> : <ScanText />} Extract text
                      </Button>
                    </div>
                  ) : (
                    <>
                      <ExtractMeta res={imgExtract} />
                      <label htmlFor="ocr-text" className="eyebrow mt-4 block">
                        OCR text — review and correct before verifying
                      </label>
                      <Textarea
                        id="ocr-text"
                        value={imgText}
                        onChange={(e) => setImgText(e.target.value.slice(0, MAX_CHARS))}
                        className="mt-2 min-h-48 resize-y bg-background/50 leading-relaxed"
                      />
                      <CharCounter n={imgText.length} />
                    </>
                  )}
                </div>
              </div>
            )}
            <input
              ref={fileInput}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => pickFile(e.target.files?.[0])}
            />
            {imgError && <InlineError message={imgError} />}
          </TabsContent>
        </Tabs>

        <div className="flex flex-col gap-3 border-t border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p className="text-xs text-muted-foreground">
            Analysis runs asynchronously; you&apos;ll see each stage live. Typical run: under a minute.
          </p>
          <Button size="lg" className="h-10 px-5" disabled={!canSubmit} onClick={() => void submit()}>
            {submitting ? <Loader2 className="animate-spin" /> : null}
            {submitting ? "Starting investigation…" : "Investigate"}
            {!submitting && <ArrowRight />}
          </Button>
        </div>
        {submitError && (
          <div className="border-t border-border px-4 pb-4 sm:px-5">
            <InlineError message={submitError} />
          </div>
        )}
      </div>

      <aside className="space-y-6">
        <div className="rounded-lg border border-border bg-card p-5">
          <p className="eyebrow flex items-center gap-1.5">
            <Sparkles className="size-3 text-cyan-300" /> Try a sample input
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Real-world style forwards to test with. These are inputs only — the verdict comes from live analysis.
          </p>
          <ul className="mt-4 space-y-2">
            {SAMPLE_INPUTS.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => {
                    setMode("text");
                    setText(s.text);
                  }}
                  className="group w-full rounded-md border border-border bg-background/40 p-3 text-left transition-colors hover:border-cyan-400/40 hover:bg-secondary"
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-sm text-foreground">{s.label}</span>
                    <span className="font-mono text-[0.62rem] uppercase tracking-wider text-muted-foreground">
                      {s.language}
                    </span>
                  </span>
                  <span className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{s.text}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg border border-border p-5 text-xs leading-relaxed text-muted-foreground">
          <p className="eyebrow mb-2">What happens next</p>
          <ol className="list-decimal space-y-1.5 pl-4">
            <li>Check-worthy claims are extracted from your input.</li>
            <li>Evidence is retrieved per claim from fact-checkers, live news and references.</li>
            <li>Each source&apos;s stance is assessed and a cited verdict is produced.</li>
          </ol>
        </div>
      </aside>
    </div>
  );
}

function CharCounter({ n }: { n: number }) {
  return (
    <p
      className={cn(
        "mt-2 text-right font-mono text-[0.68rem]",
        n >= MAX_CHARS ? "text-amber-300" : "text-muted-foreground",
      )}
    >
      {n.toLocaleString()} / {MAX_CHARS.toLocaleString()}
    </p>
  );
}

function InlineError({ message }: { message: string }) {
  return (
    <p className="mt-2 flex items-start gap-2 rounded-md border border-rose-500/30 bg-rose-500/5 px-3 py-2 text-sm text-rose-200">
      <AlertTriangle className="mt-0.5 size-4 shrink-0" />
      <span>{message}</span>
    </p>
  );
}

function ExtractMeta({ res }: { res: ExtractResponse }) {
  return (
    <div className="space-y-2 rounded-md border border-border bg-background/40 p-3">
      {res.title && <p className="text-sm font-medium">{res.title}</p>}
      <p className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[0.68rem] text-muted-foreground">
        <span>method: {res.method}</span>
        <span>language: {languageLabel(res.language)}</span>
        <span>{res.text.length.toLocaleString()} chars</span>
      </p>
      {res.warnings.length > 0 && (
        <ul className="space-y-1">
          {res.warnings.map((w, i) => (
            <li key={i} className="flex items-start gap-1.5 text-xs text-amber-200/90">
              <AlertTriangle className="mt-0.5 size-3 shrink-0" /> {w}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
