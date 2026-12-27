import { useEffect, useState } from "react";
import { Loader2, Mic, Square } from "lucide-react";
import { toast } from "sonner";

import { useVoiceRecorder } from "@/hooks/use-voice-recorder";
import { blobToBase64, pronunciationScore } from "@/lib/audio";
import { transcribeSpeech } from "@/lib/saaras";
import { cn } from "@/lib/utils";

/**
 * "Say it" — records the traveller saying a phrase, transcribes it with Sarvam
 * Saaras v4 and tells them how close they were.
 */
export function SayItButton({ phrase, languageCode }: { phrase: string; languageCode: string }) {
  const recorder = useVoiceRecorder();
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (recorder.error) toast.error(recorder.error);
  }, [recorder.error]);

  async function toggle() {
    if (!recorder.recording) {
      await recorder.start();
      return;
    }

    const blob = await recorder.stop();
    if (!blob) return;

    setChecking(true);
    try {
      const audioBase64 = await blobToBase64(blob);
      const { transcript } = await transcribeSpeech({
        data: {
          audioBase64,
          mimeType: blob.type || "audio/webm",
          languageCode,
          mode: "transcribe",
        },
      });

      const score = pronunciationScore(phrase, transcript);
      if (score >= 0.6) {
        toast.success(`Nice! I heard “${transcript}”`);
      } else {
        toast.message(`I heard “${transcript}”. Have another go: “${phrase}”.`);
      }
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not check that recording.");
    } finally {
      setChecking(false);
    }
  }

  const label = recorder.recording ? `Stop and check “${phrase}”` : `Say “${phrase}” out loud`;

  return (
    <button
      type="button"
      onClick={() => void toggle()}
      disabled={checking}
      aria-label={label}
      title={label}
      className={cn(
        "grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
        recorder.recording && "bg-destructive/15 text-destructive",
      )}
    >
      {checking ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : recorder.recording ? (
        <Square className="size-3.5" />
      ) : (
        <Mic className="size-3.5" />
      )}
    </button>
  );
}
