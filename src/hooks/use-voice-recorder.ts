import { useCallback, useEffect, useRef, useState } from "react";

/** Recordings stop on their own after this long, so a forgotten mic never runs on. */
const MAX_RECORDING_MS = 20_000;

/**
 * Records a short clip from the microphone.
 *
 * start() opens the mic and begins recording; stop() returns the recorded Blob
 * (or null when nothing was recorded). Works in browsers that support MediaRecorder.
 */
export function useVoiceRecorder() {
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const resolveStopRef = useRef<((blob: Blob | null) => void) | null>(null);
  const timeoutRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const start = useCallback(async (): Promise<boolean> => {
    setError(null);
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setError("This browser cannot use the microphone.");
      return false;
    }
    if (typeof MediaRecorder === "undefined") {
      setError("This browser cannot record audio. Try Chrome, Edge, Firefox or Safari.");
      return false;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        clearTimer();
        const blob =
          chunksRef.current.length > 0
            ? new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" })
            : null;
        setRecording(false);
        const resolve = resolveStopRef.current;
        resolveStopRef.current = null;
        resolve?.(blob);
      };

      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      timeoutRef.current = window.setTimeout(() => {
        if (recorderRef.current?.state === "recording") recorderRef.current.stop();
      }, MAX_RECORDING_MS);
      return true;
    } catch {
      setError("Could not reach the microphone. Allow microphone access and try again.");
      return false;
    }
  }, [clearTimer]);

  const stop = useCallback((): Promise<Blob | null> => {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state === "inactive") return Promise.resolve(null);
    return new Promise((resolve) => {
      resolveStopRef.current = resolve;
      recorder.stop();
    });
  }, []);

  useEffect(
    () => () => {
      clearTimer();
      if (recorderRef.current?.state === "recording") recorderRef.current.stop();
    },
    [clearTimer],
  );

  return { recording, error, start, stop };
}
