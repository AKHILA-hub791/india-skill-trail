import { useState } from "react";
import { Languages, Loader2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TRANSLATION_LANGUAGES, languageLabel } from "@/lib/languages";
import { splitForTranslation, translateText } from "@/lib/translate";

const TARGETS = TRANSLATION_LANGUAGES.filter((language) => language.code !== "en-IN");

/**
 * "Read this lesson in…" — translates the lesson's intro and points with Sarvam
 * Mayura (11 languages) or Sarvam-Translate (all 23).
 */
export function TranslateLesson({ text }: { text: string }) {
  const [languageCode, setLanguageCode] = useState("hi-IN");
  const [translated, setTranslated] = useState<string | null>(null);
  const [translatedIn, setTranslatedIn] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function translate() {
    setBusy(true);
    setError(null);
    setTranslated(null);
    try {
      const pieces = splitForTranslation(text);
      const out: string[] = [];
      for (const piece of pieces) {
        const { translatedText } = await translateText({
          data: { text: piece, targetLanguageCode: languageCode, sourceLanguageCode: "en-IN" },
        });
        out.push(translatedText);
      }
      setTranslated(out.join("\n\n"));
      setTranslatedIn(languageCode);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not translate the lesson.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Languages className="size-4 text-primary" />
        <label
          htmlFor="lesson-language"
          className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground"
        >
          Read in another language
        </label>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <select
          id="lesson-language"
          value={languageCode}
          onChange={(event) => setLanguageCode(event.target.value)}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        >
          {TARGETS.map((language) => (
            <option key={language.code} value={language.code}>
              {language.label}
            </option>
          ))}
        </select>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => void translate()}
          disabled={busy}
        >
          {busy ? <Loader2 className="animate-spin" /> : <Languages />}
          Translate
        </Button>
        {translated && (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => {
              setTranslated(null);
              setTranslatedIn(null);
            }}
          >
            <X />
            Hide
          </Button>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      )}

      {translated && (
        <div className="mt-3 rounded-lg bg-accent/40 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            {translatedIn ? languageLabel(translatedIn) : ""}
          </p>
          <p className="mt-2 whitespace-pre-wrap leading-relaxed">{translated}</p>
        </div>
      )}
    </section>
  );
}
