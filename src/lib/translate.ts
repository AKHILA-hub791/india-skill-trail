import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { TRANSLATION_LANGUAGES, type TranslationLanguage } from "@/lib/languages";
import { sarvamFetch } from "@/lib/sarvam";

/**
 * Text translation with Sarvam Mayura (11 languages) and Sarvam-Translate (all 23).
 *
 * Used by the "Read this lesson in…" picker in the lesson panel.
 */

const MAYURA_CODES = new Set(
  TRANSLATION_LANGUAGES.filter((language) => language.mayura).map((l) => l.code),
);
const ALL_CODES = new Set(TRANSLATION_LANGUAGES.map((language) => language.code));

/** Pick the model for a target language: Mayura where it reaches, Sarvam-Translate for the rest. */
export function modelForLanguage(targetLanguageCode: string): "mayura:v1" | "sarvam-translate:v1" {
  return MAYURA_CODES.has(targetLanguageCode) ? "mayura:v1" : "sarvam-translate:v1";
}

const translateInput = z.object({
  text: z.string().trim().min(1).max(2000),
  targetLanguageCode: z.string().refine((code) => ALL_CODES.has(code), "Unsupported language code"),
  /** "auto" lets Mayura detect the language; Sarvam-Translate needs a real code. */
  sourceLanguageCode: z.string().max(10).default("auto"),
});

export const translateText = createServerFn({ method: "POST" })
  .validator((input: unknown) => translateInput.parse(input))
  .handler(async ({ data }): Promise<{ translatedText: string; model: string }> => {
    const model = modelForLanguage(data.targetLanguageCode);
    const source =
      model === "sarvam-translate:v1" && data.sourceLanguageCode === "auto"
        ? "en-IN"
        : data.sourceLanguageCode;

    const body: Record<string, string> = {
      input: data.text,
      source_language_code: source,
      target_language_code: data.targetLanguageCode,
      model,
    };
    // Mayura takes a tone; Sarvam-Translate is formal-only, so leave it out there.
    if (model === "mayura:v1") body["mode"] = "formal";

    const response = await sarvamFetch("/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const reply = (await response.json()) as { translated_text?: string };
    const translatedText = reply.translated_text?.trim();
    if (!translatedText) throw new Error("Sarvam returned no translation. Try again.");

    return { translatedText, model };
  });

/** Split long lesson text into pieces the translate endpoint accepts (2000 characters). */
export function splitForTranslation(text: string, max = 1800): string[] {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);

  const pieces: string[] = [];
  let current = "";

  const push = (piece: string) => {
    if (piece) pieces.push(piece);
  };

  for (const paragraph of paragraphs) {
    if (paragraph.length > max) {
      push(current);
      current = "";
      let line = "";
      for (const word of paragraph.split(/\s+/)) {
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
    if (current && current.length + 2 + paragraph.length > max) {
      push(current);
      current = paragraph;
    } else {
      current = current ? `${current}\n\n${paragraph}` : paragraph;
    }
  }
  push(current);

  return pieces;
}

export type { TranslationLanguage };
