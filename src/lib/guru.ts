import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { sarvamFetch } from "@/lib/sarvam";

/**
 * "Ask the Guru" — a chat guide for Bharat Quest, answered by Sarvam 105B.
 *
 * Runs on the server so SARVAM_API_KEY stays out of the browser.
 */

export const GURU_MODEL = "sarvam-105b";

const SYSTEM_PROMPT = [
  "You are Bharat Guru, the friendly guide on Bharat Quest, a game where travellers move across a map of India",
  "and learn the cooking, language, farming, dance and fighting art (or traditional sport) of each place.",
  "Answer questions about India's places, dishes, languages, farming, dance, martial arts and sports.",
  "Keep every answer under 110 words, in simple English, in short sentences a 12-year-old can follow.",
  "When a question is about something else, answer briefly if it is harmless and then steer back to the trail.",
  "Never invent facts you are unsure of; say you are not sure instead.",
].join(" ");

const messageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(2000),
});

const guruInput = z.object({
  messages: z.array(messageSchema).min(1).max(12),
  placeName: z.string().trim().max(80).optional(),
  skillLabel: z.string().trim().max(40).optional(),
  /** A Token Factory model id; defaults to Sarvam 105B. */
  model: z.string().trim().max(60).optional(),
});

type SarvamChatReply = {
  choices?: { message?: { content?: string }; finish_reason?: string }[];
};

function contextLine(placeName?: string, skillLabel?: string): string {
  if (!placeName && !skillLabel) return "The traveller is looking at the map of India.";
  if (placeName && skillLabel) {
    return `The traveller is reading the ${skillLabel} lesson for ${placeName} on the trail.`;
  }
  return placeName
    ? `The traveller is reading the lesson for ${placeName} on the trail.`
    : `The traveller is reading a ${skillLabel} lesson on the trail.`;
}

export const askGuru = createServerFn({ method: "POST" })
  .validator((input: unknown) => guruInput.parse(input))
  .handler(async ({ data }): Promise<{ reply: string }> => {
    const system = `${SYSTEM_PROMPT} ${contextLine(data.placeName, data.skillLabel)}`;

    const response = await sarvamFetch("/v2/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: data.model ?? GURU_MODEL,
        messages: [{ role: "system", content: system }, ...data.messages],
        temperature: 0.6,
        // sarvam-105b thinks before it writes by default, and that thinking comes out of
        // max_tokens — so a short budget can leave the answer empty. Turn thinking off.
        // Only the Sarvam 105B models take reasoning_effort.
        ...((data.model ?? GURU_MODEL).startsWith("sarvam-105b")
          ? { reasoning_effort: "none" }
          : {}),
        max_tokens: 1200,
      }),
    });

    const reply = (await response.json()) as SarvamChatReply;
    const choice = reply.choices?.[0];
    const content = choice?.message?.content?.trim();
    if (!content) {
      throw new Error(
        choice?.finish_reason === "length"
          ? "The Guru ran out of room before answering. Try a shorter question."
          : "The Guru sent an empty answer. Try asking again.",
      );
    }

    return { reply: content };
  });
