import { useState } from "react";
import { Captions, Download, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { blobToBase64 } from "@/lib/audio";
import { DUBBING_TARGET_CODES, TRANSLATION_LANGUAGES, languageLabel } from "@/lib/languages";
import {
  getDubbingExports,
  getDubbingStatus,
  startDubbing,
  type DubbingExport,
} from "@/lib/dubbing";
import { sleep } from "@/lib/wait";

const MAX_BYTES = 12 * 1024 * 1024;

/** Dubbing targets in the order the picker shows them (Odia is or-IN here). */
const DUB_TARGETS = TRANSLATION_LANGUAGES.filter((language) =>
  DUBBING_TARGET_CODES.has(language.code === "od-IN" ? "or-IN" : language.code),
).filter((language) => language.code !== "en-IN");

/**
 * "Dub a video" — the Sarvam Dubbing API (the engine behind Content Studio) returns a
 * dubbed clip and subtitles in an Indian language, keeping the speaker's voice.
 */
export function VideoDub() {
  const [file, setFile] = useState<File | null>(null);
  const [target, setTarget] = useState("hi-IN");
  const [stage, setStage] = useState<"idle" | "creating" | "dubbing" | "done">("idle");
  const [progress, setProgress] = useState(0);
  const [step, setStep] = useState("");
  const [exports, setExports] = useState<DubbingExport[]>([]);
  const [error, setError] = useState<string | null>(null);

  const busy = stage === "creating" || stage === "dubbing";

  async function run() {
    if (!file) return;
    if (file.size > MAX_BYTES) {
      setError("Keep the clip under 12 MB — a short video or audio clip is plenty.");
      return;
    }

    setError(null);
    setExports([]);
    setProgress(0);
    setStage("creating");

    try {
      const fileBase64 = await blobToBase64(file);
      const { jobId } = await startDubbing({
        data: {
          fileBase64,
          fileName: file.name,
          mimeType: file.type || "video/mp4",
          sourceLanguageCode: "en-IN",
          targetLanguageCode: target,
        },
      });

      setStage("dubbing");
      const terminal = new Set(["completed", "partial_failure", "failed", "deleted"]);
      let finished = false;
      for (let attempt = 0; attempt < 90 && !finished; attempt += 1) {
        await sleep(10000);
        const state = await getDubbingStatus({ data: { jobId } });
        setProgress(state.progress);
        setStep(state.step);
        if (state.status === "failed" || state.status === "deleted") {
          throw new Error(state.error ?? "Sarvam could not dub that clip.");
        }
        if (terminal.has(state.status)) finished = true;
      }
      if (!finished) throw new Error("Dubbing is taking too long. Try a shorter clip.");

      // The exports can still be rendering once the dub itself is done.
      for (let attempt = 0; attempt < 30; attempt += 1) {
        const result = await getDubbingExports({ data: { jobId } });
        const ready = result.exports.filter((entry) => entry.status === "completed" && entry.url);
        if (ready.length > 0) {
          setExports(ready);
          setStage("done");
          return;
        }
        await sleep(6000);
      }
      throw new Error("The dubbed files are still rendering. Try again in a minute.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not dub that clip.");
      setStage("idle");
    }
  }

  return (
    <section className="space-y-4">
      <div>
        <h2 className="font-display text-2xl">Dub a video</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Give a short clip in English and get it back dubbed in an Indian language, in the
          speaker's own voice, with subtitles. A minute of video takes a few minutes.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Clip (video or audio)
          </span>
          <Input
            type="file"
            accept="video/*,audio/*"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Dub into
          </span>
          <select
            value={target}
            onChange={(event) => setTarget(event.target.value)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          >
            {DUB_TARGETS.map((language) => (
              <option key={language.code} value={language.code}>
                {language.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <Button type="button" onClick={() => void run()} disabled={busy || !file}>
        {busy ? <Loader2 className="animate-spin" /> : <Captions />}
        {stage === "creating"
          ? "Uploading…"
          : stage === "dubbing"
            ? `${step || "Dubbing"}… ${progress}%`
            : "Dub this clip"}
      </Button>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      {exports.length > 0 && (
        <div className="rounded-xl border bg-card p-4">
          <p className="text-sm">Your {languageLabel(target)} files are ready:</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {exports.map((entry) => (
              <Button key={`${entry.language}-${entry.type}`} asChild size="sm" variant="outline">
                <a href={entry.url ?? "#"} target="_blank" rel="noreferrer" download>
                  <Download />
                  {entry.type === "srt" ? "Subtitles (.srt)" : `Dubbed ${entry.type}`}
                </a>
              </Button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
