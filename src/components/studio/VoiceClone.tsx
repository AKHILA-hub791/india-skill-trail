import { useEffect, useRef, useState } from "react";
import { Loader2, Mic, Play, Square, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useVoiceRecorder } from "@/hooks/use-voice-recorder";
import { base64AudioToBlob, blobToBase64 } from "@/lib/audio";
import { TRANSLATION_LANGUAGES } from "@/lib/languages";
import { speakInClonedVoice } from "@/lib/voice-clone";

const MAX_CLIP_BYTES = 8 * 1024 * 1024;

/** The 12 languages Instant Voice Cloning can speak (Odia is od-IN here). */
const VOICE_CLONE_CODES = new Set([
  "as-IN",
  "bn-IN",
  "en-IN",
  "gu-IN",
  "hi-IN",
  "kn-IN",
  "ml-IN",
  "mr-IN",
  "od-IN",
  "pa-IN",
  "ta-IN",
  "te-IN",
]);

/**
 * "Your voice" — Sarvam Instant Voice Cloning speaks a line in the traveller's own
 * voice from a short clip (15 seconds or less, one speaker, with their consent).
 */
export function VoiceClone() {
  const recorder = useVoiceRecorder();
  const [clip, setClip] = useState<Blob | null>(null);
  const [clipName, setClipName] = useState("voice.webm");
  const [text, setText] = useState(
    "Namaste! I am learning the skills of India, one place at a time.",
  );
  const [language, setLanguage] = useState("en-IN");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const urlRef = useRef<string | null>(null);

  useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    [],
  );

  useEffect(() => {
    if (recorder.error) setError(recorder.error);
  }, [recorder.error]);

  async function toggleRecord() {
    setError(null);
    if (!recorder.recording) {
      await recorder.start();
      return;
    }
    const blob = await recorder.stop();
    if (blob) {
      setClip(blob);
      setClipName("voice.webm");
    }
  }

  async function speak() {
    if (!clip) {
      setError("Record a short clip first — about ten seconds of you talking.");
      return;
    }
    if (clip.size > MAX_CLIP_BYTES) {
      setError("That clip is too large. Keep it under 15 seconds.");
      return;
    }
    if (text.trim().length === 0) {
      setError("Type the line you want your voice to say.");
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const refAudioBase64 = await blobToBase64(clip);
      const result = await speakInClonedVoice({
        data: {
          refAudioBase64,
          mimeType: clip.type || "audio/webm",
          text: text.trim(),
          languageCode: language,
        },
      });

      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      const url = URL.createObjectURL(base64AudioToBlob(result.audio, result.mimeType));
      urlRef.current = url;
      setAudioUrl(url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not speak in that voice.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-4">
      <div>
        <h2 className="font-display text-2xl">Speak in your own voice</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Record about ten seconds of yourself talking, then type a line. Sarvam's Instant Voice
          Cloning says it in your voice. Use only your own voice, and only with your consent.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant={recorder.recording ? "destructive" : "outline"}
          onClick={() => void toggleRecord()}
        >
          {recorder.recording ? <Square /> : <Mic />}
          {recorder.recording ? "Stop recording" : "Record your voice"}
        </Button>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <Upload className="size-4" />
          <span>or upload a clip</span>
          <Input
            type="file"
            accept="audio/*"
            className="max-w-56"
            onChange={(event) => {
              const file = event.target.files?.[0] ?? null;
              if (file) {
                setClip(file);
                setClipName(file.name);
              }
            }}
          />
        </label>
        {clip && <span className="text-xs text-muted-foreground">Using {clipName}</span>}
      </div>

      <label className="grid gap-1 text-sm">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          What should your voice say?
        </span>
        <Textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={2}
          maxLength={1000}
        />
      </label>

      <div className="flex flex-wrap items-end gap-3">
        <label className="grid gap-1 text-sm">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Language
          </span>
          <select
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          >
            {TRANSLATION_LANGUAGES.filter((item) => VOICE_CLONE_CODES.has(item.code)).map(
              (item) => (
                <option key={item.code} value={item.code}>
                  {item.label}
                </option>
              ),
            )}
          </select>
        </label>
        <Button type="button" onClick={() => void speak()} disabled={busy || !clip}>
          {busy ? <Loader2 className="animate-spin" /> : <Play />}
          Say it in my voice
        </Button>
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      {audioUrl && (
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Your voice
          </p>
          <audio src={audioUrl} controls autoPlay className="mt-2 w-full" />
        </div>
      )}
    </section>
  );
}
