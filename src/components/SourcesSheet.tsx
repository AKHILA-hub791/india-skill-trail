import { BookMarked } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

/**
 * Where the words, images and models in Bharat Quest come from — a small
 * Sources sheet, so a reader can check the app's claims.
 */

type SourceRow = { label: string; value: string; note: string };

const DATA: SourceRow[] = [
  {
    label: "Dishes",
    value: "145, five a state",
    note: "Written for this project from general knowledge of each state's kitchen. They are names and short recipes, not copied text.",
  },
  {
    label: "Phrasebooks",
    value: "4 places, 50 phrases each",
    note: "Everyday phrases in Hindi, Bengali, Tamil and Telugu, written in Latin letters and transliterated to the state's script by Sarvam before speaking.",
  },
  {
    label: "Legendary works",
    value: "87, three a state",
    note: "Titles, authors, dates and languages of well-known works of each state, from general knowledge.",
  },
  {
    label: "Crops",
    value: "One a state",
    note: "The crop a state is best known for — cotton for Telangana, apples for Himachal, saffron for Kashmir.",
  },
  {
    label: "Fighting arts",
    value: "17 arts, 12 sports",
    note: "Each art's weapon, outfit and move names, written from general knowledge of the art and listed state by state below.",
  },
];

/** The fighting art (or traditional sport) of each state, as the trail teaches it. */
const ARTS: [string, string, string][] = [
  ["Kashmir", "Sqay", "art"],
  ["Himachal Pradesh", "Thoda", "sport"],
  ["Punjab", "Gatka", "art"],
  ["Haryana", "Kabaddi", "sport"],
  ["Uttarakhand", "Chholiya", "art"],
  ["Uttar Pradesh", "Kushti (Pehlwani)", "art"],
  ["Bihar", "Pari-Khanda", "art"],
  ["Sikkim", "Archery", "sport"],
  ["West Bengal", "Lathi Khela", "art"],
  ["Assam", "Khomlainai", "art"],
  ["Arunachal Pradesh", "Babo Rope Swinging", "sport"],
  ["Nagaland", "Aki Kiti", "art"],
  ["Manipur", "Thang-Ta", "art"],
  ["Mizoram", "Inbuan", "art"],
  ["Tripura", "Boat Racing", "sport"],
  ["Meghalaya", "Teer", "sport"],
  ["Jharkhand", "Hockey", "sport"],
  ["Odisha", "Paika Akhada", "art"],
  ["Chhattisgarh", "Gedi", "sport"],
  ["Andhra Pradesh", "Kathi Samu", "art"],
  ["Tamil Nadu", "Silambam", "art"],
  ["Kerala", "Kalaripayattu", "art"],
  ["Karnataka", "Garadi Kusti", "art"],
  ["Goa", "Football", "sport"],
  ["Telangana", "Karra Samu", "art"],
  ["Maharashtra", "Mardani Khel", "art"],
  ["Madhya Pradesh", "Mallakhamb", "sport"],
  ["Gujarat", "Kite Fighting", "sport"],
  ["Rajasthan", "Camel Racing", "sport"],
];

/** The dance form the trail teaches for each state. */
const DANCES: [string, string][] = [
  ["Kashmir", "Rouf"],
  ["Himachal Pradesh", "Nati"],
  ["Punjab", "Bhangra"],
  ["Haryana", "Phag"],
  ["Uttarakhand", "Jhora"],
  ["Uttar Pradesh", "Kathak"],
  ["Bihar", "Jat-Jatin"],
  ["Sikkim", "Singhi Chham"],
  ["West Bengal", "Purulia Chhau"],
  ["Assam", "Bihu"],
  ["Arunachal Pradesh", "Ponung"],
  ["Nagaland", "Chang Lo"],
  ["Manipur", "Manipuri Ras Leela"],
  ["Mizoram", "Cheraw"],
  ["Tripura", "Hojagiri"],
  ["Meghalaya", "Wangala"],
  ["Jharkhand", "Jhumair"],
  ["Odisha", "Odissi"],
  ["Chhattisgarh", "Panthi"],
  ["Andhra Pradesh", "Kuchipudi"],
  ["Tamil Nadu", "Bharatanatyam"],
  ["Kerala", "Kathakali"],
  ["Karnataka", "Yakshagana"],
  ["Goa", "Fugdi"],
  ["Telangana", "Perini Sivatandavam"],
  ["Maharashtra", "Lavani"],
  ["Madhya Pradesh", "Matki"],
  ["Gujarat", "Garba"],
  ["Rajasthan", "Ghoomar"],
];

