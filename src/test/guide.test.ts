import { describe, expect, it } from "vitest";

import { GUIDE_HIDDEN_KEY } from "@/components/guide3d/GuideCompanion";

describe("The 3D guide", () => {
  it("remembers whether the traveller hid the guide", () => {
    expect(GUIDE_HIDDEN_KEY).toBe("bharat-quest-guide-hidden");
  });
});
