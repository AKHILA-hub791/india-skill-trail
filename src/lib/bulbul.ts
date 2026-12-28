import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/**
 * Voice for Bharat Quest, through Sarvam Bulbul.
 *
 * The server function at the bottom keeps the Sarvam API key (the SARVAM_API_KEY
 * secret in Lovable) on the server; the rest of the file is shared helpers.
 */

export const SPEECH_LANGUAGES = [
  { code: "en-IN", label: "English" },
  { code: "hi-IN", label: "Hindi" },
  { code: "bn-IN", label: "Bengali" },
  { code: "gu-IN", label: "Gujarati" },
  { code: "kn-IN", label: "Kannada" },
  { code: "ml-IN", label: "Malayalam" },
  { code: "mr-IN", label: "Marathi" },
  { code: "od-IN", label: "Odia" },
  { code: "pa-IN", label: "Punjabi" },
  { code: "ta-IN", label: "Tamil" },
  { code: "te-IN", label: "Telugu" },
] as const;

export type SpeechLanguageCode = (typeof SPEECH_LANGUAGES)[number]["code"];

/** Lessons are written in English, so that is the voice that reads them. */
export const NARRATION_LANGUAGE: SpeechLanguageCode = "en-IN";

/**
 * Place id → the voice its language lesson and phrasebook are spoken in.
 * Bulbul speaks 10 Indian languages; places whose language is not one of them
 * (Kashmiri, Khasi, Santali, Konkani…) fall back to the English voice.
 */
export const PLACE_LANGUAGE: Record<string, SpeechLanguageCode> = {
  "uttar-pradesh": "hi-IN",
  punjab: "pa-IN",
  "west-bengal": "bn-IN",
  gujarat: "gu-IN",
  karnataka: "kn-IN",
  kerala: "ml-IN",
  maharashtra: "mr-IN",
  odisha: "od-IN",
  "tamil-nadu": "ta-IN",
  "andhra-pradesh": "te-IN",
};

/** The voice for a place's phrases; English for places whose language Bulbul does not speak. */
export function phrasebookLanguage(placeId: string): SpeechLanguageCode {
  return PLACE_LANGUAGE[placeId] ?? NARRATION_LANGUAGE;
}

export const MAX_SPEECH_CHARS = 1200;

/** Split long text at sentence ends into pieces small enough for one Bulbul request. */
export function splitForSpeech(text: string, max: number = MAX_SPEECH_CHARS): string[] {
  const sentences = text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?।॥])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);

  const pieces: string[] = [];
  let current = "";

  const push = (piece: string) => {
    if (piece) pieces.push(piece);
  };

  for (const sentence of sentences) {
    if (sentence.length > max) {
      // A single sentence longer than the limit: break it between words.
      push(current);
      current = "";
      let line = "";
      for (const word of sentence.split(" ")) {
        if (line && line.length + 1 + word.length > max) {
          push(line);
          line = word;
        } else {
          line = line ? `${line} ${word}` : word;
        }
      }
      current = line;
      continue;
    }
    if (current && current.length + 1 + sentence.length > max) {
      push(current);
      current = sentence;
    } else {
      current = current ? `${current} ${sentence}` : sentence;
    }
  }
  push(current);

  return pieces;
}

/** Turn the base64 audio Sarvam returns into a Blob the browser can play. */
export function base64ToBlob(base64: string, mimeType: string): Blob {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return new Blob([bytes], { type: mimeType });
}

const SARVAM_TTS_URL = "https://api.sarvam.ai/text-to-speech";
/** Sarvam's per-request text limit. */
const SARVAM_MAX_CHARS = 2500;
/** Speaking speed: 1 is Sarvam's normal pace, lower is slower. Slowed so learners can follow each word. */
const SPEECH_PACE = 0.75;

/** Bulbul v4 Flash, Sarvam's newest text-to-speech model, with one narrator voice per language. */
const TTS_MODEL = "bulbul:v4-flash";

