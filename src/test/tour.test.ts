import { describe, expect, it } from "vitest";

import { TOUR_STEPS } from "@/components/TourGuide";

describe("Welcome and tour guide", () => {
  it("has a handful of tour steps, each with a title, a line and a hint", () => {
    expect(TOUR_STEPS.length).toBeGreaterThanOrEqual(5);
    for (const step of TOUR_STEPS) {
      expect(step.title.length).toBeGreaterThan(4);
      expect(step.body.length).toBeGreaterThan(30);
      expect(step.hint.length).toBeGreaterThan(10);
    }
  });

  it("starts with a welcome step and ends by pointing at the Guru", () => {
    expect(TOUR_STEPS[0]?.title).toContain("Welcome");
    expect(TOUR_STEPS[TOUR_STEPS.length - 1]?.body).toContain("Guru");
  });
});

describe("Guide tips", () => {
  it("has a line from the guide for every skill", async () => {
    const { GUIDE_TIPS } = await import("@/lib/guide-tips");
    const { SKILL_KEYS } = await import("@/lib/progress");
    for (const key of SKILL_KEYS) {
      expect(GUIDE_TIPS[key].length, key).toBeGreaterThan(30);
    }
  });
});