/** The legendary works the reading room offers, three a state. */
const WORKS: [string, string][] = [
  ["Kashmir", "Rajatarangini — Kalhana · Kathasaritsagara — Somadeva · Vakhs of Lal Ded — Lal Ded"],
  [
    "Himachal Pradesh",
    "Usne Kaha Tha — Chandradhar Sharma Guleri · Lal Tin Ki Chhat — Nirmal Verma · Jhutha Sach — Yashpal",
  ],
  ["Punjab", "Heer — Waris Shah · Pinjar — Amrita Pritam · Marhi Da Deeva — Gurdial Singh"],
  [
    "Haryana",
    "Harshacharita — Banabhatta · Bhagavad Gita — Traditionally Vyasa · Musaddas-e-Hali — Altaf Hussain Hali",
  ],
  [
    "Uttarakhand",
    "Rajula Malushahi — Kumaoni bards · Chidambara — Sumitranandan Pant · Man-Eaters of Kumaon — Jim Corbett",
  ],
  [
    "Uttar Pradesh",
    "Ramcharitmanas — Tulsidas · Godan — Munshi Premchand · Madhushala — Harivansh Rai Bachchan",
  ],
  [
    "Bihar",
    "Padavali — Vidyapati · Maila Anchal — Phanishwar Nath Renu · Rashmirathi — Ramdhari Singh Dinkar",
  ],
  [
    "Sikkim",
    "History of Sikkim — Thutob Namgyal and Yeshe Dolma · The King's Harvest — Chetan Raj Shrestha · The Light of His Clan — Chetan Raj Shrestha",
  ],
  [
    "West Bengal",
    "Gitanjali — Rabindranath Tagore · Pather Panchali — Bibhutibhushan Bandyopadhyay · Anandamath — Bankim Chandra Chattopadhyay",
  ],
  [
    "Assam",
    "Saptakanda Ramayana — Madhava Kandali · Burhi Aair Sadhu — Lakshminath Bezbaroa · The Moth-Eaten Howdah of the Tusker — Indira Goswami",
  ],
  [
    "Arunachal Pradesh",
    "Paharor Xile Xile — Lummer Dai · Mauna Ounth Mukhar Hriday — Yeshe Dorjee Thongchi · The Legends of Pensam — Mamang Dai",
  ],
  [
    "Nagaland",
    "When the River Sleeps — Easterine Kire · These Hills Called Home — Temsula Ao · A Naga Village Remembered — Easterine Kire",
  ],
  [
    "Manipur",
    "Khamba Thoibi Sheireng — Hijam Anganghal · Cheitharol Kumbaba — Royal court scribes · Boro Saheb Ongbi Sanatombi — M. K. Binodini Devi",
  ],
  ["Mizoram", "Hawilopari — L. Biakliana · Rinawmin — James Dokhuma · Zorami — Malsawmi Jacob"],
  [
    "Tripura",
    "Rajmala — Court poets of Tripura · Hachuk Khurio — Sudhanwa Debbarma · Rajarshi — Rabindranath Tagore",
  ],
  [
    "Meghalaya",
    "Ki Sngi Barim U Hynniew Trep — Soso Tham · Katta Agana — Garo storytellers · Around the Hearth — Kynpham Sing Nongkynrih",
  ],
  [
    "Jharkhand",
    "Aranyer Adhikar — Mahasweta Devi · Nagare Ki Tarah Bajte Shabd — Nirmala Putul · The Mysterious Ailment of Rupi Baskey — Hansda Sowvendra Shekhar",
  ],
  [
    "Odisha",
    "Sarala Mahabharata — Sarala Das · Chha Mana Atha Guntha — Fakir Mohan Senapati · Paraja — Gopinath Mohanty",
  ],
  [
    "Chhattisgarh",
    "Lorik-Chanda — Folk singers of Chhattisgarh · Chand Ka Munh Tedha Hai — G. M. Muktibodh · Deewar Mein Ek Khirkee Rahati Thi — Vinod Kumar Shukla",
  ],
  [
    "Andhra Pradesh",
    "Andhra Mahabharatam — Nannaya, Tikkana and Errana · Kanyasulkam — Gurajada Apparao · Maha Prasthanam — Sri Sri",
  ],
  [
    "Tamil Nadu",
    "Tirukkural — Thiruvalluvar · Silappatikaram — Ilango Adigal · Ponniyin Selvan — Kalki Krishnamurthy",
  ],
  [
    "Kerala",
    "Adhyatma Ramayanam — Thunchaththu Ezhuthachan · Chemmeen — Thakazhi Sivasankara Pillai · Khasakkinte Itihasam — O. V. Vijayan",
  ],
  [
    "Karnataka",
    "Kavirajamarga — Court of Amoghavarsha · Sri Ramayana Darshanam — Kuvempu · Samskara — U. R. Ananthamurthy",
  ],
  [
    "Goa",
    "Kristapurana — Thomas Stephens · Sorrowing Lies My Land — Lambert Mascarenhas · Acchev — Pundalik Naik",
  ],
  [
    "Telangana",
    "Andhra Mahabhagavatam — Bammera Potana · Chillara Devullu — Dasarathi Rangacharya · Viswambhara — C. Narayana Reddy",
  ],
  [
    "Maharashtra",
    "Dnyaneshwari — Sant Dnyaneshwar · Tukaram Gatha — Sant Tukaram · Mrityunjay — Shivaji Sawant",
  ],
  [
    "Madhya Pradesh",
    "Meghaduta — Kalidasa · Jhansi Ki Rani — Subhadra Kumari Chauhan · Viklang Shraddha Ka Daur — Harishankar Parsai",
  ],
  [
    "Gujarat",
    "Saraswatichandra — Govardhanram Tripathi · My Experiments with Truth — M. K. Gandhi · Poems of Narsinh Mehta — Narsinh Mehta",
  ],
  [
    "Rajasthan",
    "Prithviraj Raso — Traditionally Chand Bardai · Padavali of Mirabai — Mirabai · Batan Ri Phulwari — Vijaydan Detha",
  ],
];

