import { describe, expect, it } from "vitest";

import { buildRounds } from "@/components/language3d/LanguageStreet";

const PHRASES = [
  { phrase: "Namaskaram", meaning: "Hello" },
  { phrase: "Meeru ela unnaru?", meaning: "How are you?" },
  { phrase: "Dhanyavaadalu", meaning: "Thank you" },
  { phrase: "Avunu", meaning: "Yes" },
  { phrase: "Kaadu", meaning: "No" },
];

describe("The language street", () => {
  it("builds three rounds, each with its answer among the options", () => {
    const rounds = buildRounds(PHRASES);
    expect(rounds.length).toBe(3);
    for (const round of rounds) {
      expect(round.options.some((option) => option.phrase === round.answer.phrase)).toBe(true);
      expect(round.options.length).toBe(3);
      expect(new Set(round.options.map((option) => option.phrase)).size).toBe(3);
      expect(round.prompt).toBe(round.answer.meaning);
    }
  });

  it("needs at least a few phrases to make rounds", () => {
    expect(buildRounds([]).length).toBe(0);
  });
});
