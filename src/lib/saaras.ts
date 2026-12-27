import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { fileFromBase64, sarvamFetch } from "@/lib/sarvam";

/**
 * Speech to text with Sarvam Saaras v4.
 *
 * Used by the Guru chat's mic button and the "Say it" practice button in the phrasebook.
 * The browser records a short clip, sends it as base64, and gets the transcript back.
 */

export const STT_MODEL = "saaras:v4";

const EXTENSION_BY_MIME: Record<string, string> = {
  "audio/webm": "webm",
  "audio/ogg": "ogg",
  "audio/mp4": "m4a",
  "audio/mpeg": "mp3",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
};

const sttInput = z.object({
  audioBase64: z.string().min(1).max(8_000_000),
  mimeType: z.string().max(60).default("audio/webm"),
  /** BCP-47 code of the expected language, or "unknown" to auto-detect. */
  languageCode: z.string().max(10).default("unknown"),
  mode: z.enum(["transcribe", "translate", "translit", "codemix"]).default("transcribe"),
});

export const transcribeSpeech = createServerFn({ method: "POST" })
  .validator((input: unknown) => sttInput.parse(input))
  .handler(async ({ data }): Promise<{ transcript: string; languageCode: string | null }> => {
    const baseMime = data.mimeType.split(";")[0]?.trim() ?? "audio/webm";
    const extension = EXTENSION_BY_MIME[baseMime] ?? "webm";
    const file = fileFromBase64(data.audioBase64, `clip.${extension}`, baseMime);

    const form = new FormData();
    form.append("file", file);
    form.append("model", STT_MODEL);
    form.append("mode", data.mode);
    form.append("language_code", data.languageCode);

    const response = await sarvamFetch("/speech-to-text", { method: "POST", body: form });
    const reply = (await response.json()) as { transcript?: string; language_code?: string | null };

    const transcript = reply.transcript?.trim() ?? "";
    if (!transcript)
      throw new Error("I could not hear any words in that clip. Try again, a little louder.");

    return { transcript, languageCode: reply.language_code ?? null };
  });
