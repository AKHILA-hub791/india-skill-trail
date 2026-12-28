import { speakWithBulbul, type BulbulAudio, type SpeechLanguageCode } from "@/lib/bulbul";

/**
 * Keeps the speech Bulbul has already made, in the browser, so a phrase is
 * fetched once and plays instantly the second time. Also de-duplicates
 * requests for the same phrase while one is still on its way.
 */

const audioCache = new Map<string, BulbulAudio>();
const inFlight = new Map<string, Promise<BulbulAudio>>();

export function speakCached(text: string, languageCode: SpeechLanguageCode): Promise<BulbulAudio> {
  const key = `${languageCode}:${text}`;

  const hit = audioCache.get(key);
  if (hit) return Promise.resolve(hit);

  const pending = inFlight.get(key);
  if (pending) return pending;

  const request = speakWithBulbul({ data: { text, languageCode } })
    .then((audio) => {
      audioCache.set(key, audio);
      inFlight.delete(key);
      return audio;
    })
    .catch((error: unknown) => {
      inFlight.delete(key);
      throw error;
    });

  inFlight.set(key, request);
  return request;
}

/** Warm the cache before the traveller clicks: called on hover. */
export function prefetchSpeech(text: string, languageCode: SpeechLanguageCode): void {
  const key = `${languageCode}:${text}`;
  if (audioCache.has(key) || inFlight.has(key)) return;
  void speakCached(text, languageCode).catch(() => {
    // A failed prefetch is harmless: the click will try again.
  });
}
