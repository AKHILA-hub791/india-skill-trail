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
  ...over,
});

const COAST = look({ ground: "sand", water: true, scooter: false, fog: 0xd6ecf5 });
const HILLS = look({ trees: 9, bushes: 8, rickshaw: false, fog: 0xd7e6dc });
const DESERT = look({ ground: "sand", bushes: 2, trees: 2, scooter: false, fog: 0xf0e3c8 });
const PLAINS = look({ trees: 4, bushes: 4 });
const FOREST = look({ trees: 10, bushes: 9, rickshaw: false, scooter: false, fog: 0xd2e4d4 });

export const STREETS: Record<string, StreetLook> = {
  kashmir: HILLS,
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
  meghalaya: FOREST,
  jharkhand: PLAINS,
  odisha: COAST,
  chhattisgarh: FOREST,
  "andhra-pradesh": COAST,
  "tamil-nadu": COAST,
  kerala: COAST,
  karnataka: look({ trees: 6, bushes: 6 }),
  goa: COAST,
  telangana: look({ trees: 3, bushes: 3, rickshaw: true }),
  maharashtra: look({ trees: 3, bushes: 4 }),
  "madhya-pradesh": FOREST,
  gujarat: DESERT,
  rajasthan: DESERT,
};

export function streetLook(placeId: string): StreetLook {
  return STREETS[placeId] ?? look({});
}
