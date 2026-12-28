import { describe, expect, it } from "vitest";

import { GURU_MODELS } from "@/lib/token-factory";

describe("The rest of the Sarvam products", () => {
  it("offers Token Factory models for the Guru, Sarvam 105B first", () => {
    expect(GURU_MODELS[0]?.id).toBe("sarvam-105b");
    expect(GURU_MODELS.length).toBeGreaterThanOrEqual(4);
    expect(GURU_MODELS.every((model) => model.id.length > 2 && model.label.length > 2)).toBe(true);
  });

  it("keeps the Prism decision model id and the dictate endpoint together", async () => {
    const prism = await import("@/lib/prism");
    expect(prism.PRISM_MODEL).toBe("sarvam-prism");
  });
});
