import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { TRANSLATION_LANGUAGES, type TranslationLanguage } from "@/lib/languages";
import { sarvamFetch } from "@/lib/sarvam";

/**
 * Text translation with Sarvam Mayura (11 languages) and Sarvam-Translate (all 23).
 *
 * Used by the "Read this lesson in…" picker in the lesson panel. Mayura is the
 * default for its languages; when it fails, the same text is sent to
 * Sarvam-Translate, which covers every language in the picker.
 */

const MAYURA_CODES = new Set(
  TRANSLATION_LANGUAGES.filter((language) => language.mayura).map((l) => l.code),
);
const ALL_CODES = new Set(TRANSLATION_LANGUAGES.map((language) => language.code));

type TranslateModel = "mayura:v1" | "sarvam-translate:v1";

/** Pick the model for a target language: Mayura where it reaches, Sarvam-Translate for the rest. */
export function modelForLanguage(targetLanguageCode: string): TranslateModel {
  return MAYURA_CODES.has(targetLanguageCode) ? "mayura:v1" : "sarvam-translate:v1";
}

const translateInput = z.object({
  text: z.string().trim().min(1).max(2000),
  targetLanguageCode: z.string().refine((code) => ALL_CODES.has(code), "Unsupported language code"),
  /** "auto" lets Mayura detect the language; Sarvam-Translate needs a real code. */
  sourceLanguageCode: z.string().max(10).default("auto"),
});

type TranslateInput = z.infer<typeof translateInput>;

async function translateWithModel(
  model: TranslateModel,
  text: string,
  data: TranslateInput,
): Promise<string> {
  const source =
    model === "sarvam-translate:v1" && data.sourceLanguageCode === "auto"
      ? "en-IN"
      : data.sourceLanguageCode;

  const body: Record<string, string> = {
    input: text,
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
  return translatedText;
}

/**
 * One line of text, tried on the preferred model first and on Sarvam-Translate after.
 * A line is sent on its own: short inputs are what the translate endpoint handles best.
 */
async function translateLine(
  text: string,
  data: TranslateInput,
): Promise<{ translatedText: string; model: TranslateModel }> {
  const preferred = modelForLanguage(data.targetLanguageCode);
  const models: TranslateModel[] =
    preferred === "mayura:v1" ? ["mayura:v1", "sarvam-translate:v1"] : ["sarvam-translate:v1"];

  let lastError: unknown;
  for (const model of models) {
    try {
      const translatedText = await translateWithModel(model, text, data);
      return { translatedText, model };
    } catch (cause) {
      lastError = cause;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Could not translate that text. Try again.");
}

export const translateText = createServerFn({ method: "POST" })
  .validator((input: unknown) => translateInput.parse(input))
  .handler(async ({ data }): Promise<{ translatedText: string; model: string }> => {
    // Translate line by line: the endpoint takes short text, and blank lines stay blank.
    const lines = data.text.split(/\r?\n/);
    const results = await Promise.all(
      lines.map(async (line) => {
        const trimmed = line.trim();
        if (!trimmed) return { translatedText: "", model: "" };
        return translateLine(trimmed, data);
      }),
    );

    const translatedText = results
      .map((result) => result.translatedText)
      .join("\n")
      .trim();
    if (!translatedText) throw new Error("Sarvam returned no translation. Try again.");

    const model =
      results.find((result) => result.model)?.model ?? modelForLanguage(data.targetLanguageCode);
    return { translatedText, model };
  });

/**
 * Split long lesson text into pieces the translate endpoint accepts.
 * Mayura's limit is 1,000 characters per request, so keep every piece under that.
 */
export function splitForTranslation(text: string, max = 900): string[] {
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
