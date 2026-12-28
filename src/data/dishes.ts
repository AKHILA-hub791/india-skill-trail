/**
 * Five authentic dishes for each state on the trail, for the 3D cooking game.
 *
 * A dish is a name and four things that go into the pot — the oil, the main
 * ingredient, the spice and the finishing touch — turned into ingredients and
 * steps by makeDish(). Kashmir's Rogan Josh is written out in full because it
 * has more ingredients than the rest.
 */

export type IngredientLook = "oil" | "chunks" | "powder" | "bowl" | "spices";

export type DishIngredient = {
  id: string;
  label: string;
  /** How much of it goes in, as a recipe would say it: "2 tbsp", "1 tsp", "500 g". */
  amount: string;
  /** Short name for the label over the item in the 3D scene. */
  short: string;
  look: IngredientLook;
  color: number;
};

export type DishStep = {
  id: string;
  title: string;
  /** Ingredient ids that must go into the pot for this step. */
  needs: string[];
  stir?: boolean;
  simmerSeconds?: number;
};

export type Dish = {
  id: string;
  name: string;
  ingredients: DishIngredient[];
  steps: DishStep[];
};

type DishSeed = [name: string, main: string, spice: string, extra: string];

function shortName(label: string): string {
  if (label.length <= 16) return label;
  const words = label.split(" ");
  const two = words.slice(0, 2).join(" ");
  return two.length <= 18 ? two : `${two.slice(0, 15)}…`;
}

function mainColor(label: string): number {
  const text = label.toLowerCase();
  if (/lamb|mutton|chicken|pork|beef|duck|keema|mince/.test(text)) return 0x8a3d2b;
  if (/fish|prawn|hilsa/.test(text)) return 0xc98f6b;
  if (/paneer|cheese|khoya|chenna/.test(text)) return 0xf2e6c8;
  if (/potato|aloo|kachri/.test(text)) return 0xc9a24a;
  if (/rice|poha|flour|atta|maida|besan|dal|dough|batter/.test(text)) return 0xe3d3a8;
  if (/brinjal|baingan|tomato/.test(text)) return 0x8e4b6b;
  if (/spinach|greens|saag|haak|leaves|bathua|gundruk/.test(text)) return 0x4f7d2a;
  return 0x6f9b3a;
}

function spiceColor(label: string): number {
  const text = label.toLowerCase();
  if (/chilli|mirch|masala|pepper/.test(text)) return 0xc22a1a;
  if (/turmeric|haldi/.test(text)) return 0xd9a441;
  if (/cardamom|fennel|saunf|cumin|jeera|elaichi/.test(text)) return 0x9fbf5a;
  if (/mustard|sarso/.test(text)) return 0xd7c04a;
  return 0xb5651d;
}

function extraColor(label: string): number {
  const text = label.toLowerCase();
  if (/curd|yogurt|cream|milk|dahi/.test(text)) return 0xfbf8f1;
  if (/jaggery|sugar|gur|honey/.test(text)) return 0xc98a3a;
  if (/coconut|nariyal/.test(text)) return 0xf4f1e6;
  if (/tamarind|imli|kokum|vinegar/.test(text)) return 0x6b3b2a;
  return 0xd9a441;
}

