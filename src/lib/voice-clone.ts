import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { fileFromBase64, sarvamFetch } from "@/lib/sarvam";

/**
 * Instant voice cloning — speaks a line in the traveller's own voice from a short
 * reference clip (15 seconds or less). Used by the "Your voice" tool in the studio.
 */

const cloneInput = z.object({
  refAudioBase64: z.string().min(1).max(14_000_000),
  mimeType: z.string().trim().min(1).max(60).default("audio/webm"),
  text: z.string().trim().min(1).max(1000),
  languageCode: z.string().trim().max(10).default("en-IN"),
});

export const speakInClonedVoice = createServerFn({ method: "POST" })
  .validator((input: unknown) => cloneInput.parse(input))
  .handler(async ({ data }): Promise<{ audio: string; mimeType: string }> => {
    const baseMime = data.mimeType.split(";")[0]?.trim() ?? "audio/webm";
    const extension = baseMime.includes("wav") ? "wav" : baseMime.includes("mp4") ? "m4a" : "webm";

    const form = new FormData();
    form.append("ref_audio", fileFromBase64(data.refAudioBase64, `voice.${extension}`, baseMime));
    form.append("text", data.text);
    form.append("language_code", data.languageCode);
    form.append("output_audio_codec", "mp3");

    const response = await sarvamFetch("/voices/clone", { method: "POST", body: form });
    const reply = (await response.json()) as { audio_b64?: string };
    const audio = reply.audio_b64;
    if (!audio) throw new Error("Sarvam returned no audio. Try a clearer, longer clip.");

    return { audio, mimeType: "audio/mpeg" };
  });
