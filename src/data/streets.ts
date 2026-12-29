/**
 * The look of each state's language street: what ground it stands on, whether
 * there is water at the edge, and which of the street props are there. Kerala's
 * corner is sand and water; Himachal's is grass and trees; Rajasthan's is sand
 * and few bushes.
 */

export type StreetLook = {
  ground: "grass" | "sand";
  /** A strip of water behind the street — the sea or a backwater. */
  water: boolean;
  shop: boolean;
  stall: boolean;
  rickshaw: boolean;
  scooter: boolean;
  bench: boolean;
  lamps: boolean;
  trees: number;
  bushes: number;
  /** Fog colour, as a hex number. */
  fog: number;
  /** Sky tint multiplied over the HDRI, and how bright the sun is. */
  skyTint: number;
  sunPower: number;
  /** The shop on the left of the street instead of the middle. */
  mirror: boolean;
};

const look = (over: Partial<StreetLook>): StreetLook => ({
  ground: "grass",
  water: false,
  shop: true,
  stall: true,
  rickshaw: true,
  scooter: true,
  bench: true,
  lamps: true,
  trees: 5,
  bushes: 6,
  fog: 0xcfe6f2,
  skyTint: 0xffffff,
  sunPower: 2.4,
  mirror: false,
  ...over,
});

const COAST = look({
  ground: "sand",
  water: true,
  scooter: false,
  fog: 0xd6ecf5,
  skyTint: 0xdff2ff,
  sunPower: 2.8,
});
const HILLS = look({
  trees: 9,
  bushes: 8,
  rickshaw: false,
  fog: 0xc9dcd6,
  skyTint: 0xe4f0ff,
  sunPower: 2.1,
  mirror: true,
});
const DESERT = look({
  ground: "sand",
  bushes: 2,
  trees: 2,
  scooter: false,
  fog: 0xf2e2bf,
  skyTint: 0xffe9c2,
  sunPower: 3.1,
});
const PLAINS = look({ trees: 4, bushes: 4 });
const FOREST = look({
  trees: 10,
  bushes: 9,
  rickshaw: false,
  scooter: false,
  fog: 0xc4dcc6,
  skyTint: 0xdcf0dc,
  sunPower: 1.9,
  mirror: true,
});

export const STREETS: Record<string, StreetLook> = {
  kashmir: look({ ...HILLS, skyTint: 0xe8f2ff, fog: 0xdbe7f5, sunPower: 1.7 }),
  "himachal-pradesh": HILLS,
  punjab: PLAINS,
  haryana: PLAINS,
  uttarakhand: HILLS,
  "uttar-pradesh": look({ trees: 3, bushes: 3 }),
  bihar: PLAINS,
  sikkim: HILLS,
  "west-bengal": look({ trees: 4, bushes: 5, scooter: false }),
  assam: FOREST,
  "arunachal-pradesh": FOREST,
  nagaland: FOREST,
  manipur: FOREST,
  mizoram: FOREST,
  tripura: FOREST,
  meghalaya: look({ ...FOREST, fog: 0xbcd3cf, sunPower: 1.6 }),
  jharkhand: PLAINS,
  odisha: COAST,
  chhattisgarh: FOREST,
  "andhra-pradesh": COAST,
  "tamil-nadu": COAST,
  kerala: look({ ...COAST, skyTint: 0xd6f5ee, fog: 0xcdeee6, sunPower: 3 }),
  karnataka: look({ trees: 6, bushes: 6 }),
  goa: look({ ...COAST, skyTint: 0xffe6d6, fog: 0xf0dfd2, sunPower: 2.2 }),
  telangana: look({ trees: 3, bushes: 3, rickshaw: true }),
  maharashtra: look({ trees: 3, bushes: 4 }),
  "madhya-pradesh": FOREST,
  gujarat: DESERT,
  rajasthan: look({ ...DESERT, skyTint: 0xffdfae, sunPower: 3.4 }),
};

export function streetLook(placeId: string): StreetLook {
  return STREETS[placeId] ?? look({});
}