/** Where the dances and the works were checked. */
const CULTURE_REFERENCES: { label: string; url: string; note: string }[] = [
  {
    label: "Folk Dances of India — state-wise list",
    url: "https://www.bookofexams.in/notes/folk-dances-of-india-state-wise/",
    note: "Used to check the dance named for each state: Rouf for Kashmir, Nati for Himachal, Bhangra for Punjab, Phag for Haryana, Jat-Jatin for Bihar, Singhi Chham for Sikkim, Cheraw for Mizoram, Hojagiri for Tripura and so on.",
  },
  {
    label: "Folk Dances of India — Testbook",
    url: "https://testbook.com/prep/upsc/folk-dances-of-india/",
    note: "A second state-wise list, with the dances of the North-East and the Himalaya.",
  },
  {
    label: "Sahitya Akademi",
    url: "https://sahitya-akademi.gov.in",
    note: "India's national academy of letters — the general reference for the authors, languages and dates of the works in the reading room.",
  },
];

/** The language the trail teaches for each state. */
const LANGUAGES: [string, string][] = [
  ["Kashmir", "Kashmiri (Koshur)"],
  ["Himachal Pradesh", "Pahari (Kangri)"],
  ["Punjab", "Punjabi"],
  ["Haryana", "Haryanvi"],
  ["Uttarakhand", "Kumaoni & Garhwali"],
  ["Uttar Pradesh", "Hindi"],
  ["Bihar", "Bhojpuri"],
  ["Sikkim", "Nepali"],
  ["West Bengal", "Bengali (Bangla)"],
  ["Assam", "Assamese"],
  ["Arunachal Pradesh", "Many Tongues, One Link"],
  ["Nagaland", "Nagamese"],
  ["Manipur", "Meiteilon (Manipuri)"],
  ["Mizoram", "Mizo"],
  ["Tripura", "Kokborok"],
  ["Meghalaya", "Khasi"],
  ["Jharkhand", "Santali"],
  ["Odisha", "Odia"],
  ["Chhattisgarh", "Chhattisgarhi"],
  ["Andhra Pradesh", "Telugu"],
  ["Tamil Nadu", "Tamil"],
  ["Kerala", "Malayalam"],
  ["Karnataka", "Kannada"],
  ["Goa", "Konkani"],
  ["Telangana", "Dakhni"],
  ["Maharashtra", "Marathi"],
  ["Madhya Pradesh", "Bundeli"],
  ["Gujarat", "Gujarati"],
  ["Rajasthan", "Marwari"],
];

