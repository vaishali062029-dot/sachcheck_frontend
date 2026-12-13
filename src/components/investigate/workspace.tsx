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
import { createInvestigation, extractFromImage, extractFromUrl, safeHref } from "@/lib/api";
import type { ExtractResponse, OutputLanguage } from "@/lib/types";
import { SAMPLE_INPUTS } from "./samples";
import { cn } from "@/lib/utils";
import { languageLabel } from "@/lib/verdict";

const MAX_CHARS = 6000;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];
type Mode = "text" | "url" | "image";

const LANG_ITEMS: { value: OutputLanguage; label: string; hint: string }[] = [
  { value: "en", label: "English", hint: "Explain the verdict in English" },
  { value: "hi", label: "हिन्दी", hint: "Explain the verdict in Hindi" },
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
  const formRef = useRef<HTMLDivElement>(null);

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
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 sm:gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div ref={formRef} className="min-w-0 scroll-mt-20 self-start rounded-xl border border-border bg-card shadow-[0_1px_0_0_rgb(255_255_255/0.03)_inset]">
        <Tabs value={mode} onValueChange={(v) => setMode(v as Mode)} className="gap-0">
          <div className="flex flex-col gap-3 border-b border-border p-3 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-3">
            <TabsList aria-label="Input type" className="grid h-11 w-full grid-cols-3 sm:flex sm:h-9 sm:w-auto">
              <TabsTrigger value="text" className="h-full px-3">
                <FileText /> Text
              </TabsTrigger>
              <TabsTrigger value="url" className="h-full px-3">
                <Link2 /> URL
              </TabsTrigger>
              <TabsTrigger value="image" className="h-full px-3">
                <ImageIcon /> <span className="sm:hidden">Image</span>
                <span className="hidden sm:inline">Screenshot</span>
              </TabsTrigger>
            </TabsList>
            <LanguageSelector value={lang} onChange={setLang} />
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
              className="mt-2 min-h-40 resize-y bg-background/50 text-base leading-relaxed sm:min-h-64 sm:text-[0.95rem]"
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
                  className="h-11 bg-background/50 font-mono text-base sm:h-10 sm:text-sm"
                />
                <Button
                  variant="outline"
                  className="h-11 px-4 sm:h-10"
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
                  className="mt-2 min-h-48 resize-y bg-background/50 text-base leading-relaxed sm:min-h-56 sm:text-sm"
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
                  "flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-6 py-10 text-center sm:py-14 transition-colors outline-none focus-visible:border-cyan-300",
                  dragOver ? "border-cyan-300 bg-cyan-400/5" : "border-border hover:border-muted-foreground/50",
                )}
              >
                <Upload className="size-6 text-cyan-300" />
                <p className="mt-3 text-sm">
                  <span className="sm:hidden">Tap to choose a screenshot</span>
                  <span className="hidden sm:inline">Drop a screenshot here, or click to browse</span>
                </p>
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
                    className="absolute right-2 top-2 inline-flex size-10 items-center sm:size-8 justify-center rounded-md border border-border bg-background/90 text-muted-foreground hover:text-foreground"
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
                      <Button variant="outline" className="h-11 sm:h-9" onClick={() => void runOcr()} disabled={imgLoading}>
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
                        className="mt-2 min-h-48 resize-y bg-background/50 text-base leading-relaxed sm:text-sm"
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

        <div className="flex flex-col-reverse gap-3 border-t border-border p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p className="text-center text-xs leading-relaxed text-muted-foreground sm:text-left">
            Runs in the background — you&apos;ll watch each stage live. Typically 1–2 minutes.
          </p>
          <Button
            size="lg"
            className="h-12 w-full text-base font-semibold sm:h-10 sm:w-auto sm:px-5 sm:text-sm"
            disabled={!canSubmit}
            aria-busy={submitting}
            onClick={() => void submit()}
          >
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

      <aside className="min-w-0 space-y-6">
        <section aria-labelledby="samples-heading" className="lg:rounded-xl lg:border lg:border-border lg:bg-card lg:p-5">
          <p id="samples-heading" className="eyebrow flex items-center gap-1.5">
            <Sparkles className="size-3 text-cyan-300" /> Try a sample input
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Real-world style forwards to test with. These are inputs only — the verdict comes from live analysis.
          </p>
          <ul className="-mx-4 mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:mt-4 lg:flex lg:flex-col lg:gap-2">
            {SAMPLE_INPUTS.map((s) => (
              <li key={s.id} className="w-[78%] max-w-72 shrink-0 snap-start sm:w-auto sm:max-w-none">
                <button
                  type="button"
                  onClick={() => {
                    setMode("text");
                    setText(s.text);
                    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                    formRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
                    toast.success(`Sample loaded: ${s.label}`, { duration: 1800 });
                  }}
                  className="group h-full min-h-24 w-full rounded-lg border border-border bg-card p-3.5 text-left transition-colors hover:border-cyan-400/40 hover:bg-secondary lg:bg-background/40"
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
        </section>
        <div className="hidden rounded-xl border border-border p-5 text-xs leading-relaxed text-muted-foreground sm:block">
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

/** Two-option output-language toggle (radiogroup) — one tap instead of a dropdown, comfortable one-handed. */
function LanguageSelector({ value, onChange }: { value: OutputLanguage; onChange: (v: OutputLanguage) => void }) {
  return (
    <div className="flex items-center justify-between gap-3 sm:justify-end">
      <span id="lang-label" className="text-xs text-muted-foreground">
        Explain verdict in
      </span>
      <div role="radiogroup" aria-labelledby="lang-label" className="inline-flex rounded-lg border border-border bg-background/50 p-0.5">
        {LANG_ITEMS.map((l) => {
          const active = value === l.value;
          return (
            <button
              key={l.value}
              type="button"
              role="radio"
              aria-checked={active}
              title={l.hint}
              onClick={() => onChange(l.value)}
              className={cn(
                "h-10 min-w-16 rounded-md px-3 text-sm transition-colors sm:h-8",
                active ? "bg-secondary font-medium text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {l.label}
            </button>
          );
        })}
      </div>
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
    <p role="alert" className="mt-2 flex items-start gap-2 rounded-md border border-rose-500/30 bg-rose-500/5 px-3 py-2 text-sm text-rose-200">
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
