import { describe, expect, it } from "vitest";

import { PLACES } from "@/data/places";
import { STAMPS, stampFor } from "@/data/stamps";

describe("Passport stamps", () => {
  it("gives every state a landmark stamp", () => {
    for (const place of PLACES) {
      const stamp = stampFor(place.id);
      expect(stamp, place.id).not.toBeNull();
      expect(stamp?.monument.length ?? 0).toBeGreaterThan(2);
      expect(stamp?.at.length ?? 0).toBeGreaterThan(2);
    }
  });

  it("does not use the same landmark twice", () => {
    const monuments = Object.values(STAMPS).map((stamp) => stamp.monument);
    expect(new Set(monuments).size).toBe(monuments.length);
  });
});