/** The crop each state's 3D field grows. */
const CROPS: [string, string][] = [
  ["Kashmir", "Saffron"],
  ["Himachal Pradesh", "Apples"],
  ["Punjab", "Wheat"],
  ["Haryana", "Basmati rice"],
  ["Uttarakhand", "Mandua millet"],
  ["Uttar Pradesh", "Sugarcane"],
  ["Bihar", "Rice"],
  ["Sikkim", "Large cardamom"],
  ["West Bengal", "Rice"],
  ["Assam", "Tea"],
  ["Arunachal Pradesh", "Hill rice"],
  ["Nagaland", "King chilli"],
  ["Manipur", "Rice"],
  ["Mizoram", "Ginger"],
  ["Tripura", "Pineapple"],
  ["Meghalaya", "Khasi mandarin"],
  ["Jharkhand", "Rice"],
  ["Odisha", "Rice"],
  ["Chhattisgarh", "Rice"],
  ["Andhra Pradesh", "Rice"],
  ["Tamil Nadu", "Rice"],
  ["Kerala", "Kuttanad rice"],
  ["Karnataka", "Coffee"],
  ["Goa", "Coconut"],
  ["Telangana", "Cotton"],
  ["Maharashtra", "Sugarcane"],
  ["Madhya Pradesh", "Wheat"],
  ["Gujarat", "Groundnut"],
  ["Rajasthan", "Bajra"],
];

