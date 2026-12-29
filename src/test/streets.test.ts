import { describe, expect, it } from "vitest";

import { PLACES } from "@/data/places";
import { STREETS, streetLook } from "@/data/streets";

describe("Each state's street", () => {
  it("has a look of its own", () => {
    for (const place of PLACES) {
      expect(STREETS[place.id], place.id).toBeDefined();
    }
  });

  it("gives the coast sand and water, and the hills more trees", () => {
    expect(streetLook("kerala").ground).toBe("sand");
    expect(streetLook("kerala").water).toBe(true);
    expect(streetLook("rajasthan").ground).toBe("sand");
    expect(streetLook("rajasthan").water).toBe(false);
    expect(streetLook("himachal-pradesh").trees).toBeGreaterThan(streetLook("punjab").trees);
    expect(streetLook("meghalaya").trees).toBeGreaterThan(5);
  });

  it("falls back to the plain look for an unknown place", () => {
    expect(streetLook("atlantis").ground).toBe("grass");
  });
});
