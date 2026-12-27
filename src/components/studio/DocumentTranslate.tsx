import { useState } from "react";
import { Download, FileText, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { blobToBase64 } from "@/lib/audio";
import { TRANSLATION_LANGUAGES, languageLabel } from "@/lib/languages";
import {
  getDocumentExport,
  getDocumentTranslation,
  startDocumentExport,
  startDocumentTranslation,
} from "@/lib/doc-translate";
import { sleep } from "@/lib/wait";

const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPT =
  ".pdf,.doc,.docx,.odt,.xls,.xlsx,.ods,.ppt,.pptx,.odp,.html,.xhtml,.mhtml,.md,.markdown,.txt";
const TARGETS = TRANSLATION_LANGUAGES.filter((language) => language.code !== "en-IN");

/** "Translate a document" — Sarvam Document Translation keeps the layout of the file. */
export function DocumentTranslate() {
  const [file, setFile] = useState<File | null>(null);
  const [target, setTarget] = useState("hi-IN");
  const [stage, setStage] = useState<"idle" | "creating" | "translating" | "exporting" | "done">(
    "idle",
  );
  const [progress, setProgress] = useState(0);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const busy = stage === "creating" || stage === "translating" || stage === "exporting";

  async function run() {
    if (!file) return;
    if (file.size > MAX_BYTES) {
      setError("Keep the file under 10 MB.");
      return;
    }

    setError(null);
    setDownloadUrl(null);
    setProgress(0);
    setStage("creating");

    try {
      const fileBase64 = await blobToBase64(file);
      const { jobId } = await startDocumentTranslation({
        data: {
          fileBase64,
          fileName: file.name,
          mimeType: file.type || "application/octet-stream",
          sourceLanguageCode: "en-IN",
          targetLanguageCode: target,
        },
      });

      setStage("translating");
      let translated = false;
      for (let attempt = 0; attempt < 90 && !translated; attempt += 1) {
        await sleep(8000);
        const state = await getDocumentTranslation({ data: { jobId } });
        setProgress(state.progress);
        if (state.languageState === "Completed") translated = true;
        else if (state.languageState === "Failed" || state.jobState === "Failed") {
          throw new Error(state.error ?? "Sarvam could not translate that document.");
        }
      }
      if (!translated) throw new Error("Translation is taking too long. Try a shorter document.");

      setStage("exporting");
      const { exportId } = await startDocumentExport({ data: { jobId, lang: target } });
      for (let attempt = 0; attempt < 60; attempt += 1) {
        await sleep(5000);
        const exported = await getDocumentExport({ data: { jobId, exportId } });
        if (exported.exportState === "Completed" && exported.downloadUrl) {
          setDownloadUrl(exported.downloadUrl);
          setStage("done");
          return;
        }
        if (exported.exportState === "Failed") throw new Error("Sarvam could not export the file.");
      }
      throw new Error("The export is taking too long. Try again in a minute.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not translate that document.");
      setStage("idle");
    }
  }

  return (
    <section className="space-y-4">
      <div>
        <h2 className="font-display text-2xl">Translate a document</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Send a PDF, Word file, spreadsheet, slide deck or text file and get it back in an Indian
          language with the layout kept. This one runs in the background — it takes a minute or two.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Document
          </span>
          <Input
            type="file"
            accept={ACCEPT}
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Translate into
          </span>
          <select
            value={target}
            onChange={(event) => setTarget(event.target.value)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          >
            {TARGETS.map((language) => (
              <option key={language.code} value={language.code}>
                {language.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <Button type="button" onClick={() => void run()} disabled={busy || !file}>
        {busy ? <Loader2 className="animate-spin" /> : <FileText />}
        {stage === "creating"
          ? "Uploading…"
          : stage === "translating"
            ? `Translating… ${progress}%`
            : stage === "exporting"
              ? "Preparing the file…"
              : "Translate this document"}
      </Button>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      {downloadUrl && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-4">
          <p className="text-sm">
            Your {languageLabel(target)} file is ready. The link lasts about 24 hours.
          </p>
          <Button asChild size="sm">
            <a href={downloadUrl} target="_blank" rel="noreferrer" download>
              <Download />
              Download
            </a>
          </Button>
        </div>
      )}
    </section>
  );
}