/** The five dishes of each state's 3D kitchen. */
const DISHES: [string, string][] = [
  ["Kashmir", "Rogan Josh · Yakhni · Dum Aloo · Haak Saag · Phirni"],
  ["Himachal Pradesh", "Chana Madra · Siddu · Dham · Babru · Tudkiya Bhath"],
  ["Punjab", "Sarson da Saag · Makki di Roti · Butter Chicken · Chole Bhature · Amritsari Kulcha"],
  ["Haryana", "Bajra Khichdi · Bathua Raita · Kachri ki Sabzi · Churma · Meethe Chawal"],
  ["Uttarakhand", "Kafuli · Aloo ke Gutke · Bhatt ki Churkani · Chainsoo · Bal Mithai"],
  ["Uttar Pradesh", "Awadhi Biryani · Tunday Kababi · Bedmi Puri · Malaiyo · Baingan ka Bharta"],
  ["Bihar", "Litti Chokha · Sattu Paratha · Thekua · Dal Pitha · Khaja"],
  ["Sikkim", "Momo · Thukpa · Gundruk · Phagshapa · Sel Roti"],
  ["West Bengal", "Shorshe Ilish · Aloo Posto · Kosha Mangsho · Cholar Dal · Sandesh"],
  ["Assam", "Masor Tenga · Duck Curry · Til Pitha · Khar · Xaak Bhaji"],
  ["Arunachal Pradesh", "Apong · Pika Pila · Bamboo Shoot Curry · Marua Roti · Lukter"],
  ["Nagaland", "Smoked Pork · Galho · Axone Chicken · Zutho · Naga Fish Curry"],
  ["Manipur", "Eromba · Ooti · Singju · Chak-Hao Kheer · Nga Thongba"],
  ["Mizoram", "Bai · Vawksa Rep · Sanpiau · Chhum Han · Misa Mach"],
  ["Tripura", "Mui Borok · Chakhwi · Wahan Mosdeng · Kosoi Bwtwi · Gonda"],
  ["Meghalaya", "Jadoh · Dohkhlieh · Pumaloi · Nakham Bitchi · Tungrymbai"],
  ["Jharkhand", "Litti · Rugra · Handia · Chilka Roti · Dhuska"],
  ["Odisha", "Dalma · Chhena Poda · Machha Besara · Pakhala · Chakuli Pitha"],
  ["Chhattisgarh", "Chila · Fara · Aamat · Muthia · Angakar Roti"],
  ["Andhra Pradesh", "Gongura Pachadi · Pulihora · Pesarattu · Chicken Pulusu · Bobbatlu"],
  ["Tamil Nadu", "Chettinad Chicken · Sambar · Rasam · Ven Pongal · Masala Dosa"],
  ["Kerala", "Kerala Fish Curry · Appam · Avial · Puttu · Semiya Payasam"],
  ["Karnataka", "Bisi Bele Bath · Mysore Pak · Ragi Mudde · Neer Dosa · Coorg Pandi Curry"],
  ["Goa", "Goan Fish Curry · Pork Vindaloo · Chicken Xacuti · Bebinca · Sannas"],
  ["Telangana", "Hyderabadi Biryani · Haleem · Mirchi ka Salan · Sarva Pindi · Qubani ka Meetha"],
  ["Maharashtra", "Vada Pav · Misal Pav · Puran Poli · Ukadiche Modak · Sabudana Khichdi"],
  ["Madhya Pradesh", "Poha · Bhutte ka Kees · Dal Bafla · Bhopali Seekh · Mawa Bati"],
  ["Gujarat", "Dhokla · Undhiyu · Thepla · Handvo · Shrikhand"],
  ["Rajasthan", "Dal Baati Churma · Laal Maas · Gatte ki Sabzi · Ker Sangri · Ghewar"],
];

/** Where the languages, crops and dishes were checked. */
const LIVING_REFERENCES: { label: string; url: string; note: string }[] = [
  {
    label: "Census of India — language tables",
    url: "https://censusindia.gov.in",
    note: "The Census lists every scheduled language and where it is spoken — Kashmiri, Punjabi, Malayalam, Tamil, Telugu and the rest — which is what each state's language lesson is chosen from.",
  },
  {
    label: "Official languages of the states",
    url: "https://www.jagranjosh.com/general-knowledge/list-of-official-languages-of-indian-states-and-union-territories-1624022980-1",
    note: "A state-wise list of official and second official languages, used to pick the language a state's lesson teaches.",
  },
  {
    label: "Crops of India — what every state grows",
    url: "https://soils.in/crops",
    note: "Used for the crop each field grows: cotton for Telangana, apples for Himachal, saffron for Kashmir, tea for Assam, coffee for Karnataka.",
  },
  {
    label: "Top crop-producing states (Economic Survey 2025-26)",
    url: "https://www.bookofexams.in/notes/top-crop-producing-states-in-india/",
    note: "The production table the crops were checked against — rice, wheat, cotton, tea, coffee, apple, saffron and the rest.",
  },
  {
    label: "Famous food of the Indian states",
    url: "https://yuvadigest.com/indian-states-and-their-famous-food/",
    note: "A state-wise dish list used to check the five dishes of each state, from litti chokha to dal baati churma and masor tenga.",
  },
  {
    label: "Indian cuisine map",
    url: "https://www.mapsofindia.com/maps/india/indian-cuisine-map.html",
    note: "A second state-wise list of dishes, used to check the kitchen's five dishes a state.",
  },
];

/** Where the fighting arts were checked. */
const REFERENCES: { label: string; url: string; note: string }[] = [
  {
    label: "Regional Martial Arts — Yuddha, ch. 15",
    url: "https://pustakalaya-org.github.io/vol20_yuddha/chapter15_regional_martial_arts.html",
    note: "A chapter on Kalaripayattu, Silambam, Gatka, Thang-ta, Pari-khanda, Sqay, Inbuan, Paika akhada, Lathi khela and Mardani khel, with the region each belongs to.",
  },
  {
    label: "Drishti IAS — Martial art forms in India",
    url: "https://www.drishtiias.com/daily-updates/daily-news-analysis/martial-art-forms-in-india",
    note: "A state-wise list used to check the art each state is known for, Sqay for Kashmir among them.",
  },
];