/** Turn a dish seed into a playable dish: four ingredients, five steps. */
function makeDish(placeId: string, index: number, seed: DishSeed): Dish {
  const [name, main, spice, extra] = seed;

  const ingredients: DishIngredient[] = [
    {
      id: "oil",
      label: "Mustard oil",
      amount: "2 tbsp",
      short: "Oil",
      look: "oil",
      color: 0xd9a21b,
    },
    {
      id: "spice",
      label: spice,
      amount: "1 tsp",
      short: shortName(spice),
      look: "powder",
      color: spiceColor(spice),
    },
    {
      id: "salt",
      label: "Salt",
      amount: "1 tsp",
      short: "Salt",
      look: "powder",
      color: 0xf2f0ea,
    },
    {
      id: "turmeric",
      label: "Turmeric powder",
      amount: "½ tsp",
      short: "Turmeric",
      look: "powder",
      color: 0xd9a441,
    },
    {
      id: "main",
      label: main,
      amount: "500 g",
      short: shortName(main),
      look: "chunks",
      color: mainColor(main),
    },
    {
      id: "extra",
      label: extra,
      amount: "2 tbsp",
      short: shortName(extra),
      look: "bowl",
      color: extraColor(extra),
    },
  ];

  const steps: DishStep[] = [
    { id: "gas", title: "Turn the stove knob to light the gas", needs: [] },
    { id: "oil", title: "Pour 2 tbsp mustard oil into the pan", needs: ["oil"] },
    {
      id: "spice",
      title: `Add 1 tsp ${spice.toLowerCase()} and fry till fragrant`,
      needs: ["spice"],
    },
    {
      id: "salt",
      title: "Add 1 tsp salt and ½ tsp turmeric powder",
      needs: ["salt", "turmeric"],
    },
    {
      id: "main",
      title: `Add 500 g ${main.toLowerCase()} and mix well`,
      needs: ["main"],
      stir: true,
    },
    {
      id: "finish",
      title: `Add 2 tbsp ${extra.toLowerCase()}, turn the flame down to low and simmer`,
      needs: ["extra"],
      simmerSeconds: 6,
    },
  ];

  return {
    id: `${placeId}-${index}`,
    name,
    ingredients,
    steps,
  };
}

/** Kashmir's Rogan Josh, written out in full with all its spices. */
const ROGAN_JOSH: Dish = {
  id: "kashmir-rogan-josh",
  name: "Rogan Josh",
  ingredients: [
    {
      id: "oil",
      label: "Mustard oil",
      amount: "4 tbsp",
      short: "Mustard oil",
      look: "oil",
      color: 0xd9a21b,
    },
    {
      id: "lamb",
      label: "Lamb pieces",
      amount: "750 g",
      short: "Lamb",
      look: "chunks",
      color: 0x8a3d2b,
    },
    {
      id: "spices",
      label: "Whole spices",
      amount: "1 tbsp",
      short: "Whole spices",
      look: "spices",
      color: 0x6b4a2f,
    },
    {
      id: "chilli",
      label: "Kashmiri chilli powder",
      amount: "2 tsp",
      short: "Chilli powder",
      look: "powder",
      color: 0xc22a1a,
    },
    {
      id: "fennel",
      label: "Fennel powder",
      amount: "1 tsp",
      short: "Fennel powder",
      look: "powder",
      color: 0xa9b86a,
    },
    {
      id: "ginger",
      label: "Dry ginger powder",
      amount: "½ tsp",
      short: "Ginger powder",
      look: "powder",
      color: 0xc79a5b,
    },
    {
      id: "salt",
      label: "Salt",
      amount: "1 tsp",
      short: "Salt",
      look: "powder",
      color: 0xf2f0ea,
    },
    {
      id: "turmeric",
      label: "Turmeric powder",
      amount: "½ tsp",
      short: "Turmeric",
      look: "powder",
      color: 0xd9a441,
    },
    {
      id: "yogurt",
      label: "Whisked yogurt",
      amount: "1 cup",
      short: "Whisked yogurt",
      look: "bowl",
      color: 0xfbf8f1,
    },
  ],
  steps: [
    { id: "gas", title: "Turn the stove knob to light the gas", needs: [] },
    {
      id: "brown",
      title: "Heat the oil, then brown the lamb with the whole spices",
      needs: ["oil", "lamb", "spices"],
    },
    {
      id: "powders",
      title:
        "Stir in 2 tsp Kashmiri chilli, 1 tsp fennel, ½ tsp dry ginger, ½ tsp turmeric and 1 tsp salt",
      needs: ["chilli", "fennel", "ginger", "salt", "turmeric"],
    },
    {
      id: "yogurt",
      title: "Add the whisked yogurt a spoon at a time, then stir",
      needs: ["yogurt"],
      stir: true,
    },
    {
      id: "simmer",
      title: "Turn the flame down to low and simmer for about an hour",
      needs: [],
      simmerSeconds: 6,
    },
  ],
};

/** Four more Kashmiri dishes; Rogan Josh is added first. */
const KASHMIR_SEEDS: DishSeed[] = [
  ["Yakhni", "Mutton pieces", "Fennel powder", "Whisked yogurt"],
  ["Dum Aloo", "Baby potatoes", "Kashmiri chilli", "Whisked curd"],
  ["Haak Saag", "Collard greens", "Asafoetida", "Mustard oil"],
  ["Phirni", "Rice", "Cardamom", "Milk"],
];

