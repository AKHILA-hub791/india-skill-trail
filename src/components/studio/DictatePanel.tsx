import { useState } from "react";
import { Copy, Mic, Square } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useVoiceRecorder } from "@/hooks/use-voice-recorder";
import { blobToBase64 } from "@/lib/audio";
import { dictateClip, type DictateResult } from "@/lib/dictate";
import { SPEECH_LANGUAGES } from "@/lib/bulbul";

/**
 * Sarvam Dictate — speak a sentence and get finished text back: punctuation
 * added, fillers removed, numbers as digits.
 */
export function DictatePanel() {
  const recorder = useVoiceRecorder();
  const [languageCode, setLanguageCode] = useState("en-IN");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<DictateResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function toggle() {
    setError(null);
    if (!recorder.recording) {
      await recorder.start();
      return;
    }

    const blob = await recorder.stop();
    if (!blob) return;

    setBusy(true);
    try {
      const audioBase64 = await blobToBase64(blob);
      const dictated = await dictateClip({
        data: { audioBase64, mimeType: blob.type || "audio/webm", languageCode },
      });
      setResult(dictated);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Dictate could not hear that clip.");
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard may be blocked; the text is on screen anyway.
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Say something for up to 30 seconds. Dictate writes it down with punctuation, no fillers and
        numbers as digits — ready to paste anywhere.
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={() => void toggle()} disabled={busy}>
          {recorder.recording ? (
            <>
              <Square className="size-4" /> Stop and write it
            </>
          ) : (
            <>
              <Mic className="size-4" /> Dictate
            </>
          )}
        </Button>
        <select
          value={languageCode}
          onChange={(event) => setLanguageCode(event.target.value)}
          aria-label="Language you will speak"
          className="h-9 rounded-md border bg-background px-2 text-sm"
        >
          {SPEECH_LANGUAGES.map((language) => (
            <option key={language.code} value={language.code}>
              {language.label}
            </option>
          ))}
        </select>
        {busy && <span className="text-sm text-muted-foreground">Dictating…</span>}
      </div>

      {recorder.error && (
        <p role="alert" className="text-sm text-destructive">
          {recorder.error}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      {result && (
        <div className="space-y-3 rounded-xl border bg-card p-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Finished text
            </p>
            <p className="mt-1 leading-relaxed">{result.text}</p>
          </div>
          {result.transcript && result.transcript !== result.text && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                What was heard
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{result.transcript}</p>
            </div>
          )}
          <Button size="sm" variant="outline" onClick={() => void copy()}>
            <Copy className="size-4" /> {copied ? "Copied" : "Copy the text"}
          </Button>
        </div>
      )}
    </div>
  );
}