const ASSETS: SourceRow[] = [
  {
    label: "Dish photographs",
    value: "15 dishes",
    note: "Photos sent by the team for Kashmir, Himachal Pradesh and Punjab. The rest show the 3D plate.",
  },
  {
    label: "Textures and models",
    value: "Poly Haven, CC0",
    note: "Brick, concrete, terracotta plaster, plywood, two potted plants and a desk lamp, from polyhaven.com (see src/assets/library/CREDITS.md).",
  },
  {
    label: "3D scenes",
    value: "three.js",
    note: "The kitchen, fields, akhada, archery range and reading room are built in code with three.js shapes and these textures.",
  },
];

const SARVAM: { label: string; url: string; note: string }[] = [
  {
    label: "Sarvam 105B",
    url: "https://docs.sarvam.ai",
    note: "Ask the Guru chat, and the model picker's default",
  },
  {
    label: "Saaras v4",
    url: "https://docs.sarvam.ai",
    note: "Speech to text: voice questions and Say it",
  },
  {
    label: "Bulbul v4 Flash",
    url: "https://docs.sarvam.ai",
    note: "Text to speech in 11 languages",
  },
  {
    label: "Mayura + Sarvam-Translate",
    url: "https://docs.sarvam.ai",
    note: "Lesson translation in 23 languages",
  },
  {
    label: "Transliterate",
    url: "https://docs.sarvam.ai",
    note: "Roman letters to the language's own script",
  },
  {
    label: "Sarvam Vision (Document AI)",
    url: "https://docs.sarvam.ai",
    note: "Scan a page, read it and translate it",
  },
  {
    label: "Document translation",
    url: "https://docs.sarvam.ai",
    note: "A whole file translated, layout kept",
  },
  {
    label: "Content Studio",
    url: "https://docs.sarvam.ai",
    note: "Dubbing a video, cloning a voice",
  },
  { label: "Dictate", url: "https://docs.sarvam.ai", note: "Speech turned into finished text" },
  {
    label: "Sarvam Prism",
    url: "https://docs.sarvam.ai",
    note: "The decision model that picks a quiz answer with confidence",
  },
  {
    label: "Token Factory",
    url: "https://docs.sarvam.ai",
    note: "The open-weight chat models the Guru can use",
  },
  {
    label: "Voice Agents (Samvaad)",
    url: "https://indus.sarvam.ai",
    note: "Embed widget, off until the four ids are set",
  },
  { label: "Indus Cowork", url: "https://www.sarvam.ai/indus-cowork", note: "Linked from Studio" },
];

function Row({ row }: { row: SourceRow }) {
  return (
    <li className="rounded-lg border px-3 py-2">
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-semibold">{row.label}</span>
        <span className="text-xs text-muted-foreground">{row.value}</span>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{row.note}</p>
    </li>
  );
}

