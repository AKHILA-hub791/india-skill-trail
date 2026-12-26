import type { SkillKey } from "@/lib/progress";

export type Lesson = {
  title: string;
  intro: string;
  /** Steps to try, or phrases for a language lesson. */
  points: string[];
  quiz: { question: string; options: string[]; answer: number };
};

export type Place = {
  id: string;
  name: string;
  /** State name as written in the map data. */
  state: string;
  tagline: string;
  skills: Record<SkillKey, Lesson>;
};

export const PLACES: Place[] = [
  {
    id: "kashmir",
    name: "Kashmir",
    state: "Jammu and Kashmir",
    tagline: "Saffron fields, snow passes and slow-cooked feasts.",
    skills: {
      cooking: {
        title: "Rogan Josh",
        intro:
          "A deep red lamb curry at the heart of the Kashmiri feast. Its colour comes from mild Kashmiri chillies, not from heat, and the meat is cooked slowly until it falls apart.",
        points: [
          "Brown the lamb in hot oil with whole spices: cardamom, cloves and cinnamon.",
          "Stir in Kashmiri chilli powder, fennel powder and dry ginger powder.",
          "Add whisked yogurt a spoon at a time so it does not split, then simmer on low heat for about an hour.",
        ],
        quiz: {
          question: "What gives rogan josh its red colour?",
          options: ["Tomatoes", "Mild Kashmiri chillies", "Beetroot"],
          answer: 1,
        },
      },
      language: {
        title: "Kashmiri (Koshur)",
        intro:
          "Kashmiri is spoken across the Kashmir valley and is written in both a Perso-Arabic script and Devanagari. Start with the phrases you would use at a doorway.",
        points: [
          "Aadab — a respectful hello",
          "Tohi chiv vaaray? — Are you well?",
          "Shukriya — Thank you",
        ],
        quiz: {
          question: "How do you ask someone if they are well?",
          options: ["Shukriya", "Aadab", "Tohi chiv vaaray?"],
          answer: 2,
        },
      },
      farming: {
        title: "Saffron of Pampore",
        intro:
          "The fields around Pampore turn purple each autumn when the saffron crocus blooms. Each flower holds just three red threads, which is why saffron is the costliest spice in the world.",
        points: [
          "Plant the corms (bulbs) in late summer in well-drained soil.",
          "Pick the flowers by hand at dawn in October and November, before the sun wilts them.",
          "Pull out the three red stigmas from each flower and dry them gently.",
        ],
        quiz: {
          question: "How many red saffron threads does one crocus flower give?",
          options: ["Three", "Twelve", "Thirty"],
          answer: 0,
        },
      },
      dance: {
        title: "Rouf",
        intro:
          "A spring and festival dance performed by women standing in two rows facing each other. The dancers link arms and sway to a sung poem rather than to instruments.",
        points: [
          "Stand in a row and place your arms across the shoulders or waists of your neighbours.",
          "Step forward together with a gentle sway, then step back — this footwork is called chakri.",
          "One row sings a line and the other row answers it.",
        ],
        quiz: {
          question: "How do rouf dancers stand?",
          options: ["In one large circle", "In two rows facing each other", "In pairs holding sticks"],
          answer: 1,
        },
      },
      fighting: {
        title: "Sqay",
        intro:
          "Kashmir's own sword art. Fighters train with a curved practice sword and a round shield, scoring points with clean strikes to the body.",
        points: [
          "Hold the practice sword in one hand and the shield, called a bargula, in the other.",
          "Learn the guard stance: feet apart, knees soft, shield in front of the chest.",
          "Practise strike and block pairs slowly before adding speed.",
        ],
        quiz: {
          question: "What is the shield used in sqay called?",
          options: ["Phari", "Urumi", "Bargula"],
          answer: 2,
        },
      },
    },
  },
  {
    id: "punjab",
    name: "Punjab",
    state: "Punjab",
    tagline: "Wheat fields, dhol beats and winter greens.",
    skills: {
      cooking: {
        title: "Sarson da Saag & Makki di Roti",
        intro:
          "The winter plate of Punjab: mustard greens cooked down for hours until creamy, eaten with a flatbread made from maize flour and a spoon of white butter.",
        points: [
          "Boil mustard greens with spinach and bathua until very soft, then mash them.",
          "Thicken with a little maize flour and finish with a tempering of ghee, garlic and ginger.",
          "Pat the maize dough flat between your palms — it has no gluten, so it cannot be rolled thin.",
        ],
        quiz: {
          question: "What flour is makki di roti made from?",
          options: ["Maize", "Wheat", "Rice"],
          answer: 0,
        },
      },
      language: {
        title: "Punjabi",
        intro:
          "Punjabi is a tonal language — the pitch of your voice can change a word's meaning. In India it is written in the Gurmukhi script.",
        points: [
          "Sat Sri Akal — a Sikh greeting, hello",
          "Ki haal hai? — How are you?",
          "Dhanvaad — Thank you",
        ],
        quiz: {
          question: "Which script is Punjabi written in within India?",
          options: ["Devanagari", "Gurmukhi", "Bengali"],
          answer: 1,
        },
      },
      farming: {
        title: "The Wheat Cycle",
        intro:
          "Punjab is one of India's great wheat bowls. Wheat is a rabi crop: it grows through the cool winter and turns gold in spring, in time for the Vaisakhi harvest festival.",
        points: [
          "Sow the seed in October and November once the monsoon crop is cleared.",
          "Irrigate at key stages — the first watering about three weeks after sowing matters most.",
          "Harvest in April when the ears are dry and golden.",
        ],
        quiz: {
          question: "When is wheat harvested in Punjab?",
          options: ["July", "December", "April"],
          answer: 2,
        },
      },
      dance: {
        title: "Bhangra",
        intro:
          "Born as a harvest celebration, bhangra is danced to the booming dhol drum. It is all shoulders, high knees and open arms.",
        points: [
          "Bounce on the balls of your feet in time with the dhol.",
          "Lift your arms wide and pump your shoulders up and down on each beat.",
          "Add a high knee lift on every second beat and keep your chest open.",
        ],
        quiz: {
          question: "Which drum drives bhangra?",
          options: ["Dhol", "Tabla", "Mridangam"],
          answer: 0,
        },
      },
      fighting: {
        title: "Gatka",
        intro:
          "The martial art of the Sikhs, practised with a wooden stick that stands in for a sword. Fighters move in constant circles so they are never a still target.",
        points: [
          "Hold the stick, called a soti, with a small shield, the phari, in the other hand.",
          "Learn the basic footwork: a four-step pattern that keeps you turning.",
          "Spin the stick in figure-eights to guard both sides of your body.",
        ],
        quiz: {
          question: "What is the gatka practice stick called?",
          options: ["Lathi", "Soti", "Thang"],
          answer: 1,
        },
      },
    },
  },
  {
    id: "uttar-pradesh",
    name: "Uttar Pradesh",
    state: "Uttar Pradesh",
    tagline: "Nawabi kitchens, kathak courts and mud wrestling pits.",
    skills: {
      cooking: {
        title: "Galouti Kebab",
        intro:
          "A kebab from Lucknow so soft it melts on the tongue. The story goes that it was created for an ageing nawab who could no longer chew.",
        points: [
          "Mince the meat several times until it is a smooth paste.",
          "Tenderise it with raw papaya paste and season with a blend of ground spices.",
          "Shape into small patties and cook gently in ghee on a flat pan — they are too soft for a skewer.",
        ],
        quiz: {
          question: "What makes galouti kebabs so tender?",
          options: ["Deep frying", "Lemon juice", "Raw papaya paste"],
          answer: 2,
        },
      },
      language: {
        title: "Hindi",
        intro:
          "Hindi is written in Devanagari, where a line runs along the top of each word. It has polite and casual forms — use 'aap' with people you respect.",
        points: [
          "Namaste — Hello",
          "Aap kaise hain? — How are you? (polite)",
          "Dhanyavaad — Thank you",
        ],
        quiz: {
          question: "Which word shows respect when speaking to someone?",
          options: ["Aap", "Tu", "Kaise"],
          answer: 0,
        },
      },
      farming: {
        title: "Sugarcane",
        intro:
          "Uttar Pradesh grows more sugarcane than any other Indian state. The crop is not grown from seed — farmers plant pieces of the cane itself.",
        points: [
          "Cut healthy cane into short pieces called setts, each with two or three buds.",
          "Lay the setts in furrows and cover them lightly with soil.",
          "Harvest after ten to twelve months, cutting close to the ground where the sugar is richest.",
        ],
        quiz: {
          question: "What do farmers plant to grow sugarcane?",
          options: ["Seeds", "Pieces of cane called setts", "Roots from old plants only"],
          answer: 1,
        },
      },
      dance: {
        title: "Kathak",
        intro:
          "Kathak comes from 'katha', a story. Dancers tell tales with their faces and hands while their feet, wrapped in ankle bells, beat out fast rhythms.",
        points: [
          "Tie on ghungroo (ankle bells) and stand tall with a straight back.",
          "Practise tatkar: flat-footed stamps counted in a cycle of sixteen beats.",
          "Add chakkars — quick spins on the heel, spotting one point to stay steady.",
        ],
        quiz: {
          question: "What are kathak's spins called?",
          options: ["Mudras", "Tatkar", "Chakkars"],
          answer: 2,
        },
      },
      fighting: {
        title: "Kushti (Pehlwani)",
        intro:
          "Traditional wrestling fought in a pit of soft earth inside a training ground called an akhara. Wrestlers live by a strict routine of exercise and diet.",
        points: [
          "Warm up with dand (flowing push-ups) and baithak (deep squats).",
          "Learn to grip: one hand behind the opponent's neck, one on the arm.",
          "Win by pinning both of your opponent's shoulders to the ground.",
        ],
        quiz: {
          question: "What is the wrestlers' training ground called?",
          options: ["Akhara", "Kalari", "Dojo"],
          answer: 0,
        },
      },
    },
  },
  {
    id: "west-bengal",
    name: "West Bengal",
    state: "West Bengal",
    tagline: "River fish, golden fibre and masked warriors.",
    skills: {
      cooking: {
        title: "Machher Jhol",
        intro:
          "A light, soupy fish curry eaten with rice in almost every Bengali home. Mustard oil gives it its sharp, unmistakable smell.",
        points: [
          "Rub the fish pieces with turmeric and salt, then fry them lightly in mustard oil.",
          "Temper the oil with nigella seeds and green chillies, add potato wedges and water.",
          "Slide the fish back in and simmer for a few minutes — the gravy should stay thin.",
        ],
        quiz: {
          question: "Which oil is traditional for machher jhol?",
          options: ["Coconut oil", "Mustard oil", "Sesame oil"],
          answer: 1,
        },
      },
      language: {
        title: "Bengali (Bangla)",
        intro:
          "Bengali is known for its soft, rounded sound — many 'a' sounds become 'o'. It is the language of Rabindranath Tagore's poetry.",
        points: [
          "Nomoshkar — Hello",
          "Kemon achho? — How are you?",
          "Dhonnobad — Thank you",
        ],
        quiz: {
          question: "What does 'Kemon achho?' mean?",
          options: ["Thank you", "What is your name?", "How are you?"],
          answer: 2,
        },
      },
      farming: {
        title: "Jute, the Golden Fibre",
        intro:
          "Jute grows tall in the hot, wet Bengal delta. Its shiny golden fibre becomes sacks, rope and mats, and it rots away harmlessly after use.",
        points: [
          "Sow before the monsoon; the stalks grow taller than a person in about four months.",
          "Cut the stalks and bundle them, then soak the bundles in still water — this is called retting.",
          "After two to three weeks, strip the loosened fibre from the stem by hand, wash and dry it.",
        ],
        quiz: {
          question: "What is soaking jute stalks in water called?",
          options: ["Retting", "Threshing", "Grafting"],
          answer: 0,
        },
      },
      dance: {
        title: "Purulia Chhau",
        intro:
          "A powerful masked dance from Purulia district with roots in martial training. Dancers leap and spin wearing large, bright masks of gods and demons.",
        points: [
          "Start with the basic stance: knees bent wide, weight low.",
          "Because the mask hides your face, tell the story with your whole body — shoulders, chest and legs.",
          "Practise the signature move: a jump that lands on the knees.",
        ],
        quiz: {
          question: "Why do Chhau dancers act with the whole body?",
          options: ["The stage is very large", "A mask hides the face", "They dance in the dark"],
          answer: 1,
        },
      },
      fighting: {
        title: "Lathi Khela",
        intro:
          "The Bengali art of fighting with a long bamboo staff. Once used to guard villages, it is now shown at festivals with dazzling spins.",
        points: [
          "Choose a bamboo staff about as tall as you are.",
          "Grip it with both hands shoulder-width apart for blocks and strikes.",
          "Learn the overhead spin, passing the staff from hand to hand without stopping.",
        ],
        quiz: {
          question: "What is a lathi made from?",
          options: ["Steel", "Cane sugar stalk", "Bamboo"],
          answer: 2,
        },
      },
    },
  },
  {
    id: "manipur",
    name: "Manipur",
    state: "Manipur",
    tagline: "Black rice, gliding dancers and sword and spear.",
    skills: {
      cooking: {
        title: "Eromba",
        intro:
          "A fiery mash that appears at almost every Manipuri meal. Boiled vegetables are crushed with chillies and ngari, a fermented fish that gives a deep savoury taste.",
        points: [
          "Boil potatoes and seasonal vegetables with dried red chillies until soft.",
          "Roast a small piece of ngari (fermented fish) over a flame.",
          "Mash everything together by hand and top with fresh herbs.",
        ],
        quiz: {
          question: "What is ngari?",
          options: ["Fermented fish", "A kind of chilli", "Black rice"],
          answer: 0,
        },
      },
      language: {
        title: "Meiteilon (Manipuri)",
        intro:
          "Meiteilon is the language of the Meitei people and has its own script, Meitei Mayek, which has been revived in schools.",
        points: [
          "Khurumjari — a respectful hello",
          "Nang kamdouri? — How are you?",
          "Thagatchari — Thank you",
        ],
        quiz: {
          question: "What is Manipur's own script called?",
          options: ["Gurmukhi", "Meitei Mayek", "Grantha"],
          answer: 1,
        },
      },
      farming: {
        title: "Chak-hao, Black Rice",
        intro:
          "Manipur's scented black rice turns deep purple when cooked and is saved for feasts and desserts. It carries a Geographical Indication tag that protects its name.",
        points: [
          "Raise seedlings in a nursery bed at the start of the rains.",
          "Transplant them into flooded valley fields by hand.",
          "Harvest late in the year — it is slow-growing and gives less grain than white rice, so it is prized.",
        ],
        quiz: {
          question: "What colour does chak-hao turn when cooked?",
          options: ["Bright yellow", "Pure white", "Deep purple"],
          answer: 2,
        },
      },
      dance: {
        title: "Manipuri Ras Leela",
        intro:
          "One of India's classical dances, known for soft, flowing movement with no sharp edges. Dancers seem to glide, wearing a stiff barrel-shaped skirt called a potloi.",
        points: [
          "Keep your knees slightly bent and your feet close to the floor — never stamp.",
          "Move your arms in slow circles, letting each movement melt into the next.",
          "Keep your face calm and gentle; expression is shown with restraint.",
        ],
        quiz: {
          question: "What is the barrel-shaped skirt called?",
          options: ["Potloi", "Ghagra", "Mundu"],
          answer: 0,
        },
      },
      fighting: {
        title: "Thang-Ta",
        intro:
          "The Manipuri art of the sword (thang) and spear (ta). It joins fighting skill with breathing and ritual movement.",
        points: [
          "Begin with footwork and breathing drills before touching a weapon.",
          "Practise sword patterns with a cane stick and a leather shield.",
          "Learn the spear forms, which use long sliding steps and sudden thrusts.",
        ],
        quiz: {
          question: "What does 'ta' mean in thang-ta?",
          options: ["Shield", "Spear", "Sword"],
          answer: 1,
        },
      },
    },
  },
  {
    id: "tamil-nadu",
    name: "Tamil Nadu",
    state: "Tamil Nadu",
    tagline: "Temple dance, delta paddy and the whirling staff.",
    skills: {
      cooking: {
        title: "Dosa",
        intro:
          "A thin, crisp crepe made from a batter of rice and black gram that ferments overnight. The fermenting gives dosa its light sour taste.",
        points: [
          "Soak rice and urad dal separately, grind them smooth and mix with salt.",
          "Leave the batter in a warm place overnight until it rises and bubbles.",
          "Spread a ladle of batter in a thin spiral on a hot griddle and cook until golden.",
        ],
        quiz: {
          question: "Why is dosa batter left overnight?",
          options: ["To cool down", "To dry out", "To ferment"],
          answer: 2,
        },
      },
      language: {
        title: "Tamil",
        intro:
          "Tamil is one of the world's oldest living languages, with literature going back more than two thousand years.",
        points: [
          "Vanakkam — Hello",
          "Eppadi irukkeenga? — How are you? (polite)",
          "Nandri — Thank you",
        ],
        quiz: {
          question: "How do you say thank you in Tamil?",
          options: ["Nandri", "Vanakkam", "Nanni"],
          answer: 0,
        },
      },
      farming: {
        title: "Paddy in the Kaveri Delta",
        intro:
          "The Kaveri delta around Thanjavur is called the rice bowl of Tamil Nadu. Canals built over many centuries spread the river's water across the fields.",
        points: [
          "Grow seedlings in a small nursery plot for about three to four weeks.",
          "Flood and plough the main field into soft mud, then transplant the seedlings in rows.",
          "Drain the field before harvest so the grain ripens and dries.",
        ],
        quiz: {
          question: "Which river feeds Tamil Nadu's rice bowl?",
          options: ["Ganga", "Kaveri", "Narmada"],
          answer: 1,
        },
      },
      dance: {
        title: "Bharatanatyam",
        intro:
          "A classical dance that grew in the temples of Tamil Nadu. It is built on strong lines, a low half-sitting stance and precise hand gestures.",
        points: [
          "Take aramandi: heels together, toes out, knees bent wide.",
          "Learn a few mudras (hand gestures) — pataka, the flat hand, comes first.",
          "Practise the first adavu: stamping each foot in rhythm while holding the stance.",
        ],
        quiz: {
          question: "What is the half-sitting stance called?",
          options: ["Chakkar", "Tatkar", "Aramandi"],
          answer: 2,
        },
      },
      fighting: {
        title: "Silambam",
        intro:
          "An ancient Tamil staff art. A long bamboo staff is spun so fast it hums, guarding the fighter on all sides.",
        points: [
          "Pick a staff that reaches your forehead when stood upright.",
          "Learn the footwork patterns first — they are the base of every strike.",
          "Practise the basic spins on each side of the body, then join them into one flow.",
        ],
        quiz: {
          question: "What weapon is silambam known for?",
          options: ["A bamboo staff", "A curved sword", "A spear"],
          answer: 0,
        },
      },
    },
  },
  {
    id: "kerala",
    name: "Kerala",
    state: "Kerala",
    tagline: "Backwater fields, painted faces and the oldest fighting art.",
    skills: {
      cooking: {
        title: "Appam",
        intro:
          "A bowl-shaped rice pancake with a soft, spongy centre and thin, lacy edges. It is eaten with a mild coconut-milk stew.",
        points: [
          "Grind soaked rice with grated coconut and let the batter ferment.",
          "Pour a ladle into a small curved pan called an appachatti.",
          "Swirl the pan once so the batter climbs the sides, cover and cook — do not flip it.",
        ],
        quiz: {
          question: "How do you get appam's lacy edge?",
          options: ["Flip it twice", "Swirl the pan so batter climbs the sides", "Press it with a spoon"],
          answer: 1,
        },
      },
      language: {
        title: "Malayalam",
        intro:
          "Malayalam's rounded script is one of the most recognisable in India — and its name reads the same forwards and backwards in English.",
        points: [
          "Namaskaram — Hello",
          "Sukhamano? — Are you well?",
          "Nanni — Thank you",
        ],
        quiz: {
          question: "How do you ask 'Are you well?' in Malayalam?",
          options: ["Nanni", "Namaskaram", "Sukhamano?"],
          answer: 2,
        },
      },
      farming: {
        title: "Farming Below Sea Level",
        intro:
          "In Kuttanad, farmers grow rice on land that lies below sea level — one of very few places on earth where this is done. Mud walls keep the backwaters out.",
        points: [
          "Build and repair the bunds (mud walls) that ring each field.",
          "Pump the water out to expose the fertile bed, then sow the rice.",
          "Let the water back in after harvest — the flooded fields are then used for fish and ducks.",
        ],
        quiz: {
          question: "What keeps the backwaters out of Kuttanad's fields?",
          options: ["Mud walls called bunds", "Concrete dams", "Rows of coconut trees"],
          answer: 0,
        },
      },
      dance: {
        title: "Kathakali",
        intro:
          "A dance-drama where the actors never speak. Painted faces, huge costumes and tiny movements of the eyes tell stories from the epics.",
        points: [
          "Train the eyes: move them side to side, up and down and in circles without moving the head.",
          "Learn the face colours — a green face (pacha) marks a noble hero.",
          "Stand on the outer edges of your feet with knees bent wide, the basic stance.",
        ],
        quiz: {
          question: "What does a green face mean in kathakali?",
          options: ["A demon", "A noble hero", "A hunter"],
          answer: 1,
        },
      },
      fighting: {
        title: "Kalaripayattu",
        intro:
          "Often called one of the oldest martial arts still practised. Training happens in a kalari, a sunken earth-floored arena, and begins with the body long before any weapon.",
        points: [
          "Start with meypayattu: flowing sequences of kicks, lunges and animal postures.",
          "Move on to wooden weapons — first the long staff, then the short stick.",
          "Only then train with metal: sword and shield.",
        ],
        quiz: {
          question: "Where is kalaripayattu practised?",
          options: ["In an akhara", "On a raised stage", "In a kalari"],
          answer: 2,
        },
      },
    },
  },
  {
    id: "maharashtra",
    name: "Maharashtra",
    state: "Maharashtra",
    tagline: "Sweet flatbreads, mango orchards and Maratha steel.",
    skills: {
      cooking: {
        title: "Puran Poli",
        intro:
          "A festive sweet flatbread. Soft dough is wrapped around a filling of chana dal and jaggery, rolled thin and roasted with ghee.",
        points: [
          "Cook chana dal until soft, then cook it down with jaggery, cardamom and nutmeg — this is the puran.",
          "Wrap a ball of puran inside a ball of soft dough and seal it.",
          "Roll gently so the filling does not burst out, and roast on a griddle with ghee.",
        ],
        quiz: {
          question: "What is the filling of puran poli made from?",
          options: ["Chana dal and jaggery", "Coconut and sugar", "Potato and peas"],
          answer: 0,
        },
      },
      language: {
        title: "Marathi",
        intro:
          "Marathi is written in Devanagari, like Hindi, but has its own sounds and a long tradition of poetry by saints such as Tukaram.",
        points: [
          "Namaskar — Hello",
          "Kase aahat? — How are you? (polite)",
          "Dhanyavaad — Thank you",
        ],
        quiz: {
          question: "How do you politely ask 'How are you?' in Marathi?",
          options: ["Kemon achho?", "Kase aahat?", "Ki haal hai?"],
          answer: 1,
        },
      },
      farming: {
        title: "Hapus (Alphonso) Mango",
        intro:
          "The Konkan coast around Ratnagiri is famous for the Alphonso mango, locally called hapus. The trees are grown by grafting, not from seed, so every fruit keeps the same taste.",
        points: [
          "Join a cutting from a good Alphonso tree onto a young seedling — this is grafting.",
          "Plant on a well-drained slope; the red laterite soil of Konkan suits it.",
          "Harvest by hand from April to June, with a short stem left on each fruit.",
        ],
        quiz: {
          question: "How are Alphonso mango trees grown?",
          options: ["From seed", "From root cuttings", "By grafting"],
          answer: 2,
        },
      },
      dance: {
        title: "Lavani",
        intro:
          "A fast, playful folk dance performed to the beat of the dholki drum. Dancers wear a nine-yard saree and tell their story with quick footwork and expression.",
        points: [
          "Listen for the dholki — its rapid beat sets your pace.",
          "Practise quick, small steps with ankle bells, keeping the upper body upright.",
          "Use your eyes and eyebrows; lavani is as much acting as dancing.",
        ],
        quiz: {
          question: "Which drum sets the beat for lavani?",
          options: ["Dholki", "Dhol", "Chenda"],
          answer: 0,
        },
      },
      fighting: {
        title: "Mardani Khel",
        intro:
          "The weapon art of the Marathas, kept alive around Kolhapur. It is known for the patta, a long straight sword with a gauntlet that covers the hand and forearm.",
        points: [
          "Begin with the lathi (staff) to learn footwork and spinning.",
          "Train low, quick movements suited to hill country.",
          "Advance to the patta, swinging it in wide arcs from the shoulder.",
        ],
        quiz: {
          question: "What is a patta?",
          options: ["A leather shield", "A sword with a built-in gauntlet", "A short spear"],
          answer: 1,
        },
      },
    },
  },
];

export const PLACE_IDS = PLACES.map((place) => place.id);
