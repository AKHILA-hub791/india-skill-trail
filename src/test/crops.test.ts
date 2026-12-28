import { describe, expect, it } from "vitest";

import { CROPS, cropFor } from "@/data/crops";
import { PLACE_IDS } from "@/data/places";

describe("Farming — a crop for every state", () => {
  it("gives every place a crop of its own", () => {
    for (const placeId of PLACE_IDS) {
      expect(CROPS[placeId], `${placeId} has no crop`).toBeDefined();
    }
  });

  it("names the crop and gives it a colour and a height", () => {
    for (const placeId of PLACE_IDS) {
      const crop = cropFor(placeId);
      expect(crop.name.length).toBeGreaterThan(2);
      expect(crop.height).toBeGreaterThan(0.3);
      expect(typeof crop.colour).toBe("number");
    }
  });

  it("gives cotton and apples their own kind of field", () => {
    expect(cropFor("telangana").style).toBe("cotton");
    expect(cropFor("himachal-pradesh").style).toBe("orchard");
    expect(cropFor("kashmir").style).toBe("saffron");
    expect(cropFor("punjab").style).toBeUndefined();
  });

  it("falls back to rice for a place it does not know", () => {
    expect(cropFor("atlantis").name).toBe("Rice");
  });
});
