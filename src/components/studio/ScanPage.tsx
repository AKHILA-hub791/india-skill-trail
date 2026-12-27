import { useState } from "react";
import { Loader2, ScanLine } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { blobToBase64 } from "@/lib/audio";
import { TRANSLATION_LANGUAGES } from "@/lib/languages";
import { getPageParse, startPageParse } from "@/lib/vision";
import { sleep } from "@/lib/wait";

const MAX_BYTES = 10 * 1024 * 1024;

/** "Scan a page" — Sarvam Vision reads a photo, scan or PDF into clean Markdown. */
export function ScanPage() {
  const [file, setFile] = useState<File | null>(null);
  const [language, setLanguage] = useState("indic");
  const [contentType, setContentType] = useState<"mixed" | "printed" | "handwritten">("mixed");
  const [stage, setStage] = useState<"idle" | "uploading" | "reading" | "done">("idle");
  const [text, setText] = useState("");
  const [pages, setPages] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const busy = stage === "uploading" || stage === "reading";

  async function scan() {
    if (!file) return;
    if (file.size > MAX_BYTES) {
      setError("Keep the file under 10 MB — a single page or a short scan.");
      return;
    }

    setError(null);
    setText("");
    setPages(0);
    setStage("uploading");

    try {
      const fileBase64 = await blobToBase64(file);
      const { jobId } = await startPageParse({
        data: {
          fileBase64,
          fileName: file.name || "page.jpg",
          mimeType: file.type || "image/jpeg",
          language,
          contentType,
        },
      });

      setStage("reading");
      for (let attempt = 0; attempt < 60; attempt += 1) {
        await sleep(4000);
        const state = await getPageParse({ data: { jobId } });
        if (state.status === "completed") {
          setText(state.text);
          setPages(state.pages);
          setStage("done");
          return;
        }
        if (state.status === "failed") {
          throw new Error(state.error ?? "Sarvam could not read that page.");
        }
      }
      throw new Error("That page is taking too long. Try a smaller file.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not read that page.");
      setStage("idle");
    }
  }

  return (
    <section className="space-y-4">
      <div>
        <h2 className="font-display text-2xl">Scan a page</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Upload a photo of a recipe, a handwritten note or a printed page. Sarvam Vision reads it
          into clean text you can copy.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Page (image or PDF)
          </span>
          <Input
            type="file"
            accept="image/*,application/pdf"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Language of the page
          </span>
          <select
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="indic">Any Indian language</option>
            {TRANSLATION_LANGUAGES.map((item) => (
              <option key={item.code} value={item.code}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Kind of page
          </span>
          <select
            value={contentType}
            onChange={(event) => setContentType(event.target.value as typeof contentType)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="mixed">Mixed (printed and handwritten)</option>
            <option value="printed">Printed</option>
            <option value="handwritten">Handwritten</option>
          </select>
        </label>
      </div>

      <Button type="button" onClick={() => void scan()} disabled={busy || !file}>
        {busy ? <Loader2 className="animate-spin" /> : <ScanLine />}
        {stage === "uploading"
          ? "Uploading…"
          : stage === "reading"
            ? "Reading the page…"
            : "Read this page"}
      </Button>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      {text && (
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            {pages > 0 ? `${pages} page${pages === 1 ? "" : "s"} read` : "Text from the page"}
          </p>
          <pre className="mt-2 max-h-96 overflow-auto whitespace-pre-wrap font-sans text-sm leading-relaxed">
            {text}
          </pre>
        </div>
      )}
    </section>
  );
}
