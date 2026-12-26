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
          options: ["To kill the roots", "To make the fruit red", "To rest so they flower in spring"],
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
        points: [
          "Nomoskar — Hello",
          "Apuni kene ase? — How are you?",
          "Dhonyobad — Thank you",
        ],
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
          options: ["It is the oldest Naga language", "It lets different tribes talk to each other", "It is used only in songs"],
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
          options: ["It is carried in pots", "Each terrace has its own well", "It flows down from the terrace above"],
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
        points: [
          "Chibai — Greetings",
          "I dam em? — Are you well?",
          "Ka lawm e — Thank you",
        ],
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
          options: ["It is too far to walk to", "So the soil and forest can recover", "It is used for grazing cattle"],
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
          options: ["Lift your opponent off the ground", "Push them out of the circle", "Pin their shoulders down"],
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
          options: ["It is served cold", "Vegetables are cooked in with the lentils", "It has no spices"],
          answer: 1,
        },
      },
      language: {
        title: "Odia",
        intro:
          "Odia letters are famously round. One explanation is that they were once written on palm leaves, where straight lines would have split the leaf.",
        points: [
          "Namaskar — Hello",
          "Kemiti achha? — How are you?",
          "Dhanyabad — Thank you",
        ],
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
        points: [
          "Hau — Yes",
          "Nakko — No, I don't want it",
          "Kaiku? — Why?",
        ],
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
          options: ["The water fills the next tank", "The water is lost to the sea", "The bank is broken on purpose"],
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
];

/** Order of the stops on the trail, from first level to last. */
const TRAIL = [
  "kashmir",
  "himachal-pradesh",
  "punjab",
  "uttar-pradesh",
  "bihar",
  "west-bengal",
  "assam",
  "nagaland",
  "manipur",
  "mizoram",
  "odisha",
  "andhra-pradesh",
  "tamil-nadu",
  "kerala",
  "karnataka",
  "telangana",
  "maharashtra",
];

export const PLACES: Place[] = TRAIL.flatMap((id) => {
  const place = ALL_PLACES.find((candidate) => candidate.id === id);
  return place ? [place] : [];
});

export const PLACE_IDS = PLACES.map((place) => place.id);
