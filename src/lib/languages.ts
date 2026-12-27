/**
 * The Indian languages Bharat Quest can translate into.
 *
 * Codes follow the text translation API (Mayura / Sarvam-Translate), where Odia is
 * `od-IN`. Document translation and dubbing use `or-IN` for Odia, so those two
 * helpers map the code before calling them.
 */

export type TranslationLanguage = {
  code: string;
  label: string;
  /** Mayura covers these 11 languages; the rest need Sarvam-Translate. */
  mayura: boolean;
};

export const TRANSLATION_LANGUAGES: TranslationLanguage[] = [
  { code: "hi-IN", label: "Hindi", mayura: true },
  { code: "bn-IN", label: "Bengali", mayura: true },
  { code: "gu-IN", label: "Gujarati", mayura: true },
  { code: "kn-IN", label: "Kannada", mayura: true },
  { code: "ml-IN", label: "Malayalam", mayura: true },
  { code: "mr-IN", label: "Marathi", mayura: true },
  { code: "od-IN", label: "Odia", mayura: true },
  { code: "pa-IN", label: "Punjabi", mayura: true },
  { code: "ta-IN", label: "Tamil", mayura: true },
  { code: "te-IN", label: "Telugu", mayura: true },
  { code: "en-IN", label: "English", mayura: true },
  { code: "as-IN", label: "Assamese", mayura: false },
  { code: "brx-IN", label: "Bodo", mayura: false },
  { code: "doi-IN", label: "Dogri", mayura: false },
  { code: "kok-IN", label: "Konkani", mayura: false },
  { code: "ks-IN", label: "Kashmiri", mayura: false },
  { code: "mai-IN", label: "Maithili", mayura: false },
  { code: "mni-IN", label: "Manipuri", mayura: false },
  { code: "ne-IN", label: "Nepali", mayura: false },
  { code: "sa-IN", label: "Sanskrit", mayura: false },
  { code: "sat-IN", label: "Santali", mayura: false },
  { code: "sd-IN", label: "Sindhi", mayura: false },
  { code: "ur-IN", label: "Urdu", mayura: false },
];

export function languageLabel(code: string): string {
  return TRANSLATION_LANGUAGES.find((language) => language.code === code)?.label ?? code;
}

/** Document translation and dubbing spell Odia `or-IN`. */
export function toDocumentCode(code: string): string {
  return code === "od-IN" ? "or-IN" : code;
}

/** The languages the Dubbing API can dub into. */
export const DUBBING_TARGET_CODES = new Set([
  "en-IN",
  "hi-IN",
  "bn-IN",
  "gu-IN",
  "kn-IN",
  "ml-IN",
  "mr-IN",
  "or-IN",
  "pa-IN",
  "ta-IN",
  "te-IN",
  "as-IN",
]);