export function SourcesSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full gap-0 overflow-y-auto p-0 sm:max-w-xl">
        <SheetHeader className="border-b bg-panel-header px-6 pb-5 pt-7 text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Where this comes from
          </p>
          <SheetTitle className="font-display text-4xl font-normal leading-tight">
            Sources
          </SheetTitle>
          <SheetDescription className="text-sm text-muted-foreground">
            What was written for this project, what was photographed, and what is Sarvam's.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 px-6 py-6">
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              The words
            </h3>
            <ul className="mt-2 space-y-2">
              {DATA.map((row) => (
                <Row key={row.label} row={row} />
              ))}
            </ul>
          </section>

          <section>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              The pictures and models
            </h3>
            <ul className="mt-2 space-y-2">
              {ASSETS.map((row) => (
                <Row key={row.label} row={row} />
              ))}
            </ul>
          </section>

          <section>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Fighting arts by state
            </h3>
            <ul className="mt-2 grid grid-cols-1 gap-1 text-sm sm:grid-cols-2">
              {ARTS.map(([state, art, kind]) => (
                <li
                  key={state}
                  className="flex items-baseline justify-between gap-2 rounded border px-2 py-1"
                >
                  <span className="text-muted-foreground">{state}</span>
                  <span className="font-medium">
                    {art}
                    {kind === "sport" ? (
                      <span className="ml-1 text-xs text-muted-foreground">(sport)</span>
                    ) : null}
                  </span>
                </li>
              ))}
            </ul>
            <h4 className="mt-4 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Where the arts were checked
            </h4>
            <ul className="mt-2 space-y-2">
              {REFERENCES.map((item) => (
                <li key={item.label} className="rounded-lg border px-3 py-2">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm font-semibold underline underline-offset-4 hover:text-primary"
                  >
                    {item.label}
                  </a>
                  <p className="mt-1 text-sm text-muted-foreground">{item.note}</p>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Language, crop and dishes by state
            </h3>
            <ul className="mt-2 space-y-1 text-sm">
              {LANGUAGES.map(([state, language]) => {
                const crop = CROPS.find(([name]) => name === state)?.[1] ?? "";
                const dish = DISHES.find(([name]) => name === state)?.[1] ?? "";
                return (
                  <li key={state} className="rounded border px-2 py-1">
                    <span className="font-medium">{state}</span>
                    <span className="text-muted-foreground">
                      {" "}
                      · {language} · {crop}
                    </span>
                    <span className="block text-muted-foreground">{dish}</span>
                  </li>
                );
              })}
            </ul>
            <h4 className="mt-4 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Where the languages, crops and dishes were checked
            </h4>
            <ul className="mt-2 space-y-2">
              {LIVING_REFERENCES.map((item) => (
                <li key={item.label} className="rounded-lg border px-3 py-2">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm font-semibold underline underline-offset-4 hover:text-primary"
                  >
                    {item.label}
                  </a>
                  <p className="mt-1 text-sm text-muted-foreground">{item.note}</p>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Dance forms by state
            </h3>
            <ul className="mt-2 grid grid-cols-1 gap-1 text-sm sm:grid-cols-2">
              {DANCES.map(([state, dance]) => (
                <li
                  key={state}
                  className="flex items-baseline justify-between gap-2 rounded border px-2 py-1"
                >
                  <span className="text-muted-foreground">{state}</span>
                  <span className="font-medium">{dance}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Reading — the works by state
            </h3>
            <ul className="mt-2 space-y-1 text-sm">
              {WORKS.map(([state, list]) => (
                <li key={state} className="rounded border px-2 py-1">
                  <span className="font-medium">{state}</span>
                  <span className="block text-muted-foreground">{list}</span>
                </li>
              ))}
            </ul>
            <h4 className="mt-4 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Where the dances and works were checked
            </h4>
            <ul className="mt-2 space-y-2">
              {CULTURE_REFERENCES.map((item) => (
                <li key={item.label} className="rounded-lg border px-3 py-2">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm font-semibold underline underline-offset-4 hover:text-primary"
                  >
                    {item.label}
                  </a>
                  <p className="mt-1 text-sm text-muted-foreground">{item.note}</p>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              The Sarvam products
            </h3>
            <ul className="mt-2 space-y-2">
              {SARVAM.map((item) => (
                <li key={item.label} className="rounded-lg border px-3 py-2">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold underline underline-offset-4 hover:text-primary"
                  >
                    {item.label}
                  </a>
                  <p className="mt-1 text-sm text-muted-foreground">{item.note}</p>
                </li>
              ))}
            </ul>
          </section>

          <p className="text-xs text-muted-foreground">
            Built with three.js, TanStack Start and Lovable. Nothing here is copied from a book or a
            website: the lesson text was written for this project, and the facts are general
            knowledge of Indian food, languages and arts.
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function SourcesButton({ onOpen }: { onOpen: () => void }) {
  return (
    <Button variant="outline" size="sm" onClick={onOpen}>
      <BookMarked className="size-4" />
      Sources
    </Button>
  );
}
