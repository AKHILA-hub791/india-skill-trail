/** Three legendary works for every place on the trail, keyed by place id. */
export type Work = {
  title: string;
  author: string;
  /** Year or century, as readers would say it. */
  date: string;
  language: string;
  form: string;
  about: string;
};

const work = (
  title: string,
  author: string,
  date: string,
  language: string,
  form: string,
  about: string,
): Work => ({ title, author, date, language, form, about });

export const BOOKS: Record<string, Work[]> = {
  kashmir: [
    work("Rajatarangini", "Kalhana", "12th century", "Sanskrit", "Verse chronicle", "“River of Kings”: the story of Kashmir's rulers told in verse, and one of the earliest works of history written in India."),
    work("Kathasaritsagara", "Somadeva", "11th century", "Sanskrit", "Story collection", "“Ocean of the Streams of Story”: hundreds of nested tales of kings, thieves and spirits, written for a queen of Kashmir."),
    work("Vakhs of Lal Ded", "Lal Ded", "14th century", "Kashmiri", "Mystic poetry", "Short, sharp verses by a wandering woman saint, still quoted in everyday Kashmiri speech."),
  ],
  "himachal-pradesh": [
    work("Usne Kaha Tha", "Chandradhar Sharma Guleri", "1915", "Hindi", "Short story", "A soldier in the trenches keeps a promise made to a childhood love. The author's family came from Guler in Kangra."),
    work("Lal Tin Ki Chhat", "Nirmal Verma", "1974", "Hindi", "Novel", "“The Red Tin Roof”: a girl's lonely winter in a hill town, by the Shimla-born writer who won the Jnanpith Award."),
    work("Jhutha Sach", "Yashpal", "1958–60", "Hindi", "Novel", "A two-volume novel of Partition and its aftermath, by a revolutionary with roots in the Kangra hills."),
  ],
  punjab: [
    work("Heer", "Waris Shah", "1766", "Punjabi", "Verse romance", "The best-loved telling of Heer and Ranjha, the lovers whose story is still sung across both Punjabs."),
    work("Pinjar", "Amrita Pritam", "1950", "Punjabi", "Novel", "“The Skeleton”: Puro is abducted before Partition and finds the strength to rescue others."),
    work("Marhi Da Deeva", "Gurdial Singh", "1964", "Punjabi", "Novel", "“The Lamp of the Tomb”: a landless farm worker's life in rural Punjab, told with rare honesty."),
  ],
  haryana: [
    work("Harshacharita", "Banabhatta", "7th century", "Sanskrit", "Biography", "The life of King Harsha, whose family ruled from Thanesar, written by the poet of his own court."),
    work("Bhagavad Gita", "Traditionally Vyasa", "Ancient", "Sanskrit", "Sacred poem", "Krishna's counsel to Arjuna before battle. The dialogue is set on the field of Kurukshetra, in today's Haryana."),
    work("Musaddas-e-Hali", "Altaf Hussain Hali", "1879", "Urdu", "Long poem", "A poem on the rise and decline of a civilisation, by the poet of Panipat who helped modernise Urdu verse."),
  ],
  uttarakhand: [
    work("Rajula Malushahi", "Kumaoni bards", "Oral tradition", "Kumaoni", "Ballad epic", "The love of a trader's daughter and a Katyuri king, sung through the night by the bards of Kumaon."),
    work("Chidambara", "Sumitranandan Pant", "1958", "Hindi", "Poetry", "Selected poems of the nature poet from Kausani, honoured with the Jnanpith Award."),
    work("Man-Eaters of Kumaon", "Jim Corbett", "1944", "English", "Memoir", "True stories of tracking tigers through the Kumaon hills, by a hunter who became a conservationist."),
  ],
  "uttar-pradesh": [
    work("Ramcharitmanas", "Tulsidas", "16th century", "Awadhi", "Epic poem", "The story of Rama retold in the people's own language. It is still recited in homes and performed each year as Ramlila."),
    work("Godan", "Munshi Premchand", "1936", "Hindi", "Novel", "“The Gift of a Cow”: the farmer Hori longs for one cow, and debt closes in. A landmark of Hindi fiction."),
    work("Madhushala", "Harivansh Rai Bachchan", "1935", "Hindi", "Poetry", "“The Tavern”: 135 quatrains in which wine, cup and tavern become a way to speak about life."),
  ],
  bihar: [
    work("Padavali", "Vidyapati", "14th–15th century", "Maithili", "Love songs", "Songs of Radha and Krishna by the poet of Mithila, which shaped poetry across eastern India."),
    work("Maila Anchal", "Phanishwar Nath Renu", "1954", "Hindi", "Novel", "“The Soiled Border”: a young doctor in a village of Purnia, written with the sounds and songs of the place."),
    work("Rashmirathi", "Ramdhari Singh Dinkar", "1952", "Hindi", "Narrative poem", "The Mahabharata seen through Karna, the hero judged by his birth rather than his worth."),
  ],
  sikkim: [
    work("History of Sikkim", "Thutob Namgyal and Yeshe Dolma", "1908", "Tibetan", "Royal chronicle", "The kingdom's own account of its past, compiled by its king and queen."),
    work("The King's Harvest", "Chetan Raj Shrestha", "2013", "English", "Novellas", "Two tales of Sikkim: a murder that is not as simple as it looks, and a farmer who walks to meet his king."),
    work("The Light of His Clan", "Chetan Raj Shrestha", "2015", "English", "Novel", "A sharp, funny portrait of an ageing politician and his family in Gangtok."),
  ],
  "west-bengal": [
    work("Gitanjali", "Rabindranath Tagore", "1910", "Bengali", "Poetry", "“Song Offerings”: its English version helped make Tagore the first Asian winner of the Nobel Prize in Literature."),
    work("Pather Panchali", "Bibhutibhushan Bandyopadhyay", "1929", "Bengali", "Novel", "“Song of the Road”: Apu and Durga's childhood in a poor village, later filmed by Satyajit Ray."),
    work("Anandamath", "Bankim Chandra Chattopadhyay", "1882", "Bengali", "Novel", "A tale of rebel monks set around the 1770s famine. The song Vande Mataram appears in it."),
  ],
  assam: [
    work("Saptakanda Ramayana", "Madhava Kandali", "14th century", "Assamese", "Epic poem", "One of the earliest Ramayanas in a modern Indian language of the north, full of everyday Assamese life."),
    work("Burhi Aair Sadhu", "Lakshminath Bezbaroa", "1911", "Assamese", "Folk tales", "“Grandmother's Tales”: the folk stories, including Tejimola, that generations of Assamese children grew up with."),
    work("The Moth-Eaten Howdah of the Tusker", "Indira Goswami", "1988", "Assamese", "Novel", "Widows in a declining monastery estate push against the rules that bind them."),
  ],
  "arunachal-pradesh": [
    work("Paharor Xile Xile", "Lummer Dai", "1961", "Assamese", "Novel", "Regarded as the first novel by a writer from Arunachal, rooted in the life of the Adi people."),
    work("Mauna Ounth Mukhar Hriday", "Yeshe Dorjee Thongchi", "Early 2000s", "Assamese", "Novel", "“Silent Lips, Murmuring Heart”: people of different tribes meet while building a road. Sahitya Akademi Award, 2005."),
    work("The Legends of Pensam", "Mamang Dai", "2006", "English", "Linked stories", "Tales of an Adi village where memory, spirits and change live side by side."),
  ],
  nagaland: [
    work("When the River Sleeps", "Easterine Kire", "2014", "English", "Novel", "A lone hunter seeks a magical stone from a sleeping river. Winner of The Hindu Literary Prize."),
    work("These Hills Called Home", "Temsula Ao", "2006", "English", "Short stories", "Ordinary Naga lives caught up in decades of conflict, told with quiet force."),
    work("A Naga Village Remembered", "Easterine Kire", "2003", "English", "Novel", "The warrior village of Khonoma and its stand against the British in the 19th century."),
  ],
  manipur: [
    work("Khamba Thoibi Sheireng", "Hijam Anganghal", "1940", "Manipuri", "Epic poem", "The great romance of orphan Khamba and princess Thoibi of Moirang, drawn from the songs of the bards."),
    work("Cheitharol Kumbaba", "Royal court scribes", "From the 15th century", "Manipuri", "Royal chronicle", "The court record of Manipur's kings, kept up by scribes for centuries."),
    work("Boro Saheb Ongbi Sanatombi", "M. K. Binodini Devi", "1976", "Manipuri", "Novel", "A Manipuri princess and a British officer, written by the daughter of a Manipur king."),
  ],
  mizoram: [
    work("Hawilopari", "L. Biakliana", "1936", "Mizo", "Novel", "Known as the first Mizo novel, written by an author still in his teens."),
    work("Rinawmin", "James Dokhuma", "20th century", "Mizo", "Novel", "A novel of the troubled years after the 1966 uprising, by a writer who had lived through them."),
    work("Zorami", "Malsawmi Jacob", "2015", "English", "Novel", "“A Redemption Song”: one woman's path to healing, set against the years of insurgency."),
  ],
  tripura: [
    work("Rajmala", "Court poets of Tripura", "From the 15th century", "Bengali", "Verse chronicle", "The kings of Tripura in verse, begun under Dharma Manikya and continued by later courts."),
    work("Hachuk Khurio", "Sudhanwa Debbarma", "1987", "Kokborok", "Novel", "“In the Lap of the Hills”: the first modern novel in Kokborok."),
    work("Rajarshi", "Rabindranath Tagore", "1887", "Bengali", "Historical novel", "A king of Tripura gives up animal sacrifice after a child's question. Tagore was a friend of the royal family."),
  ],
  meghalaya: [
    work("Ki Sngi Barim U Hynniew Trep", "Soso Tham", "1930s", "Khasi", "Long poem", "“The Old Days of the Khasis”: a schoolteacher's masterpiece on the myths and memory of his people."),
    work("Katta Agana", "Garo storytellers", "Oral tradition", "Garo", "Oral epic", "The adventures of the hero Dikki, handed down by the Garo people by word of mouth."),
    work("Around the Hearth", "Kynpham Sing Nongkynrih", "2007", "English", "Legends", "Khasi legends of how the world, its hills and its creatures came to be."),
  ],
  jharkhand: [
    work("Aranyer Adhikar", "Mahasweta Devi", "1977", "Bengali", "Historical novel", "“Right to the Forest”: Birsa Munda's uprising in the forests of today's Jharkhand. Sahitya Akademi Award winner."),
    work("Nagare Ki Tarah Bajte Shabd", "Nirmala Putul", "2004", "Santali and Hindi", "Poetry", "“Words That Sound Like Drums”: a Santhal woman from Dumka speaks for her land and for herself."),
    work("The Mysterious Ailment of Rupi Baskey", "Hansda Sowvendra Shekhar", "2014", "English", "Novel", "A strong Santhal farm woman falls strangely ill, in a village alive with gossip and magic."),
  ],
  odisha: [
    work("Sarala Mahabharata", "Sarala Das", "15th century", "Odia", "Epic poem", "A farmer-poet's bold retelling of the Mahabharata, a founding work of Odia literature."),
    work("Chha Mana Atha Guntha", "Fakir Mohan Senapati", "1902", "Odia", "Novel", "“Six Acres and a Third”: a sly satire of a greedy landlord, and a landmark of realist Indian fiction."),
    work("Paraja", "Gopinath Mohanty", "1945", "Odia", "Novel", "A tribal family in the hills of Koraput struggles to keep its freedom from a moneylender."),
  ],
  chhattisgarh: [
    work("Lorik-Chanda", "Folk singers of Chhattisgarh", "Oral tradition", "Chhattisgarhi", "Oral epic", "Also called Chandaini: Lorik and Chanda elope, in a tale sung to bamboo pipes and acted on village stages."),
    work("Chand Ka Munh Tedha Hai", "G. M. Muktibodh", "1964", "Hindi", "Poetry", "“The Moon Wears a Crooked Smile”: dark, dreamlike poems by a poet who taught in Rajnandgaon."),
    work("Deewar Mein Ek Khirkee Rahati Thi", "Vinod Kumar Shukla", "1997", "Hindi", "Novel", "“A Window Lived in a Wall”: a young couple's small room opens onto a world of wonder."),
  ],
  "andhra-pradesh": [
    work("Andhra Mahabharatam", "Nannaya, Tikkana and Errana", "11th–14th century", "Telugu", "Epic poem", "Three poets across three centuries brought the Mahabharata into Telugu, and gave Telugu literature its start."),
    work("Kanyasulkam", "Gurajada Apparao", "1897", "Telugu", "Play", "A biting comedy against the sale of child brides, first staged in Vizianagaram in 1892."),
    work("Maha Prasthanam", "Sri Sri", "1950", "Telugu", "Poetry", "“The Great Journey”: fiery poems that changed the sound of modern Telugu verse."),
  ],
  "tamil-nadu": [
    work("Tirukkural", "Thiruvalluvar", "Ancient", "Tamil", "Couplets", "1,330 two-line verses on virtue, wealth and love, quoted by Tamils every day."),
    work("Silappatikaram", "Ilango Adigal", "Around the 5th century", "Tamil", "Epic poem", "“The Tale of an Anklet”: Kannagi's grief at an unjust verdict brings down the city of Madurai."),
    work("Ponniyin Selvan", "Kalki Krishnamurthy", "1950–54", "Tamil", "Historical novel", "Spies, loyalty and the Chola throne, in the adventure that Tamil readers have never stopped loving."),
  ],
  kerala: [
    work("Adhyatma Ramayanam", "Thunchaththu Ezhuthachan", "16th century", "Malayalam", "Epic poem", "A parrot sings the Ramayana. Families read it aloud through the rainy month of Karkidakam."),
    work("Chemmeen", "Thakazhi Sivasankara Pillai", "1956", "Malayalam", "Novel", "“Prawns”: a love story on the Kerala coast, ruled by the sea and the beliefs of its fishing people."),
    work("Khasakkinte Itihasam", "O. V. Vijayan", "1969", "Malayalam", "Novel", "“The Legends of Khasak”: a teacher arrives in a remote village where myth and daily life blur."),
  ],
  karnataka: [
    work("Kavirajamarga", "Court of Amoghavarsha", "9th century", "Kannada", "Poetics", "“The Royal Path of Poets”: the earliest surviving literary work in Kannada."),
    work("Sri Ramayana Darshanam", "Kuvempu", "1949", "Kannada", "Epic poem", "A modern vision of the Ramayana that won Kannada its first Jnanpith Award."),
    work("Samskara", "U. R. Ananthamurthy", "1965", "Kannada", "Novel", "A death in a Brahmin village raises a question no one dares to answer."),
  ],
  goa: [
    work("Kristapurana", "Thomas Stephens", "1616", "Marathi and Konkani", "Epic poem", "The story of Christ told in the metre of Marathi devotional poetry, by an English Jesuit in Goa."),
    work("Sorrowing Lies My Land", "Lambert Mascarenhas", "1955", "English", "Novel", "A village family and the longing for freedom in Goa under Portuguese rule."),
    work("Acchev", "Pundalik Naik", "1977", "Konkani", "Novel", "“The Upheaval”: mining arrives and a farming village comes apart."),
  ],
  telangana: [
    work("Andhra Mahabhagavatam", "Bammera Potana", "15th century", "Telugu", "Epic poem", "Tender Telugu verses on Krishna by a farmer-poet who, tradition says, would dedicate them to no king."),
    work("Chillara Devullu", "Dasarathi Rangacharya", "1969", "Telugu", "Novel", "“The Lesser Deities”: village life under the Nizam, in the speech of Telangana's own people."),
    work("Viswambhara", "C. Narayana Reddy", "1980", "Telugu", "Long poem", "Humanity's journey through the ages in free verse. It won the Jnanpith Award."),
  ],
  maharashtra: [
    work("Dnyaneshwari", "Sant Dnyaneshwar", "1290", "Marathi", "Sacred commentary", "The Bhagavad Gita explained in Marathi verse by a teenage saint, so everyone could understand it."),
    work("Tukaram Gatha", "Sant Tukaram", "17th century", "Marathi", "Devotional songs", "Thousands of plain-spoken abhangs, sung by pilgrims walking to Pandharpur."),
    work("Mrityunjay", "Shivaji Sawant", "1967", "Marathi", "Novel", "The Mahabharata's Karna tells his own story, joined by the voices of those around him."),
  ],
  "madhya-pradesh": [
    work("Meghaduta", "Kalidasa", "Around the 5th century", "Sanskrit", "Lyric poem", "“The Cloud Messenger”: a lonely exile sends word home by cloud, over Vidisha and Ujjain."),
    work("Jhansi Ki Rani", "Subhadra Kumari Chauhan", "1930", "Hindi", "Ballad", "“Khoob ladi mardani…”: the ballad every Hindi schoolchild knows, by a poet who made Jabalpur her home."),
    work("Viklang Shraddha Ka Daur", "Harishankar Parsai", "1980", "Hindi", "Satire", "Witty, stinging essays on politics and hypocrisy from Jabalpur's great satirist."),
  ],
  gujarat: [
    work("Saraswatichandra", "Govardhanram Tripathi", "1887–1901", "Gujarati", "Novel", "Two lovers, a broken engagement and a changing India, across four grand volumes."),
    work("My Experiments with Truth", "M. K. Gandhi", "1925–29", "Gujarati", "Autobiography", "Gandhi's frank account of his own mistakes and convictions, first published week by week."),
    work("Poems of Narsinh Mehta", "Narsinh Mehta", "15th century", "Gujarati", "Devotional songs", "Songs by Gujarat's first great poet, among them “Vaishnav Jan To”, which Gandhi loved."),
  ],
  rajasthan: [
    work("Prithviraj Raso", "Traditionally Chand Bardai", "Medieval", "Braj and Rajasthani", "Heroic epic", "The battles and loves of Prithviraj Chauhan, grown over centuries of telling."),
    work("Padavali of Mirabai", "Mirabai", "16th century", "Rajasthani and Braj", "Devotional songs", "A princess of Merta leaves palace life for Krishna. Her songs are still sung all over India."),
    work("Batan Ri Phulwari", "Vijaydan Detha", "From 1960", "Rajasthani", "Folk tales", "“Garden of Tales”: Rajasthan's folk stories retold over many volumes. One of them inspired the film Paheli."),
  ],
};

export function booksFor(placeId: string): Work[] {
  return BOOKS[placeId] ?? [];
}
