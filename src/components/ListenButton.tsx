import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Pause, Play, Square, Volume2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { base64ToBlob, splitForSpeech, type SpeechLanguageCode } from "@/lib/bulbul";
import { prefetchSpeech, speakCached } from "@/lib/speech-cache";
import { cn } from "@/lib/utils";

export type BulbulState = "idle" | "loading" | "playing" | "paused";

type Queue = {
  pieces: string[];
  index: number;
  languageCode: SpeechLanguageCode;
  key: string;
};

/**
 * Plays text aloud through Sarvam Bulbul (via the speakWithBulbul server function).
 *
 * One hook instance plays one thing at a time. Calling speak() with the key that is
 * already playing pauses it, and calling it again resumes; a different key starts
 * that instead. Long text is split into pieces that are fetched and played in turn.
 */
export function useBulbul() {
  const [state, setState] = useState<BulbulState>("idle");
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runRef = useRef(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);
  const queueRef = useRef<Queue | null>(null);

  const releaseAudio = useCallback(() => {
    if (audioRef.current) {
      try {
        audioRef.current.pause();
      } catch {
        // The element may already be detached; nothing left to stop.
      }
      audioRef.current = null;
    }
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
  }, []);

  const stop = useCallback(() => {
    runRef.current += 1;
    releaseAudio();
    queueRef.current = null;
    setState("idle");
    setActiveKey(null);
  }, [releaseAudio]);

  useEffect(
    () => () => {
      runRef.current += 1;
      releaseAudio();
    },
    [releaseAudio],
  );

  const fail = useCallback(
    (message: string) => {
      runRef.current += 1;
      releaseAudio();
      queueRef.current = null;
      setError(message);
      setState("idle");
      setActiveKey(null);
    },
    [releaseAudio],
  );

  async function playFrom(run: number): Promise<void> {
    const queue = queueRef.current;
    if (!queue || run !== runRef.current) return;

    const piece = queue.pieces[queue.index];
    if (piece === undefined) {
      queueRef.current = null;
      setState("idle");
      setActiveKey(null);
      return;
    }

    setState("loading");
    try {
      const result = await speakCached(piece, queue.languageCode);
      if (run !== runRef.current) return;

      const url = URL.createObjectURL(base64ToBlob(result.audio, result.mimeType));
      const audio = new Audio(url);
      audioRef.current = audio;
      urlRef.current = url;

      audio.addEventListener("ended", () => {
        URL.revokeObjectURL(url);
        if (audioRef.current === audio) {
          audioRef.current = null;
          urlRef.current = null;
        }
        const current = queueRef.current;
        if (run !== runRef.current || !current) return;
        current.index += 1;
        void playFrom(run);
      });
      audio.addEventListener("error", () => {
        if (run === runRef.current) fail("Could not play the audio.");
      });

      await audio.play();
      if (run !== runRef.current) {
        audio.pause();
        return;
      }
      setState("playing");
    } catch (cause) {
      if (run !== runRef.current) return;
      fail(cause instanceof Error ? cause.message : "Could not reach the speech service.");
    }
  }

  function speak(text: string, languageCode: SpeechLanguageCode, key: string): void {
    const trimmed = text.trim();
    if (!trimmed) return;

    if (activeKey === key) {
      if (state === "playing") {
        audioRef.current?.pause();
        setState("paused");
        return;
      }
      if (state === "paused") {
        const audio = audioRef.current;
        if (audio) {
          void audio
            .play()
            .then(() => setState("playing"))
            .catch(() => stop());
        }
        return;
      }
    }

    setError(null);
    runRef.current += 1;
    releaseAudio();
    queueRef.current = { pieces: splitForSpeech(trimmed), index: 0, languageCode, key };
    setActiveKey(key);
    void playFrom(runRef.current);
  }

  function prefetch(text: string, languageCode: SpeechLanguageCode): void {
    prefetchSpeech(text.trim(), languageCode);
  }

  return { state, activeKey, error, speak, stop, prefetch };
}

type ListenButtonProps = {
  /** Playback state of this button's own audio; "idle" when something else is playing. */
  state: BulbulState;
  onToggle: () => void;
  onStop: () => void;
  className?: string;
};

/** "Listen" button for a lesson: plays, pauses, resumes and stops the narration. */
export function ListenButton({ state, onToggle, onStop, className }: ListenButtonProps) {
  const label =
    state === "loading"
      ? "Loading…"
      : state === "playing"
        ? "Pause"
        : state === "paused"
          ? "Resume"
          : "Listen";
  const Icon =
    state === "loading"
      ? Loader2
      : state === "playing"
        ? Pause
        : state === "paused"
          ? Play
          : Volume2;

  return (
    <div className={cn("flex shrink-0 items-center gap-1", className)}>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onToggle}
        disabled={state === "loading"}
        className="gap-1.5"
      >
        <Icon className={cn(state === "loading" && "animate-spin")} />
        {label}
      </Button>
      {state !== "idle" && (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onStop}
          aria-label="Stop reading"
        >
          <Square />
        </Button>
      )}
    </div>
  );
}

type SpeakIconButtonProps = {
  state: BulbulState;
  onToggle: () => void;
  /** Read out by screen readers, e.g. 'Hear "Vanakkam"'. */
  label: string;
};

/** Small round speaker button for one phrase in the phrasebook. */
export function SpeakIconButton({ state, onToggle, label }: SpeakIconButtonProps) {
  const Icon = state === "loading" ? Loader2 : state === "playing" ? Pause : Volume2;

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      title={label}
      className={cn(
        "grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
        state !== "idle" && "bg-accent text-foreground",
      )}
    >
      <Icon className={cn("size-3.5", state === "loading" && "animate-spin")} />
    </button>
  );
}