/** A narration voice for each language, from the Bulbul v4 Flash persona catalog. */
const VOICE_BY_LANGUAGE: Record<SpeechLanguageCode, string> = {
  "en-IN": "ishita_en_stories",
  "hi-IN": "kavya_hi_conversational",
  "bn-IN": "roopa_bn_conversational",
  "gu-IN": "pooja_gu_conversational",
  "kn-IN": "chaitra_kn_narration",
  "ml-IN": "anagha_ml_companion",
  "mr-IN": "mrunal_mr_narration",
  "od-IN": "barsha_or_stories",
  "pa-IN": "harpreet_pa_narration",
  "ta-IN": "meenakshi_ta_narration",
  "te-IN": "mounika_te_narration",
};

const languageCodes = SPEECH_LANGUAGES.map((language) => language.code) as [string, ...string[]];

const speakInput = z.object({
  text: z.string().trim().min(1).max(SARVAM_MAX_CHARS),
  languageCode: z.enum(languageCodes),
});

const TRANSLIT_URL = "https://api.sarvam.ai/transliterate";

/** Indic scripts: Devanagari through Malayalam. */
const INDIC_SCRIPT = /[\u0900-\u0D7F]/;
const LATIN_LETTER = /[A-Za-z]/;

/** Romanized text for an Indian language must be written in its own script before Bulbul reads it. */
export function needsTransliteration(text: string, languageCode: string): boolean {
  if (languageCode === "en-IN") return false;
  return LATIN_LETTER.test(text) && !INDIC_SCRIPT.test(text);
}

const translitCache = new Map<string, string>();

/** Turn "Namaskaram" into "నమస్కారం" (Telugu), "नमस्ते" (Hindi) and so on, so Bulbul says it right. */
async function toNativeScript(text: string, languageCode: string, apiKey: string): Promise<string> {
  if (!needsTransliteration(text, languageCode)) return text;

  const key = `${languageCode}:${text}`;
  const cached = translitCache.get(key);
  if (cached) return cached;

  try {
    const response = await fetch(TRANSLIT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "api-subscription-key": apiKey },
      body: JSON.stringify({
        input: text,
        source_language_code: "en-IN",
        target_language_code: languageCode,
      }),
    });
    if (!response.ok) return text;
    const reply = (await response.json()) as { transliterated_text?: string };
    const native = reply.transliterated_text?.trim();
    if (!native) return text;
    translitCache.set(key, native);
    return native;
  } catch {
    return text;
  }
}

type SarvamReply = {
  audios?: string[];
  error?: { code?: string; message?: string };
};

export type BulbulAudio = { audio: string; mimeType: string };

function parseReply(raw: string): SarvamReply | null {
  try {
    return JSON.parse(raw) as SarvamReply;
  } catch {
    return null;
  }
}

/**
 * Reads text aloud with Sarvam Bulbul.
 *
 * Runs on the server, so the Sarvam API key (the SARVAM_API_KEY secret in
 * Lovable → More → Secrets) never reaches the browser.
 */
export const speakWithBulbul = createServerFn({ method: "POST" })
  .validator((input: unknown) => speakInput.parse(input))
  .handler(async ({ data }): Promise<BulbulAudio> => {
    // Read the secret per request: on the Worker it is injected as a binding at request time.
    const apiKey = process.env["SARVAM_API_KEY"];
    if (!apiKey) {
      throw new Error("Bulbul is not set up yet: add SARVAM_API_KEY in Lovable → More → Secrets.");
    }

    // The phrasebooks are written in Latin letters ("Namaskaram"); Bulbul reads the
    // language's own script properly, so transliterate first.
    const spokenText = await toNativeScript(data.text, data.languageCode, apiKey);

    const response = await fetch(SARVAM_TTS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "api-subscription-key": apiKey },
      body: JSON.stringify({
        text: spokenText,
        language_code: data.languageCode,
        model: TTS_MODEL,
        speaker:
          (VOICE_BY_LANGUAGE as Record<string, string>)[data.languageCode] ?? "ishita_en_stories",
        pace: SPEECH_PACE,
        output_audio_codec: "mp3",
        enable_preprocessing: true,
      }),
    });

    const reply = parseReply(await response.text());

    if (!response.ok) {
      const message = reply?.error?.message ?? `Sarvam returned ${response.status}.`;
      throw new Error(message);
    }

    const audio = Array.isArray(reply?.audios) ? reply.audios.join("") : "";
    if (!audio) throw new Error("Sarvam returned no audio.");

    return { audio, mimeType: "audio/mpeg" };
  });
