import { describe, expect, it } from "vitest";

import { LANDMARK_IDS } from "@/components/landmarks";
import { PLACES } from "@/data/places";

describe("Landmark drawings", () => {
  it("draws a landmark for every state", () => {
    for (const place of PLACES) {
      expect(LANDMARK_IDS, place.id).toContain(place.id);
    }
    expect(LANDMARK_IDS.length).toBe(PLACES.length);
  });
});
