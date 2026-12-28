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
