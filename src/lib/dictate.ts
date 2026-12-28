import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { fileFromBase64, sarvamFetch } from "@/lib/sarvam";

/**
 * Sarvam Dictate — turns a recording into finished text: punctuation added,
 * fillers and false starts removed, numbers as digits.
 *
 * POST /v2/dictate (multipart) with a clip of up to 30 seconds; it returns the
 * raw transcript and the finished text in the same response.
 */

const EXTENSION_BY_MIME: Record<string, string> = {
  "audio/webm": "webm",
  "audio/ogg": "ogg",
  "audio/mp4": "m4a",
  "audio/mpeg": "mp3",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
};

const dictateInput = z.object({
  audioBase64: z.string().min(1).max(8_000_000),
  mimeType: z.string().max(60).default("audio/webm"),
  languageCode: z.string().max(10).default("en-IN"),
});

export type DictateResult = {
  /** The finished text: punctuated and tidied. */
  text: string;
  /** The words speech recognition heard, unchanged. */
  transcript: string;
  languageCode: string | null;
};

type DictateReply = {
  text?: string;
  transcript?: string;
  language_code?: string | null;
  degraded?: string | null;
};

export const dictateClip = createServerFn({ method: "POST" })
  .validator((input: unknown) => dictateInput.parse(input))
  .handler(async ({ data }): Promise<DictateResult> => {
    const baseMime = data.mimeType.split(";")[0]?.trim() ?? "audio/webm";
    const extension = EXTENSION_BY_MIME[baseMime] ?? "webm";
    const file = fileFromBase64(data.audioBase64, `clip.${extension}`, baseMime);

    const form = new FormData();
    form.append("file", file);
    form.append("language_code", data.languageCode);

    const response = await sarvamFetch("/v2/dictate", { method: "POST", body: form });
    const reply = (await response.json()) as DictateReply;

    const text = reply.text?.trim() ?? "";
    const transcript = reply.transcript?.trim() ?? "";
    if (!text && !transcript) {
      throw new Error("I could not hear any words in that clip. Try again, a little louder.");
    }

    return { text: text || transcript, transcript, languageCode: reply.language_code ?? null };
  });
