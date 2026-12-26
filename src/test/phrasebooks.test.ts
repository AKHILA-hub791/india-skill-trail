import { describe, expect, it } from "vitest";

import { PHRASEBOOK_PLACE_IDS, phrasebookFor } from "@/data/phrasebooks";
import { PLACE_IDS } from "@/data/places";

describe("language phrasebooks", () => {
  it.each(PHRASEBOOK_PLACE_IDS)("%s has 50 phrases, each with a meaning", (placeId) => {
    const groups = phrasebookFor(placeId) ?? [];
    const phrases = groups.flatMap((group) => group.phrases);
    expect(phrases).toHaveLength(50);
    for (const { phrase, meaning } of phrases) {
      expect(phrase).not.toBe("");
      expect(meaning).not.toBe("");
    }
  });

  it("only belongs to places on the trail", () => {
    for (const placeId of PHRASEBOOK_PLACE_IDS) expect(PLACE_IDS).toContain(placeId);
  });
});
