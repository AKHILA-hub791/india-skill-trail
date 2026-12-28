/** The crop a state is known for — what grows in its 3D field. */
export type Crop = {
  name: string;
  /** Set on crops that grow their own kind of field (cotton field, apple orchard). */
  style?: "cotton" | "orchard" | "saffron";
  /** Colour of the stalk when it is ripe. */
  colour: number;
  /** Colour of the grain / fruit head. */
  grain: number;
  /** Height of the plant, in metres. */
  height: number;
};

const crop = (
  name: string,
  colour: number,
  grain: number,
  height: number,
  style?: "cotton" | "orchard" | "saffron",
): Crop => ({
  name,
  colour,
  grain,
  height,
  ...(style ? { style } : {}),
});

export const CROPS: Record<string, Crop> = {
  kashmir: crop("Saffron", 0x4f7a3a, 0x8a5fc8, 0.35, "saffron"),
  "himachal-pradesh": crop("Apples", 0x4f8a3d, 0xd0342c, 1.2, "orchard"),
  punjab: crop("Wheat", 0xc9a227, 0xe8c547, 1.1),
  haryana: crop("Basmati rice", 0x6f9e5a, 0xe8d9a0, 1),
  uttarakhand: crop("Mandua millet", 0x7a9e4a, 0xd8c27a, 0.9),
  "uttar-pradesh": crop("Sugarcane", 0x5f8f3e, 0x9ac46a, 2.2),
  bihar: crop("Rice", 0x6f9e5a, 0xe8d9a0, 1),
  sikkim: crop("Large cardamom", 0x3f6b3a, 0x7a5a2a, 1.2),
  "west-bengal": crop("Rice", 0x6f9e5a, 0xe8d9a0, 1),
  assam: crop("Tea", 0x2f6b3a, 0x8fc46a, 1.1),
  "arunachal-pradesh": crop("Hill rice", 0x6f9e5a, 0xe8d9a0, 1),
  nagaland: crop("King chilli", 0x3f7a3a, 0xd0342c, 0.8),
  manipur: crop("Rice", 0x6f9e5a, 0xe8d9a0, 1),
  mizoram: crop("Ginger", 0x4f8a3d, 0xc9a227, 0.7),
  tripura: crop("Pineapple", 0x3f7a3a, 0xe0a020, 0.8),
  meghalaya: crop("Khasi mandarin", 0x3f7a3a, 0xe07a2c, 1.2),
  jharkhand: crop("Rice", 0x6f9e5a, 0xe8d9a0, 1),
  odisha: crop("Rice", 0x6f9e5a, 0xe8d9a0, 1),
  chhattisgarh: crop("Rice", 0x6f9e5a, 0xe8d9a0, 1),
  "andhra-pradesh": crop("Rice", 0x6f9e5a, 0xe8d9a0, 1),
  telangana: crop("Cotton", 0x7a9e4a, 0xf2efe4, 1.1, "cotton"),
  karnataka: crop("Coffee", 0x2f6b3a, 0xc0392b, 1.3),
  goa: crop("Coconut", 0x3f7a3a, 0x8a5a2b, 2),
  maharashtra: crop("Sugarcane", 0x5f8f3e, 0x9ac46a, 2.2),
  "madhya-pradesh": crop("Wheat", 0xc9a227, 0xe8c547, 1.1),
  gujarat: crop("Groundnut", 0x7a9e4a, 0xc9a227, 0.7),
  rajasthan: crop("Bajra", 0x9e9e4a, 0xd8c27a, 1.2),
  "tamil-nadu": crop("Rice", 0x6f9e5a, 0xe8d9a0, 1),
  kerala: crop("Kuttanad rice", 0x6f9e5a, 0xe8d9a0, 1),
};

const DEFAULT_CROP = crop("Rice", 0x6f9e5a, 0xe8d9a0, 1);

export function cropFor(placeId: string): Crop {
  return CROPS[placeId] ?? DEFAULT_CROP;
}