const DISH_SEEDS: Record<string, DishSeed[]> = {
  kashmir: KASHMIR_SEEDS,
  punjab: [
    ["Sarson da Saag", "Mustard greens", "Ginger", "Makki flour"],
    ["Makki di Roti", "Maize flour", "Salt", "White butter"],
    ["Butter Chicken", "Chicken", "Garam masala", "Cream"],
    ["Chole Bhature", "Chickpeas", "Chole masala", "Whisked curd"],
    ["Amritsari Kulcha", "Wheat flour", "Potato", "Butter"],
  ],
  "uttar-pradesh": [
    ["Awadhi Biryani", "Mutton pieces", "Saffron", "Fried onion"],
    ["Tunday Kababi", "Minced mutton", "Papaya paste", "Kewra water"],
    ["Bedmi Puri", "Urad dal", "Fennel seeds", "Wheat flour"],
    ["Malaiyo", "Milk", "Saffron", "Rose water"],
    ["Baingan ka Bharta", "Brinjal", "Onion", "Tomato"],
  ],
  "west-bengal": [
    ["Shorshe Ilish", "Hilsa fish", "Mustard paste", "Green chilli"],
    ["Aloo Posto", "Potato", "Poppy seeds", "Mustard oil"],
    ["Kosha Mangsho", "Mutton pieces", "Garam masala", "Onion"],
    ["Cholar Dal", "Chana dal", "Ginger", "Coconut"],
    ["Sandesh", "Chenna", "Sugar", "Cardamom"],
  ],
  manipur: [
    ["Eromba", "Fish", "Ngari", "King chilli"],
    ["Ooti", "Lentils", "Baking soda", "Mustard oil"],
    ["Singju", "Mixed vegetables", "Ngari", "Chilli powder"],
    ["Chak-Hao Kheer", "Black rice", "Milk", "Sugar"],
    ["Nga Thongba", "Fish", "Peas", "Onion"],
  ],
  "tamil-nadu": [
    ["Chettinad Chicken", "Chicken", "Chettinad masala", "Coconut"],
    ["Sambar", "Toor dal", "Sambar powder", "Tamarind"],
    ["Rasam", "Tomato", "Rasam powder", "Curry leaves"],
    ["Ven Pongal", "Rice", "Black pepper", "Moong dal"],
    ["Masala Dosa", "Rice batter", "Potato masala", "Ghee"],
  ],
  kerala: [
    ["Kerala Fish Curry", "Fish", "Coconut milk", "Kudampuli"],
    ["Appam", "Rice batter", "Coconut milk", "Sugar"],
    ["Avial", "Mixed vegetables", "Coconut", "Whisked curd"],
    ["Puttu", "Rice flour", "Coconut", "Water"],
    ["Semiya Payasam", "Vermicelli", "Cardamom", "Milk"],
  ],
  maharashtra: [
    ["Vada Pav", "Potato", "Besan", "Pav"],
    ["Misal Pav", "Sprouts", "Misal masala", "Farsan"],
    ["Puran Poli", "Chana dal", "Cardamom", "Jaggery"],
    ["Ukadiche Modak", "Rice flour", "Coconut", "Jaggery"],
    ["Sabudana Khichdi", "Sabudana", "Peanuts", "Potato"],
  ],
  "himachal-pradesh": [
    ["Chana Madra", "Chickpeas", "Ghee", "Whisked yogurt"],
    ["Siddu", "Wheat flour", "Walnut", "Yeast"],
    ["Dham", "Rice", "Dal", "Whisked yogurt"],
    ["Babru", "Wheat flour", "Urad dal", "Tamarind"],
    ["Tudkiya Bhath", "Rice", "Lentils", "Potato"],
  ],
  bihar: [
    ["Litti Chokha", "Sattu", "Wheat flour", "Ghee"],
    ["Sattu Paratha", "Sattu", "Onion", "Wheat flour"],
    ["Thekua", "Wheat flour", "Jaggery", "Ghee"],
    ["Dal Pitha", "Rice flour", "Dal", "Green chilli"],
    ["Khaja", "Wheat flour", "Jaggery", "Ghee"],
  ],
  assam: [
    ["Masor Tenga", "Fish", "Tomato", "Lemon"],
    ["Duck Curry", "Duck", "Black pepper", "Ash gourd"],
    ["Til Pitha", "Rice flour", "Sesame", "Jaggery"],
    ["Khar", "Raw papaya", "Pulse", "Mustard oil"],
    ["Xaak Bhaji", "Greens", "Garlic", "Green chilli"],
  ],
  nagaland: [
    ["Smoked Pork", "Pork", "Bamboo shoot", "King chilli"],
    ["Galho", "Rice", "Mixed vegetables", "Pork"],
    ["Axone Chicken", "Chicken", "Axone", "Chilli"],
    ["Zutho", "Rice", "Water", "Starter"],
    ["Naga Fish Curry", "Fish", "Chilli", "Ginger"],
  ],
  mizoram: [
    ["Bai", "Mixed vegetables", "Pork", "Chilli"],
    ["Vawksa Rep", "Pork", "Chilli", "Ginger"],
    ["Sanpiau", "Rice", "Chicken", "Ginger"],
    ["Chhum Han", "Mixed vegetables", "Chilli", "Water"],
    ["Misa Mach", "Prawn", "Bamboo shoot", "Chilli"],
  ],
  odisha: [
    ["Dalma", "Dal", "Mixed vegetables", "Panch phoran"],
    ["Chhena Poda", "Chenna", "Sugar", "Cardamom"],
    ["Machha Besara", "Fish", "Mustard paste", "Turmeric"],
    ["Pakhala", "Rice", "Water", "Whisked curd"],
    ["Chakuli Pitha", "Rice flour", "Coconut", "Jaggery"],
  ],
  "andhra-pradesh": [
    ["Gongura Pachadi", "Sorrel leaves", "Chilli", "Garlic"],
    ["Pulihora", "Rice", "Tamarind", "Peanuts"],
    ["Pesarattu", "Moong dal", "Ginger", "Green chilli"],
    ["Chicken Pulusu", "Chicken", "Tamarind", "Onion"],
    ["Bobbatlu", "Wheat flour", "Chana dal", "Jaggery"],
  ],
  karnataka: [
    ["Bisi Bele Bath", "Rice", "Sambar masala", "Toor dal"],
    ["Mysore Pak", "Besan", "Ghee", "Sugar"],
    ["Ragi Mudde", "Ragi flour", "Water", "Salt"],
    ["Neer Dosa", "Rice", "Coconut", "Salt"],
    ["Coorg Pandi Curry", "Pork", "Kachampuli", "Black pepper"],
  ],
  telangana: [
    ["Hyderabadi Biryani", "Rice", "Saffron", "Mutton pieces"],
    ["Haleem", "Wheat", "Ghee", "Mutton pieces"],
    ["Mirchi ka Salan", "Chilli", "Peanuts", "Tamarind"],
    ["Sarva Pindi", "Rice flour", "Chana dal", "Sesame"],
    ["Qubani ka Meetha", "Apricots", "Sugar", "Cream"],
  ],
  haryana: [
    ["Bajra Khichdi", "Bajra", "Ghee", "Moong dal"],
    ["Bathua Raita", "Bathua", "Cumin", "Whisked curd"],
    ["Kachri ki Sabzi", "Kachri", "Chilli", "Whisked yogurt"],
    ["Churma", "Wheat", "Ghee", "Jaggery"],
    ["Meethe Chawal", "Rice", "Saffron", "Jaggery"],
  ],
  uttarakhand: [
    ["Kafuli", "Spinach", "Fenugreek", "Whisked curd"],
    ["Aloo ke Gutke", "Potato", "Jakhiya", "Chilli"],
    ["Bhatt ki Churkani", "Black soybeans", "Rice flour", "Ghee"],
    ["Chainsoo", "Urad dal", "Garlic", "Chilli"],
    ["Bal Mithai", "Khoya", "Sugar", "Poppy seeds"],
  ],
  sikkim: [
    ["Momo", "Wheat flour", "Pork", "Onion"],
    ["Thukpa", "Noodles", "Mixed vegetables", "Ginger"],
    ["Gundruk", "Fermented greens", "Chilli", "Tomato"],
    ["Phagshapa", "Pork", "Radish", "Chilli"],
    ["Sel Roti", "Rice flour", "Sugar", "Ghee"],
  ],
  "arunachal-pradesh": [
    ["Apong", "Rice", "Starter", "Water"],
    ["Pika Pila", "Pork", "Bamboo shoot", "Chilli"],
    ["Bamboo Shoot Curry", "Bamboo shoot", "Pork", "King chilli"],
    ["Marua Roti", "Millet flour", "Water", "Salt"],
    ["Lukter", "Dried beef", "Chilli", "Ginger"],
  ],
  tripura: [
    ["Mui Borok", "Fish", "Berma", "Chilli"],
    ["Chakhwi", "Pork", "Bamboo shoot", "Papaya"],
    ["Wahan Mosdeng", "Pork", "Onion", "Chilli"],
    ["Kosoi Bwtwi", "Beans", "Garlic", "Chilli"],
    ["Gonda", "Pork", "Mixed vegetables", "Chilli"],
  ],
  meghalaya: [
    ["Jadoh", "Rice", "Pork", "Turmeric"],
    ["Dohkhlieh", "Pork", "Onion", "Chilli"],
    ["Pumaloi", "Rice flour", "Water", "Salt"],
    ["Nakham Bitchi", "Fish", "Chilli", "Water"],
    ["Tungrymbai", "Soybean", "Pork", "Bamboo shoot"],
  ],
  jharkhand: [
    ["Litti", "Sattu", "Wheat flour", "Ghee"],
    ["Rugra", "Mushroom", "Onion", "Chilli"],
    ["Handia", "Rice", "Water", "Starter"],
    ["Chilka Roti", "Rice flour", "Chana dal", "Chilli"],
    ["Dhuska", "Rice flour", "Chana dal", "Chilli"],
  ],
  chhattisgarh: [
    ["Chila", "Rice flour", "Urad dal", "Salt"],
    ["Fara", "Rice flour", "Chana dal", "Chilli"],
    ["Aamat", "Mixed vegetables", "Bamboo shoot", "Chilli"],
    ["Muthia", "Rice flour", "Spinach", "Ghee"],
    ["Angakar Roti", "Rice flour", "Jaggery", "Ghee"],
  ],
  goa: [
    ["Goan Fish Curry", "Fish", "Coconut", "Kokum"],
    ["Pork Vindaloo", "Pork", "Vinegar", "Chilli"],
    ["Chicken Xacuti", "Chicken", "Coconut", "Spice paste"],
    ["Bebinca", "Coconut milk", "Egg", "Sugar"],
    ["Sannas", "Rice", "Coconut", "Jaggery"],
  ],
  "madhya-pradesh": [
    ["Poha", "Flattened rice", "Onion", "Sev"],
    ["Bhutte ka Kees", "Corn", "Milk", "Mustard seeds"],
    ["Dal Bafla", "Dal", "Wheat flour", "Ghee"],
    ["Bhopali Seekh", "Minced mutton", "Papaya paste", "Spices"],
    ["Mawa Bati", "Khoya", "Wheat flour", "Sugar"],
  ],
  gujarat: [
    ["Dhokla", "Besan", "Whisked curd", "Eno"],
    ["Undhiyu", "Mixed vegetables", "Muthiya", "Oil"],
    ["Thepla", "Wheat flour", "Fenugreek", "Whisked curd"],
    ["Handvo", "Rice", "Dal", "Bottle gourd"],
    ["Shrikhand", "Whisked curd", "Sugar", "Saffron"],
  ],
  rajasthan: [
    ["Dal Baati Churma", "Dal", "Wheat flour", "Ghee"],
    ["Laal Maas", "Mutton pieces", "Mathania chilli", "Garlic"],
    ["Gatte ki Sabzi", "Besan", "Whisked curd", "Spices"],
    ["Ker Sangri", "Ker", "Sangri", "Oil"],
    ["Ghewar", "Wheat flour", "Ghee", "Sugar"],
  ],
};

/** All five dishes of a place, in order; the first is the place's famous dish. */
export function dishesForPlace(placeId: string): Dish[] {
  if (placeId === "kashmir") {
    const rest = (DISH_SEEDS["kashmir"] ?? []).map((seed, index) =>
      makeDish(placeId, index + 1, seed),
    );
    return [ROGAN_JOSH, ...rest];
  }
  return (DISH_SEEDS[placeId] ?? []).map((seed, index) => makeDish(placeId, index, seed));
}

export { ROGAN_JOSH };
