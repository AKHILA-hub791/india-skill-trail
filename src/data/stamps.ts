/**
 * The passport stamp for each state: one landmark that stands for the place.
 * You earn a state's stamp when all six of its skills are learned.
 */

export type Stamp = {
  /** The landmark printed on the stamp. */
  monument: string;
  /** Where it is, as a traveller would say it. */
  at: string;
};

export const STAMPS: Record<string, Stamp> = {
  kashmir: { monument: "Hazratbal Shrine", at: "Srinagar" },
  "himachal-pradesh": { monument: "Hadimba Temple", at: "Manali" },
  punjab: { monument: "Golden Temple", at: "Amritsar" },
  haryana: { monument: "Brahma Sarovar", at: "Kurukshetra" },
  uttarakhand: { monument: "Kedarnath Temple", at: "Kedarnath" },
  "uttar-pradesh": { monument: "Taj Mahal", at: "Agra" },
  bihar: { monument: "Mahabodhi Temple", at: "Bodh Gaya" },
  sikkim: { monument: "Rumtek Monastery", at: "Gangtok" },
  "west-bengal": { monument: "Victoria Memorial", at: "Kolkata" },
  assam: { monument: "Kamakhya Temple", at: "Guwahati" },
  "arunachal-pradesh": { monument: "Tawang Monastery", at: "Tawang" },
  nagaland: { monument: "Kohima War Cemetery", at: "Kohima" },
  manipur: { monument: "Kangla Fort", at: "Imphal" },
  mizoram: { monument: "Solomon's Temple", at: "Aizawl" },
  tripura: { monument: "Ujjayanta Palace", at: "Agartala" },
  meghalaya: { monument: "Living Root Bridges", at: "Cherrapunji" },
  jharkhand: { monument: "Baidyanath Temple", at: "Deoghar" },
  odisha: { monument: "Konark Sun Temple", at: "Konark" },
  chhattisgarh: { monument: "Chitrakote Falls", at: "Bastar" },
  "andhra-pradesh": { monument: "Tirumala Temple", at: "Tirupati" },
  "tamil-nadu": { monument: "Brihadeeswarar Temple", at: "Thanjavur" },
  kerala: { monument: "Padmanabhaswamy Temple", at: "Thiruvananthapuram" },
  karnataka: { monument: "Hampi", at: "Vijayanagara" },
  goa: { monument: "Basilica of Bom Jesus", at: "Old Goa" },
  telangana: { monument: "Charminar", at: "Hyderabad" },
  maharashtra: { monument: "Gateway of India", at: "Mumbai" },
  "madhya-pradesh": { monument: "Khajuraho Temples", at: "Khajuraho" },
  gujarat: { monument: "Rani ki Vav", at: "Patan" },
  rajasthan: { monument: "Hawa Mahal", at: "Jaipur" },
};

export function stampFor(placeId: string): Stamp | null {
  return STAMPS[placeId] ?? null;
}
