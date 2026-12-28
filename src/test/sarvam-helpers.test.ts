import { describe, expect, it } from "vitest";

import { pronunciationScore } from "@/lib/audio";
import { DUBBING_TARGET_CODES, toDocumentCode } from "@/lib/languages";

describe("toDocumentCode", () => {
  it("maps Odia to the or-IN code the document and dubbing APIs use", () => {
    expect(toDocumentCode("od-IN")).toBe("or-IN");
    expect(toDocumentCode("hi-IN")).toBe("hi-IN");
  });

  it("every dubbing target code is one the dubbing API accepts", () => {
    for (const code of ["hi-IN", "ta-IN", "te-IN", "bn-IN", "or-IN", "as-IN"]) {
      expect(DUBBING_TARGET_CODES.has(toDocumentCode(code))).toBe(true);
    }
    expect(DUBBING_TARGET_CODES.has("ur-IN")).toBe(false);
  });
});

describe("pronunciationScore", () => {
  it("scores a perfect match as 1", () => {
    expect(pronunciationScore("Namaste", "namaste")).toBe(1);
  });

  it("ignores punctuation and case", () => {
    expect(pronunciationScore("Aap kaise hain?", "aap kaise hain")).toBe(1);
  });

  it("gives partial credit when a word is missing", () => {
    expect(pronunciationScore("Aap kaise hain?", "aap hain")).toBeCloseTo(2 / 3, 5);
  });

  it("scores unrelated speech as 0", () => {
    expect(pronunciationScore("Dhanyavaad", "good morning")).toBe(0);
    expect(pronunciationScore("Dhanyavaad", "")).toBe(0);
  });
});

describe("needsTransliteration", () => {
  it("asks to transliterate romanized Indian phrases", async () => {
    const { needsTransliteration } = await import("@/lib/bulbul");
    expect(needsTransliteration("Namaskaram", "te-IN")).toBe(true);
    expect(needsTransliteration("Aap kaise hain?", "hi-IN")).toBe(true);
  });

  it("leaves text alone when it is already in an Indian script or is English", async () => {
    const { needsTransliteration } = await import("@/lib/bulbul");
    expect(needsTransliteration("నమస్కారం", "te-IN")).toBe(false);
    expect(needsTransliteration("Hello", "en-IN")).toBe(false);
  });
});

describe("place language voices", () => {
  it("speaks each language lesson in its own language where Bulbul has one", async () => {
    const { phrasebookLanguage } = await import("@/lib/bulbul");
    expect(phrasebookLanguage("kerala")).toBe("ml-IN");
    expect(phrasebookLanguage("karnataka")).toBe("kn-IN");
    expect(phrasebookLanguage("gujarat")).toBe("gu-IN");
    expect(phrasebookLanguage("maharashtra")).toBe("mr-IN");
    expect(phrasebookLanguage("odisha")).toBe("od-IN");
    expect(phrasebookLanguage("punjab")).toBe("pa-IN");
  });

  it("falls back to English where Bulbul has no voice for the language", async () => {
    const { phrasebookLanguage } = await import("@/lib/bulbul");
    expect(phrasebookLanguage("kashmir")).toBe("en-IN");
    expect(phrasebookLanguage("meghalaya")).toBe("en-IN");
  });
});
