import type { SkillKey } from "@/lib/progress";

export type Lesson = {
  title: string;
  intro: string;
  /** Set on a place's fifth skill when it is a traditional sport or game rather than a fighting art. */
  kind?: "sport";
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
  /** Every skill except reading, whose lesson is built from src/data/books.ts. */
  skills: Record<Exclude<SkillKey, "reading">, Lesson>;
};

const ALL_PLACES: Place[] = [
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
          options: [
            "In one large circle",
            "In two rows facing each other",
            "In pairs holding sticks",
          ],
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
        points: ["Nomoshkar — Hello", "Kemon achho? — How are you?", "Dhonnobad — Thank you"],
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
          options: [
            "Flip it twice",
            "Swirl the pan so batter climbs the sides",
            "Press it with a spoon",
          ],
          answer: 1,
        },
      },
      language: {
        title: "Malayalam",
        intro:
          "Malayalam's rounded script is one of the most recognisable in India — and its name reads the same forwards and backwards in English.",
        points: ["Namaskaram — Hello", "Sukhamano? — Are you well?", "Nanni — Thank you"],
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
  {
    id: "himachal-pradesh",
    name: "Himachal Pradesh",
    state: "Himachal Pradesh",
    tagline: "Apple slopes, chain dances and archers in the hills.",
    skills: {
      cooking: {
        title: "Madra",
        intro:
          "The star dish of the dham, a festive Himachali meal served on leaf plates. Chickpeas are simmered slowly in a thick yogurt gravy with ghee and whole spices — and no onion or garlic.",
        points: [
          "Soak chickpeas overnight and boil them until soft.",
          "Heat ghee with cardamom, cloves and cinnamon, then stir in whisked yogurt on low heat, without stopping, so it does not split.",
          "Add the chickpeas and cook until the ghee rises to the top.",
        ],
        quiz: {
          question: "What is the gravy of madra made from?",
          options: ["Tomato", "Yogurt", "Coconut milk"],
          answer: 1,
        },
      },
      language: {
        title: "Pahari (Kangri)",
        intro:
          "'Pahari' means 'of the hills', and the speech changes from valley to valley — Kangri, Mandeali, Kullui and more. These hill languages were once written in a script called Takri.",
        points: [
          "Namaskar — Hello",
          "Tusaan kiyaan aa? — How are you? (Kangri)",
          "Dhanyavaad — Thank you",
        ],
        quiz: {
          question: "Which old script was used for the Pahari languages?",
          options: ["Takri", "Gurmukhi", "Grantha"],
          answer: 0,
        },
      },
      farming: {
        title: "Apple Orchards",
        intro:
          "Apples changed the hills of Shimla and Kullu in the last century. The trees need a long, cold winter to rest — without enough chill they will not flower properly in spring.",
        points: [
          "Prune the bare trees in winter to open them up to light.",
          "Protect the spring blossom — bees must be able to visit the flowers for fruit to set.",
          "Pick by hand from late summer into autumn, twisting each apple so its stalk stays on.",
        ],
        quiz: {
          question: "Why do apple trees need a cold winter?",
          options: [
            "To kill the roots",
            "To make the fruit red",
            "To rest so they flower in spring",
          ],
          answer: 2,
        },
      },
      dance: {
        title: "Nati",
        intro:
          "The dance of every Himachali fair. Dancers link up in a long chain that curls around the ground, starting slow and gathering speed as the drums and pipes build.",
        points: [
          "Join the line and hold hands or link arms with the dancers beside you.",
          "Step forward, close, step back and sway — everyone moves as one.",
          "Follow the leader at the head of the chain as the tempo rises.",
        ],
        quiz: {
          question: "How do nati dancers move?",
          options: ["Alone in the centre", "In a linked chain", "In facing pairs with sticks"],
          answer: 1,
        },
      },
      fighting: {
        kind: "sport",
        title: "Thoda",
        intro:
          "A contest of archery played at the Baisakhi fairs. Two groups face each other with bows, dancing and taunting, and take turns shooting blunt arrows at their rivals' legs.",
        points: [
          "Learn to string and draw the wooden bow.",
          "Aim only below the knee — a hit anywhere higher is a foul.",
          "When you are the target, keep hopping and kicking your legs so the archer cannot fix an aim.",
        ],
        quiz: {
          question: "Where must a thoda arrow hit?",
          options: ["Below the knee", "On the shield", "On the chest"],
          answer: 0,
        },
      },
    },
  },
  {
    id: "bihar",
    name: "Bihar",
    state: "Bihar",
    tagline: "Coal-roasted litti, pond harvests and sword and shield.",
    skills: {
      cooking: {
        title: "Litti Chokha",
        intro:
          "Balls of wheat dough filled with spiced sattu and roasted over coals, eaten with chokha — a smoky mash of roasted brinjal, tomato and potato.",
        points: [
          "Mix sattu with carom seeds, chopped garlic, green chilli, lemon and a little mustard oil.",
          "Stuff the mix into balls of wheat dough and seal them well.",
          "Roast over embers, turning often, then dip in ghee before eating.",
        ],
        quiz: {
          question: "What is sattu?",
          options: ["Rice flour", "Dried milk", "Roasted gram flour"],
          answer: 2,
        },
      },
      language: {
        title: "Bhojpuri",
        intro:
          "Bhojpuri is spoken across western Bihar and has travelled far — to Mauritius, Fiji and the Caribbean — with people who left these plains long ago.",
        points: [
          "Pranaam — a respectful hello",
          "Ka haal ba? — How are you?",
          "Dhanyavaad — Thank you",
        ],
        quiz: {
          question: "What does 'Ka haal ba?' mean?",
          options: ["How are you?", "Where are you going?", "Thank you"],
          answer: 0,
        },
      },
      farming: {
        title: "Makhana, the Pond Crop",
        intro:
          "Most of India's makhana (fox nut) comes from the ponds of Mithila in north Bihar. The plant floats like a water lily and drops its seeds to the pond bed.",
        points: [
          "Let the prickly plant spread across a shallow pond through the summer.",
          "Dive or wade in and sweep the black seeds up from the mud at the bottom.",
          "Dry the seeds, roast them and crack them while hot so the white puff pops out.",
        ],
        quiz: {
          question: "Where is makhana grown?",
          options: ["On hill terraces", "In ponds", "In sandy desert soil"],
          answer: 1,
        },
      },
      dance: {
        title: "Jat-Jatin",
        intro:
          "A folk dance of Mithila performed on moonlit monsoon nights. Dancers pair up as the husband Jat and the wife Jatin and act out their quarrels and making up in song.",
        points: [
          "Pair up — one plays Jat, the other Jatin.",
          "Sing your line of the story, then answer your partner's line.",
          "Step and sway together between verses, acting out the teasing and the peace-making.",
        ],
        quiz: {
          question: "Who are Jat and Jatin in the dance?",
          options: ["Two rival kings", "A teacher and student", "A husband and wife"],
          answer: 2,
        },
      },
      fighting: {
        title: "Pari-Khanda",
        intro:
          "A fighting art of sword and shield that takes its name from both: 'pari' is the shield and 'khanda' the sword. Its steps and stances live on in the Chhau dance.",
        points: [
          "Hold the shield forward and the sword back, ready to strike.",
          "Drill the basic stances and the walks between them.",
          "Practise attack and defence in pairs, shield meeting sword.",
        ],
        quiz: {
          question: "What does 'pari' mean?",
          options: ["Shield", "Spear", "Arrow"],
          answer: 0,
        },
      },
    },
  },
  {
    id: "assam",
    name: "Assam",
    state: "Assam",
    tagline: "Tea gardens, spring drums and river fish.",
    skills: {
      cooking: {
        title: "Masor Tenga",
        intro:
          "A light, sour fish curry made to cool you down in the heat. 'Tenga' means sour — the tang comes from tomato, lemon or the elephant apple.",
        points: [
          "Rub fish pieces with turmeric and salt and fry them lightly in mustard oil.",
          "Crackle fenugreek seeds in the oil, then add your souring fruit and water.",
          "Simmer the fish briefly and finish with fresh coriander — keep the gravy thin.",
        ],
        quiz: {
          question: "What does 'tenga' mean?",
          options: ["Spicy", "Sour", "Sweet"],
          answer: 1,
        },
      },
      language: {
        title: "Assamese",
        intro:
          "Assamese shares its script with Bengali, with a couple of letters of its own, and has a soft 'x' sound — a breathy 'kh' — that few other Indian languages use.",
        points: ["Nomoskar — Hello", "Apuni kene ase? — How are you?", "Dhonyobad — Thank you"],
        quiz: {
          question: "How do you ask 'How are you?' in Assamese?",
          options: ["Kemiti achha?", "Sukhamano?", "Apuni kene ase?"],
          answer: 2,
        },
      },
      farming: {
        title: "Tea",
        intro:
          "The Brahmaputra valley grows some of the strongest, maltiest tea in the world. The bushes are kept waist-high so the pickers can reach the fresh tips.",
        points: [
          "Pluck only the tender tip of each shoot: two leaves and a bud.",
          "Prune the bushes in winter so they stay low and send out new shoots.",
          "Rush the picked leaf to the factory the same day to be withered, rolled and dried.",
        ],
        quiz: {
          question: "What does a tea picker pluck?",
          options: ["Two leaves and a bud", "Only the flowers", "The whole branch"],
          answer: 0,
        },
      },
      dance: {
        title: "Bihu",
        intro:
          "Danced in mid-April for Rongali Bihu, the Assamese new year and the start of the farming season. It is quick, joyful and driven by the dhol and the pepa, a pipe made from buffalo horn.",
        points: [
          "Keep your knees soft and your steps brisk.",
          "Sway the hips and flick the wrists with your hands near your waist.",
          "Lean forward and back with the beat as the drummers push the pace.",
        ],
        quiz: {
          question: "What is the pepa made from?",
          options: ["Bamboo", "Buffalo horn", "Brass"],
          answer: 1,
        },
      },
      fighting: {
        title: "Khomlainai",
        intro:
          "The traditional wrestling of the Bodo people. Each wrestler ties a cloth belt around the waist, and the fight is all about grip, balance and throwing.",
        points: [
          "Tie the cloth belt firmly around your waist.",
          "Take hold of your opponent's belt — this is your main grip.",
          "Use your hips and legs to unbalance and throw them to the ground.",
        ],
        quiz: {
          question: "Whose traditional wrestling is khomlainai?",
          options: ["The Sumi Nagas", "The Meiteis", "The Bodos"],
          answer: 2,
        },
      },
    },
  },
  {
    id: "nagaland",
    name: "Nagaland",
    state: "Nagaland",
    tagline: "Smoked pork, hill terraces and fighting with the feet.",
    skills: {
      cooking: {
        title: "Smoked Pork with Bamboo Shoot",
        intro:
          "Pork is hung above the kitchen fire for days until it is dark and smoky, then stewed with fermented bamboo shoot and fierce local chillies. Hardly any oil is used.",
        points: [
          "Wash the smoked pork and cut it into chunks.",
          "Boil it with fermented bamboo shoot, crushed garlic, ginger and chillies.",
          "Simmer until the meat is soft and the broth has thickened.",
        ],
        quiz: {
          question: "What gives the dish its sour tang?",
          options: ["Fermented bamboo shoot", "Tamarind", "Yogurt"],
          answer: 0,
        },
      },
      language: {
        title: "Nagamese",
        intro:
          "Nagaland's many tribes each have their own language, so they meet in Nagamese — a shared market language that grew out of Assamese.",
        points: [
          "Kineka ase? — How are you?",
          "Bhal ase — I am fine",
          "Apuni laga naam ki ase? — What is your name?",
        ],
        quiz: {
          question: "Why is Nagamese used?",
          options: [
            "It is the oldest Naga language",
            "It lets different tribes talk to each other",
            "It is used only in songs",
          ],
          answer: 1,
        },
      },
      farming: {
        title: "Hill Terraces of the Angami",
        intro:
          "Around Kohima, the Angami people have carved whole hillsides into steps for wet rice. Water from a stream is led to the top terrace and passed down from one step to the next.",
        points: [
          "Cut level steps into the slope and build up their edges to hold water.",
          "Guide stream water into the highest terrace through a channel.",
          "Let it spill from terrace to terrace, then transplant the rice seedlings.",
        ],
        quiz: {
          question: "How does water reach the lower terraces?",
          options: [
            "It is carried in pots",
            "Each terrace has its own well",
            "It flows down from the terrace above",
          ],
          answer: 2,
        },
      },
      dance: {
        title: "Chang Lo",
        intro:
          "A dance of the Chang people, first performed to celebrate victory over an enemy. Men dance in full warrior dress while the women wear bright, patterned cloth.",
        points: [
          "Stand in a line with the other dancers, shoulder to shoulder.",
          "Stamp and step together to the chant and the beat of the log drum.",
          "Keep your back straight and your moves bold — this is a victory dance.",
        ],
        quiz: {
          question: "What did Chang Lo first celebrate?",
          options: ["Victory over an enemy", "The first rain", "A wedding"],
          answer: 0,
        },
      },
      fighting: {
        title: "Aki Kiti",
        intro:
          "The kick-fighting of the Sumi Nagas. Only the soles of the feet may be used — to strike and to block — and it was once a way to settle quarrels without bloodshed.",
        points: [
          "Face your opponent with your hands kept out of the fight.",
          "Kick and block using only the soles of your feet.",
          "Stay balanced on one leg — you lose if you are knocked down.",
        ],
        quiz: {
          question: "What may you strike with in aki kiti?",
          options: ["Fists", "The soles of the feet", "A bamboo stick"],
          answer: 1,
        },
      },
    },
  },
  {
    id: "mizoram",
    name: "Mizoram",
    state: "Mizoram",
    tagline: "Bamboo rhythms, steep-slope fields and belt wrestling.",
    skills: {
      cooking: {
        title: "Bai",
        intro:
          "A simple, soupy stew on every Mizo table. Whatever greens are in season are boiled together — no oil at all — and lifted with chilli and a strong fermented seasoning.",
        points: [
          "Bring water to the boil with a pinch of cooking soda.",
          "Add chopped greens, bamboo shoot, beans or pumpkin leaves.",
          "Season with green chilli and a little fermented pork fat, and serve with rice.",
        ],
        quiz: {
          question: "How is bai cooked?",
          options: ["Deep fried", "Baked in clay", "Boiled, with no oil"],
          answer: 2,
        },
      },
      language: {
        title: "Mizo",
        intro:
          "Mizo is a tonal language written in the Roman alphabet, so you can read it straight away — though the tones take practice.",
        points: ["Chibai — Greetings", "I dam em? — Are you well?", "Ka lawm e — Thank you"],
        quiz: {
          question: "How do you say thank you in Mizo?",
          options: ["Ka lawm e", "Chibai", "I dam em?"],
          answer: 0,
        },
      },
      farming: {
        title: "Jhum, the Hill-Slope Cycle",
        intro:
          "On slopes too steep to plough, Mizo farmers grow food by jhum. A patch of forest is cleared and farmed for a season or two, then left for years so the forest and soil can return.",
        points: [
          "Cut the growth on a chosen slope in winter and let it dry.",
          "Burn it before the rains — the ash feeds the soil — and sow rice, maize and vegetables together.",
          "After the harvest, move to a new patch and leave this one to rest for several years.",
        ],
        quiz: {
          question: "Why is a jhum field left alone after harvest?",
          options: [
            "It is too far to walk to",
            "So the soil and forest can recover",
            "It is used for grazing cattle",
          ],
          answer: 1,
        },
      },
      dance: {
        title: "Cheraw",
        intro:
          "The famous bamboo dance. Pairs of people kneel and clap long bamboo poles together on the ground in rhythm, while the dancers step in and out between them.",
        points: [
          "Watch the poles: they open, open, then snap shut.",
          "Step into the gap as it opens and hop out before it closes.",
          "Build up to crossing a whole grid of poles without looking down.",
        ],
        quiz: {
          question: "What do cheraw dancers step between?",
          options: ["Swords", "Oil lamps", "Clapping bamboo poles"],
          answer: 2,
        },
      },
      fighting: {
        title: "Inbuan",
        intro:
          "Mizo wrestling, fought inside a circle. There is no kicking and no stepping out — the whole aim is to lift your opponent clean off the ground.",
        points: [
          "Grip the belt tied around your opponent's waist.",
          "Keep your legs straight: bending the knees is against the rules.",
          "Win the round by lifting your opponent's feet off the ground.",
        ],
        quiz: {
          question: "How do you win a round of inbuan?",
          options: [
            "Lift your opponent off the ground",
            "Push them out of the circle",
            "Pin their shoulders down",
          ],
          answer: 0,
        },
      },
    },
  },
  {
    id: "odisha",
    name: "Odisha",
    state: "Odisha",
    tagline: "Temple kitchens, sculpted dance and the warriors' gym.",
    skills: {
      cooking: {
        title: "Dalma",
        intro:
          "Lentils and vegetables cooked together in one pot — a dish tied to the great temple kitchen of Puri. It is gentle, nourishing and finished with roasted spices.",
        points: [
          "Boil toor dal with chunks of pumpkin, raw banana, brinjal and other vegetables.",
          "Temper with ghee, the five-seed mix called pancha phutana and dried chilli.",
          "Finish with roasted, ground cumin and chilli and a handful of grated coconut.",
        ],
        quiz: {
          question: "What makes dalma different from plain dal?",
          options: [
            "It is served cold",
            "Vegetables are cooked in with the lentils",
            "It has no spices",
          ],
          answer: 1,
        },
      },
      language: {
        title: "Odia",
        intro:
          "Odia letters are famously round. One explanation is that they were once written on palm leaves, where straight lines would have split the leaf.",
        points: ["Namaskar — Hello", "Kemiti achha? — How are you?", "Dhanyabad — Thank you"],
        quiz: {
          question: "How do you ask 'How are you?' in Odia?",
          options: ["Kase aahat?", "Hegiddeera?", "Kemiti achha?"],
          answer: 2,
        },
      },
      farming: {
        title: "Kandhamal Turmeric",
        intro:
          "In the hills of Kandhamal, tribal farmers grow a deep-coloured turmeric without chemicals. Turmeric is not grown from seed — you plant pieces of the root-like stem.",
        points: [
          "Plant finger-sized pieces of rhizome just before the monsoon.",
          "Cover the bed with leaves to keep the soil damp and the weeds down.",
          "Dig it up after about eight months when the leaves dry, then boil, sun-dry and polish it.",
        ],
        quiz: {
          question: "What do you plant to grow turmeric?",
          options: ["Pieces of rhizome", "Seeds from the flower", "Leaf cuttings"],
          answer: 0,
        },
      },
      dance: {
        title: "Odissi",
        intro:
          "A classical dance that looks like temple sculpture come alive. Its signature is tribhangi — the body bent at three points to make a soft S-shape.",
        points: [
          "Stand in chauka: feet wide, knees bent, arms out square — strong and balanced.",
          "Shift into tribhangi: tilt the head one way, the torso the other, the hip back again.",
          "Move the torso from side to side while the hips stay still.",
        ],
        quiz: {
          question: "How many bends does tribhangi have?",
          options: ["Two", "Three", "Five"],
          answer: 1,
        },
      },
      fighting: {
        title: "Paika Akhada",
        intro:
          "The Paikas were the warrior foot-soldiers of Odisha's kings. Their village training grounds, the akhadas, still drill with sword, shield and staff, and perform at Dussehra.",
        points: [
          "Warm up with the akhada's exercises to build strength and speed.",
          "Drill with the staff first, then with sword and shield.",
          "Learn the rhythmic group formations, moving to the beat of drums.",
        ],
        quiz: {
          question: "Who were the Paikas?",
          options: ["Temple cooks", "Court dancers", "Warrior foot-soldiers"],
          answer: 2,
        },
      },
    },
  },
  {
    id: "andhra-pradesh",
    name: "Andhra Pradesh",
    state: "Andhra Pradesh",
    tagline: "Red chillies, dancing on brass and the art of the sword.",
    skills: {
      cooking: {
        title: "Pulihora",
        intro:
          "Tangy tamarind rice made for festivals and temple offerings. It keeps well, which made it the classic food for a journey.",
        points: [
          "Cook rice so the grains stay separate and let it cool.",
          "Fry mustard seeds, chana dal, peanuts, dried chillies and curry leaves in oil with turmeric.",
          "Stir in thick tamarind pulp, cook it down, and mix through the rice.",
        ],
        quiz: {
          question: "What makes pulihora sour?",
          options: ["Tamarind", "Raw mango only", "Vinegar"],
          answer: 0,
        },
      },
      language: {
        title: "Telugu",
        intro:
          "Telugu has been called the 'Italian of the East' because nearly every word ends in a vowel, giving it a flowing, musical sound.",
        points: [
          "Namaskaram — Hello",
          "Meeru ela unnaru? — How are you? (polite)",
          "Dhanyavaadalu — Thank you",
        ],
        quiz: {
          question: "Why is Telugu called the 'Italian of the East'?",
          options: ["It uses the Roman alphabet", "Its words end in vowels", "It came from Italy"],
          answer: 1,
        },
      },
      farming: {
        title: "Guntur Chillies",
        intro:
          "The fields around Guntur turn red at harvest, and its market is one of the biggest chilli markets in Asia.",
        points: [
          "Raise seedlings in a nursery bed and transplant them after about six weeks.",
          "Pick the pods by hand once they are fully red.",
          "Spread them in the open and turn them for days until they dry in the sun.",
        ],
        quiz: {
          question: "How are Guntur chillies dried?",
          options: ["Over a wood fire", "In ovens", "In the sun"],
          answer: 2,
        },
      },
      dance: {
        title: "Kuchipudi",
        intro:
          "A classical dance named after its home village. Its most famous feat is the tarangam, where the dancer performs standing on the rim of a brass plate.",
        points: [
          "Learn the quick, light footwork that sets Kuchipudi apart.",
          "Practise acting with the face — the dance began as dance-drama.",
          "Work up to the tarangam: gripping a brass plate with your feet and moving it to the rhythm.",
        ],
        quiz: {
          question: "What does the dancer stand on in a tarangam?",
          options: ["The rim of a brass plate", "A bamboo pole", "A clay pot"],
          answer: 0,
        },
      },
      fighting: {
        title: "Kathi Samu",
        intro:
          "The sword art once mastered by the royal armies of Andhra. 'Kathi' means sword, and experts whirl one in each hand.",
        points: [
          "Start with a stick to learn the swings safely.",
          "Practise the wrist rolls that keep the blade spinning without a pause.",
          "Move on to the sword, and later to a sword in each hand.",
        ],
        quiz: {
          question: "What does 'kathi' mean?",
          options: ["Shield", "Sword", "Stick"],
          answer: 1,
        },
      },
    },
  },
  {
    id: "karnataka",
    name: "Karnataka",
    state: "Karnataka",
    tagline: "Coffee hills, all-night theatre and red-earth wrestling.",
    skills: {
      cooking: {
        title: "Bisi Bele Bath",
        intro:
          "The name means 'hot lentil rice'. Rice, lentils and vegetables are cooked soft with tamarind and a special roasted spice powder, then drenched in ghee.",
        points: [
          "Cook rice and toor dal until soft enough to mash.",
          "Simmer vegetables in tamarind water with the spice powder.",
          "Stir everything together, loosen with hot water and finish with ghee, curry leaves and cashews.",
        ],
        quiz: {
          question: "What does 'bisi bele bath' mean?",
          options: ["Sour vegetable stew", "Sweet coconut rice", "Hot lentil rice"],
          answer: 2,
        },
      },
      language: {
        title: "Kannada",
        intro:
          "Kannada has a written history of well over a thousand years, and its curling letters look much like those of Telugu.",
        points: [
          "Namaskara — Hello",
          "Hegiddeera? — How are you? (polite)",
          "Dhanyavaadagalu — Thank you",
        ],
        quiz: {
          question: "How do you politely ask 'How are you?' in Kannada?",
          options: ["Hegiddeera?", "Meeru ela unnaru?", "Eppadi irukkeenga?"],
          answer: 0,
        },
      },
      farming: {
        title: "Shade-Grown Coffee",
        intro:
          "Most of India's coffee comes from the hills of Kodagu and Chikkamagaluru. Legend says a saint, Baba Budan, brought the first seven beans here centuries ago.",
        points: [
          "Plant coffee bushes under tall shade trees, not in open sun.",
          "Let pepper vines climb the shade trees for a second crop.",
          "Pick the cherries by hand only when they turn red, then pulp and dry them.",
        ],
        quiz: {
          question: "How is coffee grown in Karnataka's hills?",
          options: ["In flooded fields", "Under shade trees", "On bare open slopes"],
          answer: 1,
        },
      },
      dance: {
        title: "Yakshagana",
        intro:
          "A dance-drama of coastal Karnataka that traditionally runs all night. Performers in towering headgear dance, sing and speak their parts to the thunder of the chande drum.",
        points: [
          "Learn the bold stamping steps and spins that announce a character.",
          "Speak your lines in your own words — the dialogue is made up on the spot.",
          "Carry the heavy costume and headgear with a straight, proud posture.",
        ],
        quiz: {
          question: "Which drum drives yakshagana?",
          options: ["Dholki", "Pepa", "Chande"],
          answer: 2,
        },
      },
      fighting: {
        title: "Garadi Kusti",
        intro:
          "Mysuru's wrestling tradition. Wrestlers train in a garadi mane, a small hall with a pit of soft red earth, and the best meet at the Dasara wrestling bouts.",
        points: [
          "Rub yourself with the red earth of the pit before training.",
          "Build strength with clubs, stone weights and hundreds of squats.",
          "Practise holds and throws with a partner under the eye of the ustad, the master.",
        ],
        quiz: {
          question: "What is a garadi mane?",
          options: ["A wrestling training hall", "A wrestler's belt", "A winning throw"],
          answer: 0,
        },
      },
    },
  },
  {
    id: "telangana",
    name: "Telangana",
    state: "Telangana",
    tagline: "Sealed-pot biryani, chained lakes and a warrior's dance.",
    skills: {
      cooking: {
        title: "Hyderabadi Dum Biryani",
        intro:
          "In the Hyderabadi style, raw marinated meat and half-cooked rice go into the pot together. The lid is sealed with dough and the biryani cooks slowly in its own steam — that is 'dum'.",
        points: [
          "Marinate the meat for hours in yogurt, fried onions, mint and spices.",
          "Layer half-cooked rice over the raw meat with saffron milk and ghee.",
          "Seal the lid with dough and cook on a low flame until the steam has done its work.",
        ],
        quiz: {
          question: "What does 'dum' mean?",
          options: ["Frying in hot oil", "Slow cooking in a sealed pot", "Grilling on skewers"],
          answer: 1,
        },
      },
      language: {
        title: "Dakhni",
        intro:
          "Alongside Telugu, Hyderabad speaks Dakhni — a relaxed, witty cousin of Urdu and Hindi with words borrowed from Telugu and Marathi.",
        points: ["Hau — Yes", "Nakko — No, I don't want it", "Kaiku? — Why?"],
        quiz: {
          question: "What does 'nakko' mean?",
          options: ["Yes", "Come here", "No, I don't want it"],
          answer: 2,
        },
      },
      farming: {
        title: "Chain Tanks",
        intro:
          "Telangana has little river water on its high, dry plateau, so centuries ago the Kakatiya kings built thousands of tanks — man-made lakes — linked in chains to catch the rain.",
        points: [
          "Build an earth bank across a low valley to hold back rainwater.",
          "Link the tanks so the overflow from one fills the next one downhill.",
          "In summer, dig out the silt from the dry tank bed and spread it on the fields as fertiliser.",
        ],
        quiz: {
          question: "What happens when one tank overflows?",
          options: [
            "The water fills the next tank",
            "The water is lost to the sea",
            "The bank is broken on purpose",
          ],
          answer: 0,
        },
      },
      dance: {
        title: "Perini Sivatandavam",
        intro:
          "A vigorous dance from the time of the Kakatiya kings, performed by warriors in honour of Shiva before they left for battle. It was revived in the last century after nearly dying out.",
        points: [
          "Start with powerful stamping to the beat of the drums.",
          "Keep the chest lifted and the moves sharp — the dance is meant to raise courage.",
          "Build speed steadily until the rhythm reaches its peak.",
        ],
        quiz: {
          question: "When was Perini traditionally danced?",
          options: ["At harvest", "Before going to battle", "At weddings"],
          answer: 1,
        },
      },
      fighting: {
        title: "Karra Samu",
        intro:
          "The stick-fighting art of the Telugu lands. 'Karra' means stick, and a skilled fighter spins a long bamboo staff into a blur to hold off several attackers.",
        points: [
          "Hold the staff near the middle with both hands.",
          "Practise spinning it in front, at each side and overhead.",
          "Add footwork so you can turn and guard in every direction.",
        ],
        quiz: {
          question: "What does 'karra' mean?",
          options: ["Sword", "Circle", "Stick"],
          answer: 2,
        },
      },
    },
  },
  {
    id: "haryana",
    name: "Haryana",
    state: "Haryana",
    tagline: "Mustard fields, millet pots and one long breath.",
    skills: {
      cooking: {
        title: "Bajre ki Khichri",
        intro:
          "A winter porridge of pearl millet and lentils from a land famous for its milk and ghee. It is hearty farm food, eaten hot with a generous spoon of ghee or a bowl of lassi.",
        points: [
          "Dampen the millet and pound it lightly to loosen the husk, then winnow it away.",
          "Cook the millet slowly with moong dal and water until it turns soft and creamy.",
          "Serve hot with ghee, jaggery or lassi.",
        ],
        quiz: {
          question: "Which grain is bajra?",
          options: ["Pearl millet", "Wheat", "Maize"],
          answer: 0,
        },
      },
      language: {
        title: "Haryanvi",
        intro:
          "Haryanvi is blunt, quick and full of humour. It sounds tough to outsiders, but its speakers will tell you that is just how warmth sounds here.",
        points: ["Ram Ram — Hello", "Ke haal sai? — How are you?", "Theek sai — I am fine"],
        quiz: {
          question: "How do you greet someone in Haryanvi?",
          options: ["Khublei", "Ram Ram", "Vanakkam"],
          answer: 1,
        },
      },
      farming: {
        title: "Mustard",
        intro:
          "In winter the fields of Haryana turn bright yellow with mustard flowers. The tiny seeds are pressed for the sharp oil used in kitchens across north India.",
        points: [
          "Sow in October as the weather cools — mustard is a winter crop.",
          "Let the bees work the yellow flowers through the cold months.",
          "Cut the plants when the pods turn brown, dry them and thresh out the seed.",
        ],
        quiz: {
          question: "When do mustard fields flower?",
          options: ["In the monsoon", "In high summer", "In winter"],
          answer: 2,
        },
      },
      dance: {
        title: "Phag",
        intro:
          "Danced by farming families in the spring month of Phalgun, when the winter crop is ripening and Holi is near. Men and women dance together to the beat of drums.",
        points: [
          "Gather in a group with the drummers at the centre.",
          "Step and swing your arms to the beat, colourful scarves in hand.",
          "Sing the phag songs of the season between rounds of dancing.",
        ],
        quiz: {
          question: "Which month gives phag its name?",
          options: ["Phalgun", "Shravan", "Kartik"],
          answer: 0,
        },
      },
      fighting: {
        kind: "sport",
        title: "Kabaddi",
        intro:
          "Haryana's villages have produced many of India's best kabaddi players. A lone raider crosses into the other team's half, tags whoever they can and tries to get home — all in one breath.",
        points: [
          "As raider, cross the midline chanting 'kabaddi, kabaddi' without taking a new breath.",
          "Tag a defender and dash back to your own half to score.",
          "As defender, work together to hold the raider until their breath runs out.",
        ],
        quiz: {
          question: "What must a raider do while raiding?",
          options: ["Carry a ball", "Chant 'kabaddi' in one breath", "Hop on one leg"],
          answer: 1,
        },
      },
    },
  },
  {
    id: "uttarakhand",
    name: "Uttarakhand",
    state: "Uttarakhand",
    tagline: "Terraced hills, twelve grains and the sword dancers.",
    skills: {
      cooking: {
        title: "Kafuli",
        intro:
          "A thick green curry of the hills, made from spinach and fenugreek leaves and cooked in an iron pan, which deepens its colour and taste.",
        points: [
          "Boil spinach and fenugreek leaves with green chillies and grind them to a paste.",
          "Cook the paste in an iron pan with garlic, ginger and a little mustard oil.",
          "Thicken with a spoon of rice paste and simmer slowly; serve with rice.",
        ],
        quiz: {
          question: "What is kafuli made from?",
          options: ["Lentils and rice", "Potato and peas", "Spinach and fenugreek leaves"],
          answer: 2,
        },
      },
      language: {
        title: "Kumaoni & Garhwali",
        intro:
          "Uttarakhand has two main hill languages: Kumaoni in the east and Garhwali in the west. Both are close cousins of Hindi with their own songs and sayings.",
        points: [
          "Namaskar — Hello",
          "Kas chha? — How are you? (Kumaoni)",
          "Thik chhu — I am fine (Kumaoni)",
        ],
        quiz: {
          question: "Which are Uttarakhand's two main hill languages?",
          options: ["Kumaoni and Garhwali", "Kangri and Dogri", "Maithili and Magahi"],
          answer: 0,
        },
      },
      farming: {
        title: "Barahnaja, Twelve Grains",
        intro:
          "On narrow hill terraces, farmers sow a dozen or so crops together in one field — millets, beans, lentils and more. If one fails in a bad year, the others still feed the family.",
        points: [
          "Mix the seeds of finger millet, amaranth, kidney beans, lentils and other crops.",
          "Sow them together on a rain-fed terrace before the monsoon.",
          "Harvest each crop as it ripens, from late summer to autumn.",
        ],
        quiz: {
          question: "Why grow many crops in one field?",
          options: [
            "It needs less land",
            "If one fails, the others still give food",
            "They all ripen on the same day",
          ],
          answer: 1,
        },
      },
      dance: {
        title: "Jhora",
        intro:
          "A community dance of Kumaon where everyone joins in, whatever their age. Dancers link arms in a wide circle and move slowly round as they sing.",
        points: [
          "Join the circle and link arms with the people on either side.",
          "Take small steps sideways, bending forward and straightening with the song.",
          "Answer the lead singers in the middle with the chorus.",
        ],
        quiz: {
          question: "What shape do jhora dancers form?",
          options: ["Two facing rows", "A single file", "A circle with linked arms"],
          answer: 2,
        },
      },
      fighting: {
        title: "Chholiya",
        intro:
          "The sword dance of Kumaon, born from the martial past of the hills. Dancers in swirling white dress carry real swords and shields and act out mock duels, most often leading a wedding procession.",
        points: [
          "Hold the sword in one hand and the shield in the other.",
          "Pair up and circle your partner, striking and blocking in time with the drums and pipes.",
          "Add spins and sudden crouches to dodge the pretend blows.",
        ],
        quiz: {
          question: "What do chholiya dancers carry?",
          options: ["Swords and shields", "Bamboo poles", "Bows and arrows"],
          answer: 0,
        },
      },
    },
  },
  {
    id: "sikkim",
    name: "Sikkim",
    state: "Sikkim",
    tagline: "Organic hills, snow lions and bows at new year.",
    skills: {
      cooking: {
        title: "Gundruk",
        intro:
          "Leafy greens fermented and dried so they last through the mountain winter. Gundruk has a pleasant sour bite and is most loved as a hot, thin soup.",
        points: [
          "Wilt mustard or radish leaves in the sun for a day or two.",
          "Pack them tightly into a jar, seal it and leave it in a warm spot for about a week.",
          "Dry the soured leaves in the sun, then simmer a handful with tomato and chilli for soup.",
        ],
        quiz: {
          question: "What gives gundruk its sour taste?",
          options: ["Lemon juice", "Fermenting the leaves", "Tamarind"],
          answer: 1,
        },
      },
      language: {
        title: "Nepali",
        intro:
          "Sikkim's peoples — Lepcha, Bhutia, Nepali and others — each have their own language, and Nepali is the one nearly everyone shares.",
        points: [
          "Namaste — Hello",
          "Tapaiilai kasto chha? — How are you? (polite)",
          "Dhanyabad — Thank you",
        ],
        quiz: {
          question: "Which language do most people in Sikkim share?",
          options: ["Tamil", "Punjabi", "Nepali"],
          answer: 2,
        },
      },
      farming: {
        title: "Large Cardamom",
        intro:
          "Sikkim is famous for its large black cardamom, grown on damp, shady slopes beneath alder trees. The whole state farms organically, without chemical fertiliser or pesticide.",
        points: [
          "Plant the clumps under shade trees near a stream, where the soil stays moist.",
          "Cut the seed pods from the base of the plant in autumn.",
          "Dry the pods over a slow fire — that is where the smoky flavour comes from.",
        ],
        quiz: {
          question: "Where is large cardamom grown?",
          options: ["In the shade of trees", "In flooded fields", "On open sunny plains"],
          answer: 0,
        },
      },
      dance: {
        title: "Singhi Chham",
        intro:
          "The snow lion dance of the Bhutia people. The snow lion is a symbol of the great mountain Kanchenjunga, and each furry white lion is played by two dancers in one costume.",
        points: [
          "Pair up: one dancer is the head and front legs, the other the back.",
          "Move as one animal — prowl, shake the mane, leap and roll.",
          "Follow the drum, which tells the lion when to play and when to pounce.",
        ],
        quiz: {
          question: "How many dancers play one snow lion?",
          options: ["One", "Two", "Five"],
          answer: 1,
        },
      },
      fighting: {
        kind: "sport",
        title: "Archery",
        intro:
          "Archery contests are a highlight of Losoong, the Sikkimese new year at the end of the harvest. Teams shoot at small targets set far away, with plenty of singing and teasing in between.",
        points: [
          "Stand side-on to the target with your feet shoulder-width apart.",
          "Draw the string back to the same point on your face every time.",
          "Breathe out, release smoothly and keep your bow arm still until the arrow lands.",
        ],
        quiz: {
          question: "At which festival are archery contests held in Sikkim?",
          options: ["Bihu", "Onam", "Losoong"],
          answer: 2,
        },
      },
    },
  },
  {
    id: "arunachal-pradesh",
    name: "Arunachal Pradesh",
    state: "Arunachal Pradesh",
    tagline: "Dawn-lit mountains, fish in the rice and rope acrobats.",
    skills: {
      cooking: {
        title: "Thukpa",
        intro:
          "A warming noodle soup of the Monpa people in the high, cold valleys around Tawang. It is a full meal in one bowl.",
        points: [
          "Simmer a broth with garlic, ginger, vegetables and, if you like, meat.",
          "Add noodles and cook until they are just soft.",
          "Season with chilli and fresh herbs and eat it steaming hot.",
        ],
        quiz: {
          question: "What kind of dish is thukpa?",
          options: ["A noodle soup", "A steamed dumpling", "A flatbread"],
          answer: 0,
        },
      },
      language: {
        title: "Many Tongues, One Link",
        intro:
          "Arunachal is home to more than two dozen major tribes — Nyishi, Adi, Apatani, Monpa and many more — each with its own language. There is no single 'Arunachali', so people meet in Hindi.",
        points: [
          "Tashi Delek — a greeting of good fortune among the Monpa of Tawang",
          "Hindi is the shared language when people of different tribes talk",
          "Each tribe keeps its own tongue at home — travel one valley over and the words change",
        ],
        quiz: {
          question: "How do people of different tribes talk to each other here?",
          options: ["In Nagamese", "In Hindi", "In Bengali"],
          answer: 1,
        },
      },
      farming: {
        title: "Rice and Fish Together",
        intro:
          "In the Ziro valley, the Apatani people raise fish in the same flooded fields where their rice grows — two harvests from one plot, with no machines or farm animals.",
        points: [
          "Flood the rice terraces using carefully shared water channels.",
          "Release young fish into the fields once the rice is planted.",
          "Grow millet on the raised mud walls between the fields, so no space is wasted.",
        ],
        quiz: {
          question: "What do the Apatani raise in their rice fields?",
          options: ["Ducks", "Silkworms", "Fish"],
          answer: 2,
        },
      },
      dance: {
        title: "Ponung",
        intro:
          "A dance of Adi women, performed at festivals for a good harvest. One leader sings the old stories in the centre while the dancers circle around her.",
        points: [
          "Form a circle, each dancer resting her hands on the shoulders of her neighbours.",
          "Step gently in time as the leader in the middle sings.",
          "Repeat her lines back as the chorus.",
        ],
        quiz: {
          question: "Who performs ponung?",
          options: ["Adi women", "Monpa monks", "Apatani hunters"],
          answer: 0,
        },
      },
      fighting: {
        kind: "sport",
        title: "Babo Rope Swinging",
        intro:
          "For the Myoko festival, Apatani villages raise a towering wooden mast called a babo with a long cane rope tied to it. Young people would swing and somersault on the rope — a daring feat now seldom seen.",
        points: [
          "Grip the cane rope while others pull it tight and let it spring.",
          "Use the bounce to launch yourself high into the air.",
          "The boldest turn a somersault over the rope before coming down.",
        ],
        quiz: {
          question: "What is a babo?",
          options: ["A bamboo drum", "A tall wooden mast with a cane rope", "A woven shield"],
          answer: 1,
        },
      },
    },
  },
  {
    id: "tripura",
    name: "Tripura",
    state: "Tripura",
    tagline: "Rubber groves, pitcher dancers and boats on the lake.",
    skills: {
      cooking: {
        title: "Gudok",
        intro:
          "A favourite of Tripura's own cuisine, cooked without a drop of oil. Vegetables are boiled and mashed with berma — a fermented dried fish that gives a deep, salty kick.",
        points: [
          "Boil beans, potatoes and other vegetables with green chillies.",
          "Add a little berma and cook until everything is soft.",
          "Mash it all together into a thick, rough paste — traditionally with a bamboo stick.",
        ],
        quiz: {
          question: "What is berma?",
          options: ["A kind of bamboo", "A leafy green", "Fermented dried fish"],
          answer: 2,
        },
      },
      language: {
        title: "Kokborok",
        intro:
          "Kokborok is the language of the Tripuri people — 'kok' means language and 'borok' means people.",
        points: ["Khulumkha — Hello", "Nwng bahai tong? — How are you?", "Hambai — Thank you"],
        quiz: {
          question: "What does 'Kokborok' mean?",
          options: ["Language of the people", "Land of water", "Song of the hills"],
          answer: 0,
        },
      },
      farming: {
        title: "Rubber Tapping",
        intro:
          "After Kerala, Tripura grows more natural rubber than any other Indian state. The rubber comes from the milky sap, called latex, that flows under the tree's bark.",
        points: [
          "Go out at dawn, when the latex flows best.",
          "Shave a thin, slanting strip of bark with a tapping knife — never cut deep into the wood.",
          "Let the white latex drip down the groove into a cup, then collect it a few hours later.",
        ],
        quiz: {
          question: "What is collected from a rubber tree?",
          options: ["Its seeds", "Its milky sap", "Its leaves"],
          answer: 1,
        },
      },
      dance: {
        title: "Hojagiri",
        intro:
          "A dance of balance performed by girls of the Reang community. Standing on an earthen pitcher with a bottle and a lighted lamp on the head, the dancer moves only her hips and legs.",
        points: [
          "Learn to keep your head and shoulders perfectly still.",
          "Practise swaying slowly from the waist down.",
          "Add the balancing props one at a time — a plate in the hand, then a bottle on the head.",
        ],
        quiz: {
          question: "Which part of the body moves in hojagiri?",
          options: ["Only the head", "Only the arms", "Only the hips and legs"],
          answer: 2,
        },
      },
      fighting: {
        kind: "sport",
        title: "Boat Racing",
        intro:
          "Each year long, narrow boats race across Rudrasagar Lake in front of Neermahal, the palace built in the water. Each boat carries a big crew paddling to a shouted beat.",
        points: [
          "Sit in line and hold the paddle with one hand on top and one low on the shaft.",
          "Dig in and pull together exactly on the caller's beat.",
          "Keep the rhythm steady — a crew in time beats a stronger crew out of time.",
        ],
        quiz: {
          question: "Where are Tripura's boat races held?",
          options: ["Rudrasagar Lake", "Dal Lake", "Chilika Lake"],
          answer: 0,
        },
      },
    },
  },
  {
    id: "meghalaya",
    name: "Meghalaya",
    state: "Meghalaya",
    tagline: "The abode of clouds, a hundred drums and daily archery.",
    skills: {
      cooking: {
        title: "Jadoh",
        intro:
          "The everyday feast of the Khasi people: short-grained hill rice cooked together with pork, so every grain takes on the flavour of the meat.",
        points: [
          "Fry onion, ginger and turmeric, then brown small pieces of pork.",
          "Stir in washed rice and coat it well.",
          "Add water, cover and cook until the rice is soft and yellow.",
        ],
        quiz: {
          question: "What is jadoh?",
          options: ["A sweet rice cake", "Rice cooked with pork", "A fish stew"],
          answer: 1,
        },
      },
      language: {
        title: "Khasi",
        intro:
          "Khasi is unlike its neighbours — its nearest relatives are far away in Southeast Asia. It is written in the Roman alphabet.",
        points: [
          "Khublei — Hello, thank you and goodbye, all in one word",
          "Kumno phi long? — How are you?",
          "Khublei shibun — Thank you very much",
        ],
        quiz: {
          question: "Which word means hello, thank you and goodbye?",
          options: ["Chibai", "Johar", "Khublei"],
          answer: 2,
        },
      },
      farming: {
        title: "Bamboo Drip Irrigation",
        intro:
          "For some two hundred years, hill farmers here have watered their betel and pepper plants through bamboo pipes. Stream water travels downhill through a web of split bamboo and arrives as a slow drip at each plant.",
        points: [
          "Tap a spring or stream high on the hill with a wide bamboo channel.",
          "Split the flow again and again into thinner bamboo pipes.",
          "Set the last pipe so only a few drops a minute fall at the root of each plant.",
        ],
        quiz: {
          question: "What carries the water to the plants?",
          options: ["Bamboo pipes", "Clay pots", "Metal sprinklers"],
          answer: 0,
        },
      },
      dance: {
        title: "Wangala",
        intro:
          "The harvest festival of the Garo people, known as the festival of a hundred drums. Lines of dancers move to long drums, gongs and buffalo-horn flutes to thank the sun god for the crop.",
        points: [
          "Line up — the men beat long drums slung from the shoulder.",
          "Step forward in a slow shuffle, keeping the line straight.",
          "Follow the drums as they speed up and slow down.",
        ],
        quiz: {
          question: "What is Wangala also called?",
          options: [
            "The festival of lamps",
            "The festival of a hundred drums",
            "The festival of kites",
          ],
          answer: 1,
        },
      },
      fighting: {
        kind: "sport",
        title: "Teer",
        intro:
          "Archery is the Khasi people's own sport. In Shillong, clubs of archers gather every afternoon and shoot hundreds of arrows together at a small drum-shaped target of straw.",
        points: [
          "Sit or squat in a half-circle with the other archers, facing the target.",
          "Shoot as many arrows as you can within the few minutes allowed.",
          "Afterwards the arrows stuck in the target are pulled out and counted.",
        ],
        quiz: {
          question: "What do teer archers shoot at?",
          options: ["Clay pots", "A moving flag", "A small target of straw"],
          answer: 2,
        },
      },
    },
  },
  {
    id: "jharkhand",
    name: "Jharkhand",
    state: "Jharkhand",
    tagline: "Forest harvests, harvest lines and village hockey.",
    skills: {
      cooking: {
        title: "Dhuska",
        intro:
          "A deep-fried snack bread sold at every fair and street corner. The batter is ground from soaked rice and lentils, and it is eaten with a spicy chickpea curry.",
        points: [
          "Soak rice with chana dal for a few hours and grind to a thick batter.",
          "Season with cumin, garlic and green chilli.",
          "Pour a ladle into hot oil and fry until puffed and golden on both sides.",
        ],
        quiz: {
          question: "What is dhuska batter made from?",
          options: ["Rice and lentils", "Wheat flour", "Maize and milk"],
          answer: 0,
        },
      },
      language: {
        title: "Santali",
        intro:
          "Santali is the language of the Santal people, one of India's largest tribal communities. It has its own script, Ol Chiki, designed in the 1920s.",
        points: ["Johar — Hello", "Chet leka menama? — How are you?", "Bes ge — Fine"],
        quiz: {
          question: "What is Santali's own script called?",
          options: ["Takri", "Ol Chiki", "Meitei Mayek"],
          answer: 1,
        },
      },
      farming: {
        title: "Lac",
        intro:
          "Jharkhand is India's biggest producer of lac, a resin made by tiny insects that live on the twigs of forest trees such as kusum and palash. It becomes shellac, used in polish and bangles.",
        points: [
          "Tie twigs carrying young lac insects onto a fresh host tree.",
          "Leave the insects for months to settle and coat the branches in resin.",
          "Cut the crusted twigs and scrape the lac off.",
        ],
        quiz: {
          question: "What makes lac?",
          options: ["Tree sap", "Bees", "Tiny insects"],
          answer: 2,
        },
      },
      dance: {
        title: "Jhumair",
        intro:
          "A harvest-season dance of the Chota Nagpur plateau. Dancers stand in a long line, arms around each other's waists, and move as one to the mandar drum.",
        points: [
          "Join the line and hold the waist of the dancer on each side.",
          "Step forward and back together in a gentle, rolling rhythm.",
          "Sing along — the songs are about love, work and the seasons.",
        ],
        quiz: {
          question: "How do jhumair dancers stand?",
          options: [
            "In a line, holding each other's waists",
            "Alone, far apart",
            "In pairs, back to back",
          ],
          answer: 0,
        },
      },
      fighting: {
        kind: "sport",
        title: "Hockey",
        intro:
          "The tribal villages of Jharkhand are a cradle of Indian hockey. Children here often start with sticks cut from bamboo, and the region has sent player after player to the national teams.",
        points: [
          "Hold the stick with your left hand at the top and your right hand lower down.",
          "Use only the flat face of the stick to move the ball.",
          "Practise dribbling close to the stick before you try a hard hit.",
        ],
        quiz: {
          question: "What do many village children first play hockey with?",
          options: ["Metal rods", "Bamboo sticks", "Cricket bats"],
          answer: 1,
        },
      },
    },
  },
  {
    id: "chhattisgarh",
    name: "Chhattisgarh",
    state: "Chhattisgarh",
    tagline: "A bowl of rice, pyramid dancers and bamboo stilts.",
    skills: {
      cooking: {
        title: "Fara",
        intro:
          "Steamed rice dumplings, soft inside and lightly crisp outside — the kind of snack you would expect from a land that lives on rice.",
        points: [
          "Knead rice flour (or leftover cooked rice) into a dough with salt.",
          "Roll small pieces between your palms into finger shapes and steam them.",
          "Toss in a pan with sesame seeds, mustard seeds, curry leaves and green chilli.",
        ],
        quiz: {
          question: "How is fara first cooked?",
          options: ["Deep fried", "Roasted on coals", "Steamed"],
          answer: 2,
        },
      },
      language: {
        title: "Chhattisgarhi",
        intro:
          "Chhattisgarhi is a soft-sounding relative of Hindi. Its warm greeting, 'Jai Johar', is heard everywhere from village lanes to public speeches.",
        points: ["Jai Johar — Hello", "Ka haal he? — How are you?", "Badhiya — Good, fine"],
        quiz: {
          question: "How do you greet someone in Chhattisgarhi?",
          options: ["Jai Johar", "Khamma ghani", "Sat Sri Akal"],
          answer: 0,
        },
      },
      farming: {
        title: "The Rice Bowl",
        intro:
          "Chhattisgarh is called 'dhan ka katora', the bowl of rice, and its farmers have kept alive thousands of local rice varieties. Many still use an old method called biasi.",
        points: [
          "Scatter the seed by hand over the field when the monsoon begins.",
          "A month later, with water standing in the field, plough lightly through the young crop.",
          "This thins the plants and buries the weeds, so the rice that remains grows stronger.",
        ],
        quiz: {
          question: "What is Chhattisgarh's nickname?",
          options: ["The spice garden", "The bowl of rice", "The land of five rivers"],
          answer: 1,
        },
      },
      dance: {
        title: "Panthi",
        intro:
          "A fast devotional dance of the Satnami community, performed in honour of their guru, Ghasidas. It builds from gentle steps to breathless speed and ends with dancers forming human pyramids.",
        points: [
          "Form a circle around the lead singer.",
          "Dance low and bouncy to the mandar drum, speeding up with every verse.",
          "Finish by climbing onto each other's shoulders to build a pyramid.",
        ],
        quiz: {
          question: "How does a panthi performance often end?",
          options: ["With a sword fight", "With a slow song", "With a human pyramid"],
          answer: 2,
        },
      },
      fighting: {
        kind: "sport",
        title: "Gedi",
        intro:
          "At the monsoon festival of Hareli, children across Chhattisgarh climb onto bamboo stilts called gedi. They walk, dance and race on them through the muddy lanes.",
        points: [
          "Stand on the footrests and hold the tops of the poles tight against your shoulders.",
          "Lift one pole and its foot together to take a step.",
          "Once you can walk, try a race — first to the finish without stepping off wins.",
        ],
        quiz: {
          question: "What is a gedi?",
          options: ["A pair of bamboo stilts", "A spinning top", "A kite"],
          answer: 0,
        },
      },
    },
  },
  {
    id: "goa",
    name: "Goa",
    state: "Goa",
    tagline: "Coconut curries, cashew hills and a love of football.",
    skills: {
      cooking: {
        title: "Goan Fish Curry",
        intro:
          "Fish curry and rice is Goa's daily meal. The gravy is bright orange from red chillies and coconut, with a sour note from kokum, a dried local fruit.",
        points: [
          "Grind fresh coconut with dried red chillies, coriander seeds, turmeric and garlic.",
          "Simmer the paste with water, sliced onion and a few pieces of kokum.",
          "Add the fish last and cook for only a few minutes.",
        ],
        quiz: {
          question: "What gives Goan fish curry its sour note?",
          options: ["Yogurt", "Kokum", "Green mango powder"],
          answer: 1,
        },
      },
      language: {
        title: "Konkani",
        intro:
          "Konkani is Goa's own language, written in more than one script. Centuries of Portuguese rule left many borrowed words in it.",
        points: [
          "Namaskar — Hello",
          "Kosso asa? — How are you? (to a man)",
          "Dev borem korum — Thank you (literally, 'may God do you good')",
        ],
        quiz: {
          question: "What does 'Dev borem korum' mean?",
          options: ["Good morning", "See you tomorrow", "Thank you"],
          answer: 2,
        },
      },
      farming: {
        title: "Cashew",
        intro:
          "The cashew tree was brought to Goa by the Portuguese and now covers its hillsides. The nut grows in an odd place — hanging outside, beneath a juicy fruit called the cashew apple.",
        points: [
          "Wait for the ripe cashew apples to fall in the hot months before the monsoon.",
          "Twist the grey nut off the bottom of each fruit.",
          "Roast the nuts to open their hard shells — the raw shell oil burns the skin.",
        ],
        quiz: {
          question: "Where does the cashew nut grow?",
          options: ["Outside, under the fruit", "Inside the fruit's core", "Underground"],
          answer: 0,
        },
      },
      dance: {
        title: "Fugdi",
        intro:
          "A women's dance of Goa's villages, done with no instruments at all — just singing and clapping. It starts slow and ends in a fast spin.",
        points: [
          "Stand in a circle or in rows and begin clapping a steady beat.",
          "Sing and step in time, letting the pace build little by little.",
          "At top speed, pair up, hold crossed hands and whirl around.",
        ],
        quiz: {
          question: "What music accompanies fugdi?",
          options: ["Drums and pipes", "Only singing and clapping", "A brass band"],
          answer: 1,
        },
      },
      fighting: {
        kind: "sport",
        title: "Football",
        intro:
          "Football arrived in Goa in the 1880s and never left. It is the state's official sport, and every village has a ground and a team.",
        points: [
          "Pass with the inside of your foot for accuracy.",
          "Keep your head up so you can see your teammates.",
          "Play small-sided games on the beach — soft sand builds strong legs and balance.",
        ],
        quiz: {
          question: "What is Goa's official state sport?",
          options: ["Cricket", "Kabaddi", "Football"],
          answer: 2,
        },
      },
    },
  },
  {
    id: "madhya-pradesh",
    name: "Madhya Pradesh",
    state: "Madhya Pradesh",
    tagline: "The heart of India, soy fields and gymnasts on a pole.",
    skills: {
      cooking: {
        title: "Indori Poha",
        intro:
          "The breakfast of central India. Flattened rice is steamed until fluffy, with a touch of sweetness, and piled with crunchy sev — often eaten alongside a hot jalebi.",
        points: [
          "Rinse the flattened rice briefly and let it soften; do not soak it.",
          "Temper mustard seeds, fennel, curry leaves and green chilli, then fold in the rice with turmeric, salt and a pinch of sugar.",
          "Steam it gently, then top with sev, chopped onion, coriander and lemon.",
        ],
        quiz: {
          question: "What is poha made from?",
          options: ["Flattened rice", "Semolina", "Broken wheat"],
          answer: 0,
        },
      },
      language: {
        title: "Bundeli",
        intro:
          "Hindi is spoken across Madhya Pradesh in many local flavours. Bundeli, from the Bundelkhand region in the north, is one of the best loved.",
        points: ["Ram Ram — Hello", "Hao — Yes", "Kaa ho rao? — What's going on?"],
        quiz: {
          question: "What does 'hao' mean in Bundeli?",
          options: ["No", "Yes", "Why"],
          answer: 1,
        },
      },
      farming: {
        title: "Soybean",
        intro:
          "Madhya Pradesh grows so much soybean that it is nicknamed India's soy state. The crop suits the deep black soil of the Malwa plateau and even leaves the soil richer than it found it.",
        points: [
          "Sow as soon as the monsoon has soaked the black soil, in June or July.",
          "Keep the field free of standing water — soybean hates wet feet.",
          "Harvest in October when the leaves have dropped and the pods rattle.",
        ],
        quiz: {
          question: "What is Madhya Pradesh's farming nickname?",
          options: ["The tea garden", "The rice bowl", "The soy state"],
          answer: 2,
        },
      },
      dance: {
        title: "Matki",
        intro:
          "A dance of the Malwa region performed by women at weddings and celebrations. The dancer balances an earthen pot — a matki — on her head as she turns to the drum.",
        points: [
          "Practise walking smoothly with a pot balanced on your head.",
          "Add graceful turns and hand movements, keeping your neck steady.",
          "Follow the dhol as the other women join in around you.",
        ],
        quiz: {
          question: "What is a matki?",
          options: ["An earthen pot", "A long scarf", "A hand drum"],
          answer: 0,
        },
      },
      fighting: {
        kind: "sport",
        title: "Mallakhamb",
        intro:
          "The state sport of Madhya Pradesh: gymnastics on an upright wooden pole. It began as training for wrestlers — 'malla' means wrestler and 'khamb' means pole.",
        points: [
          "Grip the oiled pole with your hands, thighs and feet.",
          "Climb and hold simple balances before trying anything upside down.",
          "Link the poses into a flowing routine, moving without touching the ground.",
        ],
        quiz: {
          question: "Who was mallakhamb first training for?",
          options: ["Dancers", "Wrestlers", "Archers"],
          answer: 1,
        },
      },
    },
  },
  {
    id: "gujarat",
    name: "Gujarat",
    state: "Gujarat",
    tagline: "Steamed snacks, circle dances and a sky full of kites.",
    skills: {
      cooking: {
        title: "Dhokla",
        intro:
          "A soft, spongy savoury cake that is steamed, not fried. The batter is fermented, which makes it light and gives a gentle tang.",
        points: [
          "Grind soaked rice and chana dal into a batter and leave it to ferment.",
          "Pour it into a greased plate and steam until a knife comes out clean.",
          "Cut into squares and pour over hot oil crackling with mustard seeds, sesame and green chillies.",
        ],
        quiz: {
          question: "How is dhokla cooked?",
          options: ["Baked in an oven", "Deep fried", "Steamed"],
          answer: 2,
        },
      },
      language: {
        title: "Gujarati",
        intro:
          "Gujarati is written in a script much like Devanagari but without the line along the top of the letters. It was the mother tongue of Mahatma Gandhi.",
        points: ["Kem chho? — How are you?", "Majama — I am fine", "Aabhar — Thank you"],
        quiz: {
          question: "What does 'Kem chho?' mean?",
          options: ["How are you?", "Where is it?", "Thank you"],
          answer: 0,
        },
      },
      farming: {
        title: "Groundnut",
        intro:
          "The Saurashtra region grows more groundnut (peanut) than anywhere else in India. The plant does something strange: after flowering, it pushes its stalks down into the soil, and the pods form underground.",
        points: [
          "Sow the seeds with the first monsoon rain in loose, sandy soil.",
          "Keep the soil soft so the flower stalks can push into it.",
          "Pull up the whole plant after about four months and dry it with the pods facing up.",
        ],
        quiz: {
          question: "Where do groundnut pods form?",
          options: ["On the top branches", "Underground", "Inside the flowers"],
          answer: 1,
        },
      },
      dance: {
        title: "Garba",
        intro:
          "Danced for nine nights during Navratri. Everyone moves in rings around a lamp or an image of the goddess, clapping and turning together.",
        points: [
          "Join the ring and move anticlockwise with the crowd.",
          "Learn the basic pattern: step, step, step, clap — bending forward on the clap.",
          "Add a turn as the circle speeds up through the night.",
        ],
        quiz: {
          question: "During which festival is garba danced?",
          options: ["Holi", "Diwali", "Navratri"],
          answer: 2,
        },
      },
      fighting: {
        kind: "sport",
        title: "Kite Fighting",
        intro:
          "On Uttarayan, in mid-January, all of Gujarat climbs onto its rooftops to fly kites. The aim is not just to fly but to cut down the kites around you — to shouts of 'Kai po che!'",
        points: [
          "Launch your kite and let out string until it is steady, high up.",
          "Steer it so your string crosses a rival's string.",
          "Pull hard or release fast to saw through their line and send their kite drifting away.",
        ],
        quiz: {
          question: "What is the aim in kite fighting?",
          options: [
            "To cut your rival's kite string",
            "To fly the biggest kite",
            "To land your kite first",
          ],
          answer: 0,
        },
      },
    },
  },
  {
    id: "rajasthan",
    name: "Rajasthan",
    state: "Rajasthan",
    tagline: "Desert millet, swirling skirts and racing camels.",
    skills: {
      cooking: {
        title: "Dal Baati Churma",
        intro:
          "Three things on one plate: spiced lentils, hard wheat rolls baked in embers and cracked open with ghee, and a sweet crumble. It is food made for a dry land, where water and fresh vegetables are scarce.",
        points: [
          "Knead coarse wheat flour with ghee and little water, shape into balls and bake until hard and cracked.",
          "Break each baati open and soak it in ghee, then eat with the dal.",
          "For churma, crush some baatis and mix with ghee and jaggery or sugar.",
        ],
        quiz: {
          question: "What is a baati?",
          options: ["A lentil soup", "A baked wheat roll", "A milk sweet"],
          answer: 1,
        },
      },
      language: {
        title: "Marwari",
        intro:
          "Marwari is the best known of Rajasthan's languages. Its courtly greeting, 'Khamma ghani', goes back to the days of the Rajput kingdoms.",
        points: [
          "Khamma ghani — a respectful hello",
          "Padharo — Welcome, please come in",
          "Kai haal hai? — How are you?",
        ],
        quiz: {
          question: "What does 'Padharo' mean?",
          options: ["Goodbye", "Thank you", "Welcome"],
          answer: 2,
        },
      },
      farming: {
        title: "Bajra in the Desert",
        intro:
          "Where rain is rare and the soil is sand, farmers grow bajra — pearl millet. It needs very little water and ripens fast, before the brief rains are forgotten.",
        points: [
          "Sow straight after the first good monsoon shower.",
          "Rely on rain alone — bajra's deep roots find what moisture there is.",
          "Harvest in about three months and store the grain for the long dry year.",
        ],
        quiz: {
          question: "Why is bajra suited to the desert?",
          options: [
            "It needs very little water",
            "It grows in the shade",
            "It needs flooded fields",
          ],
          answer: 0,
        },
      },
      dance: {
        title: "Ghoomar",
        intro:
          "The name comes from 'ghoomna', to spin. Women turn in slow circles so that their wide, bright skirts flare out like opening flowers.",
        points: [
          "Step gracefully in a circle with the other dancers.",
          "Turn on the spot, letting your skirt swing out fully.",
          "Raise and lower your hands softly, snapping your fingers on the beat.",
        ],
        quiz: {
          question: "What does 'ghoomna' mean?",
          options: ["To jump", "To spin", "To clap"],
          answer: 1,
        },
      },
      fighting: {
        kind: "sport",
        title: "Camel Racing",
        intro:
          "At desert fairs such as Pushkar, decorated camels thunder across the sand. A racing camel can keep up a surprising speed — but staying on its back is the real skill.",
        points: [
          "Mount while the camel is kneeling, and lean back as it rises hind legs first.",
          "Grip with your knees and move with the camel's rolling stride.",
          "Steer with the rein tied to a peg in its nose, using gentle pulls.",
        ],
        quiz: {
          question: "Which fair is famous for camel races?",
          options: ["Kumbh Mela", "Hornbill Festival", "Pushkar Fair"],
          answer: 2,
        },
      },
    },
  },
];

/** Order of the stops on the trail, from first level to last. */
const TRAIL = [
  "kashmir",
  "himachal-pradesh",
  "punjab",
  "haryana",
  "uttarakhand",
  "uttar-pradesh",
  "bihar",
  "sikkim",
  "west-bengal",
  "assam",
  "arunachal-pradesh",
  "nagaland",
  "manipur",
  "mizoram",
  "tripura",
  "meghalaya",
  "jharkhand",
  "odisha",
  "chhattisgarh",
  "andhra-pradesh",
  "tamil-nadu",
  "kerala",
  "karnataka",
  "goa",
  "telangana",
  "maharashtra",
  "madhya-pradesh",
  "gujarat",
  "rajasthan",
];

export const PLACES: Place[] = TRAIL.flatMap((id) => {
  const place = ALL_PLACES.find((candidate) => candidate.id === id);
  return place ? [place] : [];
});

export const PLACE_IDS = PLACES.map((place) => place.id);
