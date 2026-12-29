/**
 * Hand-drawn style landmark illustrations, one for each state's stamp — the
 * Taj Mahal, Hampi's stone chariot, the Konark wheel, the Golden Temple — drawn
 * as SVG paths on a 48 x 48 grid, ground line at y = 42.
 */

const C = (cx: number, cy: number, r: number): string =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

const LANDMARKS: Record<string, string[]> = {
  // Hazratbal Shrine — a white dome with a finial on the lake
  kashmir: [
    "M12 42V30h24v12",
    "M14 30c0-9 5-13 10-13s10 4 10 13",
    "M24 17v-6",
    "M21 11h6",
    "M20 42v-7a4 4 0 0 1 8 0v7",
    "M4 45h40",
  ],
  // Hadimba Temple — a tiered pagoda roof
  "himachal-pradesh": [
    "M8 42V34h32v8",
    "M6 34l8-8h20l8 8",
    "M12 26l6-8h12l6 8",
    "M18 18l6-8 6 8",
    "M21 42v-7h6v7",
  ],
  // Golden Temple — the dome over the water
  punjab: [
    "M10 42V28h28v14",
    "M16 28c0-7 4-11 8-11s8 4 8 11",
    "M24 17v-5",
    "M10 28V19h4v9",
    "M34 28V19h4v9",
    "M4 45h40",
    "M10 45h28",
  ],
  // Brahma Sarovar — the stepped tank
  haryana: [
    "M4 42h40",
    "M8 42V22h32v18",
    "M13 42V27h22v15",
    "M18 42V32h12v10",
    "M20 36h8",
    "M22 39h4",
  ],
  // Kedarnath — the stone temple with its flag
  uttarakhand: ["M12 42h24v-7H12z", "M16 35V19l8-8 8 8v16", "M24 11V5l6 2-6 2", "M21 42v-8h6v8"],
  // Taj Mahal — dome, minarets, arch
  "uttar-pradesh": [
    "M8 42h32",
    "M12 42V34h24v8",
    "M18 34c0-9 3-13 6-13s6 4 6 13",
    "M24 21v-5",
    "M12 34V20M36 34V20",
    "M10 20h4M34 20h4",
    "M22 42v-5a2 2 0 0 1 4 0v5",
  ],
  // Mahabodhi Temple — the tall tapered tower
  bihar: ["M14 42h20v-8H14z", "M18 34V16l6-5 6 5v18", "M18 28h12M18 22h12", "M22 42v-6h4v6"],
  // Rumtek Monastery — tiered roofs with prayer flags
  sikkim: [
    "M10 42V30h28v12",
    "M6 30l10-6h16l10 6",
    "M16 24l8-6 8 6",
    "M4 15l8 4M44 15l-8 4",
    "M20 42v-6h8v6",
  ],
  // Victoria Memorial — dome, angel and colonnade
  "west-bengal": [
    "M8 42h32V32H8z",
    "M16 32c0-8 4-12 8-12s8 4 8 12",
    "M24 20v-5",
    "M22 15l2-4 2 4",
    "M14 42v-8M20 42v-8M28 42v-8M34 42v-8",
  ],
  // Kamakhya Temple — the beehive dome
  assam: [
    "M12 42h24v-8H12z",
    "M14 34c0-11 4-17 10-17s10 6 10 17",
    "M24 17v-6",
    "M20 42v-6a4 4 0 0 1 8 0v6",
  ],
  // Tawang Monastery — the great building on its hill
  "arunachal-pradesh": [
    "M2 42c10-8 16-10 22-10s12 2 22 10",
    "M16 32V22h16v10",
    "M12 22l12-8 12 8",
    "M20 26h3v3h-3zM25 26h3v3h-3z",
  ],
  // Kohima War Cemetery — the obelisk with its cross
  nagaland: ["M12 42h24v-4H12z", "M19 38V15l5-6 5 6v23", "M24 15v-6M21 11h6"],
  // Kangla Fort — the gateway in the wall
  manipur: [
    "M6 42V26h36v16",
    "M18 42V32a6 6 0 0 1 12 0v10",
    "M6 26l3-4 3 4 3-4 3 4 3-4 3 4 3-4 3 4 3-4 3 4 3-4 3 4",
  ],
  // Solomon's Temple — the church with its steeple
  mizoram: [
    "M12 42V26h24v16",
    "M8 26l16-10 16 10",
    "M21 20l3-8 3 8",
    "M24 12V6M21 9h6",
    "M21 42v-8h6v8",
  ],
  // Ujjayanta Palace — dome over the colonnade
  tripura: [
    "M8 42h32v-8H8z",
    "M18 34c0-7 3-10 6-10s6 3 6 10",
    "M8 34V26h6v8M34 34V26h6v8",
    "M14 42v-6M20 42v-6M28 42v-6M34 42v-6",
  ],
  // Living Root Bridges — two arcs with rungs
  meghalaya: [
    "M6 30c6-13 30-13 36 0",
    "M6 35c6-13 30-13 36 0",
    "M12 30v5M18 26v5M24 25v5M30 26v5M36 30v5",
  ],
  // Baidyanath Temple — spire and flag
  jharkhand: ["M14 42h20v-8H14z", "M17 34V20l7-6 7 6v14", "M24 14V8l6 2-6 2", "M22 42v-6h4v6"],
  // Konark Sun Temple — the great wheel and the roof
  odisha: [
    C(24, 32, 10),
    "M24 22v20M14 32h20M17 25l14 14M31 25L17 39",
    "M8 42h32",
    "M10 42V36h28v6",
  ],
  // Chitrakote Falls — the horseshoe waterfall
  chhattisgarh: [
    "M6 42V10h8v32",
    "M34 42V10h8v32",
    "M14 13c4-4 16-4 20 0",
    "M18 18v20M24 18v20M30 18v20",
    "M4 42h40",
  ],
  // Tirumala Temple — the stepped gateway tower
  "andhra-pradesh": [
    "M14 42h20v-6H14z",
    "M16 36V28h16v8",
    "M18 28V22h12v6",
    "M21 22V16h6v6",
    "M21 42v-4h6v4",
  ],
  // Brihadeeswarar Temple — the stepped vimana
  "tamil-nadu": [
    "M10 42h28v-8H10z",
    "M14 34V20l10-9 10 9v14",
    "M14 30h20M14 25h20",
    "M19 11h10l-5-5z",
    "M22 42v-5h4v5",
  ],
  // Padmanabhaswamy Temple — the sloping Kerala roofs
  kerala: ["M12 42V34h24v8", "M8 34l16-11 16 11", "M18 24l6-7 6 7", "M21 42v-6h6v6"],
  // Hampi — the stone chariot on its wheels
  karnataka: [
    "M10 42h28",
    "M14 34h20v-8H14z",
    "M12 26l12-9 12 9",
    "M18 26v-6h12v6",
    C(18, 38, 4),
    C(30, 38, 4),
  ],
  // Basilica of Bom Jesus — the church facade
  goa: [
    "M14 42V20h20v22",
    "M12 20l12-9 12 9",
    "M24 11V5M21 8h6",
    "M21 42v-8h6v8",
    "M17 27h3v4h-3zM28 27h3v4h-3z",
  ],
  // Charminar — four minarets and the arches
  telangana: [
    "M10 42V26h28v16",
    "M17 42V34a3 3 0 0 1 6 0v8",
    "M25 42V34a3 3 0 0 1 6 0v8",
    "M10 26V12M38 26V12",
    "M8 12h4M36 12h4",
    "M24 22v-8",
    "M20 14h8",
  ],
  // Gateway of India — the great arch and its dome
  maharashtra: [
    "M8 42V22h32v20",
    "M18 42V30a6 6 0 0 1 12 0v12",
    "M20 22c0-4 2-7 4-7s4 3 4 7",
    "M8 22V15h4v7M36 22V15h4v7",
  ],
  // Khajuraho — the cluster of curved towers
  "madhya-pradesh": [
    "M10 42h28v-7H10z",
    "M14 35c0-9 2-13 4-15 2 2 4 6 4 15",
    "M20 35c0-11 3-16 4-18 1 2 4 7 4 18",
    "M26 35c0-9 2-13 4-15 2 2 4 6 4 15",
  ],
  // Rani ki Vav — the stepwell going down
  gujarat: [
    "M4 18h40",
    "M8 18l4 6h24l4-6",
    "M12 24l4 6h16l4-6",
    "M16 30l2 6h12l2-6",
    "M22 36h4v6h-4z",
  ],
  // Hawa Mahal — the many-windowed facade
  rajasthan: [
    "M8 42h32v-9H8z",
    "M11 33c0-4 2-6 5-6s5 2 5 6",
    "M22 33c0-6 3-9 6-9s6 3 6 9",
    "M34 33c0-4 2-6 4-6s4 2 4 6",
    "M14 40v-3M20 40v-3M28 40v-3M34 40v-3",
  ],
};

export function LandmarkIcon({
  placeId,
  className,
  size = 36,
}: {
  placeId: string;
  className?: string;
  /** Width and height in pixels — a nested SVG needs them, or it fills its parent. */
  size?: number;
}) {
  const paths = LANDMARKS[placeId];
  if (!paths) return null;
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths.map((d, index) => (
        <path key={index} d={d} />
      ))}
    </svg>
  );
}

/** The ids that have a drawing — used by the tests. */
export const LANDMARK_IDS = Object.keys(LANDMARKS);
