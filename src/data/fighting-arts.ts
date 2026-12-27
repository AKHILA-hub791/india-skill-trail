/**
 * One entry per fighting art on the trail: what the fighter carries, what the
 * moves are called, and the colour of the akhada mat. The 3D fight reads this
 * so Gatka is played with a wooden stick, Sqay with a sword and shield, Kushti
 * with bare hands, and so on.
 */

export type FightWeapon = "bare" | "stick" | "sword";

export type FightingArt = {
  /** What the fighter holds. */
  weapon: FightWeapon;
  /** Names of the three moves, shown on the buttons. */
  strike: string;
  sweep: string;
  guard: string;
  /** Colour of the mat. */
  mat: number;
  /** One line under the arena. */
  note: string;
};

const DEFAULT_ART: FightingArt = {
  weapon: "bare",
  strike: "Strike",
  sweep: "Low kick",
  guard: "Block",
  mat: 0xc98f5c,
  note: "Bare hands on the akhada mat.",
};

export const FIGHTING_ARTS: Record<string, FightingArt> = {
  Sqay: {
    weapon: "sword",
    strike: "Sword cut",
    sweep: "Low cut",
    guard: "Shield up",
    mat: 0xc48a58,
    note: "Sqay is played with a sword (tora) and a shield (bargula).",
  },
  Gatka: {
    weapon: "stick",
    strike: "Stick strike",
    sweep: "Low swing",
    guard: "Stick guard",
    mat: 0xc98f5c,
    note: "Gatka is played with a wooden soti that stands in for a sword.",
  },
  "Kushti (Pehlwani)": {
    weapon: "bare",
    strike: "Grapple",
    sweep: "Low hold",
    guard: "Block",
    mat: 0xb9824f,
    note: "Kushti is bare-hand wrestling in a mud pit.",
  },
  "Lathi Khela": {
    weapon: "stick",
    strike: "Lathi strike",
    sweep: "Low sweep",
    guard: "Lathi guard",
    mat: 0xc98f5c,
    note: "Lathi Khela is played with a long bamboo lathi.",
  },
  "Thang-Ta": {
    weapon: "sword",
    strike: "Sword cut",
    sweep: "Low cut",
    guard: "Shield up",
    mat: 0xbb8453,
    note: "Thang-Ta pairs a sword (thang) with a spear (ta).",
  },
  Silambam: {
    weapon: "stick",
    strike: "Staff strike",
    sweep: "Low sweep",
    guard: "Staff guard",
    mat: 0xc98f5c,
    note: "Silambam is played with a long bamboo staff.",
  },
  Kalaripayattu: {
    weapon: "sword",
    strike: "Sword cut",
    sweep: "Low kick",
    guard: "Shield block",
    mat: 0xbf8a55,
    note: "Kalaripayattu trains the sword, the shield and the empty hand.",
  },
  "Mardani Khel": {
    weapon: "sword",
    strike: "Patta cut",
    sweep: "Low cut",
    guard: "Shield up",
    mat: 0xc48a58,
    note: "Mardani Khel uses the patta (gauntlet sword) and vita.",
  },
  "Pari-Khanda": {
    weapon: "sword",
    strike: "Khanjar cut",
    sweep: "Low cut",
    guard: "Shield up",
    mat: 0xc08a5a,
    note: "Pari-Khanda is the shield-and-sword art of Bihar.",
  },
  Khomlainai: {
    weapon: "bare",
    strike: "Grapple",
    sweep: "Low hold",
    guard: "Block",
    mat: 0xb9824f,
    note: "Khomlainai is bare-hand wrestling.",
  },
  "Aki Kiti": {
    weapon: "bare",
    strike: "High kick",
    sweep: "Low kick",
    guard: "Block",
    mat: 0xc98f5c,
    note: "Aki Kiti is the Sumi Naga kick-fighting art — only the feet strike.",
  },
  Inbuan: {
    weapon: "bare",
    strike: "Belt hold",
    sweep: "Low pull",
    guard: "Block",
    mat: 0xb9824f,
    note: "Inbuan is Mizo belt wrestling — no kicking, no bending the knee.",
  },
  "Paika Akhada": {
    weapon: "bare",
    strike: "Paika strike",
    sweep: "Low sweep",
    guard: "Guard",
    mat: 0xc48a58,
    note: "Paika Akhada trains the empty hand, the sword and the shield.",
  },
  "Kathi Samu": {
    weapon: "sword",
    strike: "Kathi cut",
    sweep: "Low cut",
    guard: "Guard",
    mat: 0xbf8a55,
    note: "Kathi Samu is played with the kathi (sword) and a stick.",
  },
  "Garadi Kusti": {
    weapon: "bare",
    strike: "Throw",
    sweep: "Low hold",
    guard: "Block",
    mat: 0xb9824f,
    note: "Garadi Kusti is traditional wrestling.",
  },
  "Karra Samu": {
    weapon: "stick",
    strike: "Karra strike",
    sweep: "Low sweep",
    guard: "Karra guard",
    mat: 0xc98f5c,
    note: "Karra Samu is played with the karra (stick).",
  },
  Chholiya: {
    weapon: "sword",
    strike: "Sword cut",
    sweep: "Low cut",
    guard: "Shield up",
    mat: 0xbb8453,
    note: "Chholiya is a sword-and-shield dance of the Kumaon hills.",
  },
};

export function fightingArt(name: string): FightingArt {
  return FIGHTING_ARTS[name] ?? DEFAULT_ART;
}
