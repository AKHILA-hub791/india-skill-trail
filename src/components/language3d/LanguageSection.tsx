import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Check, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import { LanguageStreet, type StreetPhrase } from "@/components/language3d/LanguageStreet";
import { cropFor } from "@/data/crops";
import { dishesForPlace } from "@/data/dishes";
import { dishImage } from "@/data/dish-images";
import { PLACES, type Place } from "@/data/places";
import { phrasebookFor } from "@/data/phrasebooks";
import { stampFor } from "@/data/stamps";
import { phrasebookLanguage } from "@/lib/bulbul";

/**
 * The language tab: pick a city on the "Change language" screen, then stand in
 * its street and talk to the shopkeeper. Progress per state is kept in the
 * browser: words learned and missions done.
 */

type Progress = Record<string, { words: number; missions: number }>;

const STORAGE_KEY = "bharat-quest-language";

function readProgress(): Progress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return typeof parsed === "object" && parsed !== null ? (parsed as Progress) : {};
  } catch {
    return {};
  }
}

/** The phrases a state's street uses: its phrasebook, or its lesson's short list. */
export function phrasesFor(place: Place): StreetPhrase[] {
  const book = phrasebookFor(place.id);
  if (book) return book.flatMap((group) => group.phrases);
  return place.skills.language.points
    .map((point) => {
      const [phrase = point, ...rest] = point.split(" — ");
      return { phrase: phrase.trim(), meaning: rest.join(" — ").trim() || phrase.trim() };
    })
    .filter((item) => item.phrase.length > 0 && item.meaning.length > 0);
}

export function LanguageSection({
  placeId,
  onCorrect,
}: {
  placeId: string;
  onCorrect: () => void;
}) {
  const [selected, setSelected] = useState(placeId);
  const [picking, setPicking] = useState(false);
  const [progress, setProgress] = useState<Progress>({});

  useEffect(() => {
    setProgress(readProgress());
  }, []);

  const place = PLACES.find((item) => item.id === selected) ?? PLACES[0];
  const phrases = place ? phrasesFor(place) : [];
  const stamp = place ? stampFor(place.id) : null;
  const done = progress[selected] ?? { words: 0, missions: 0 };

  const finish = useCallback(() => {
    setProgress((prev) => {
      const next = {
        ...prev,
        [selected]: { words: 3, missions: 1 },
      };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Storage can be unavailable; progress then lasts for this visit.
      }
      return next;
    });
    onCorrect();
  }, [onCorrect, selected]);

  if (!place) return null;

  if (picking) {
    const current = PLACES.find((item) => item.id === selected);
    const currentStamp = current ? stampFor(current.id) : null;

    return (
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Button size="sm" variant="ghost" onClick={() => setPicking(false)}>
              <ArrowLeft className="size-4" /> Back to the street
            </Button>
          </div>
          <h3 className="font-display text-3xl leading-tight">Change language</h3>
          <p className="text-sm text-muted-foreground">
            Currently learning {current?.skills.language.title} in{" "}
            {currentStamp ? currentStamp.at : current?.name}. Your progress in each city is saved.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {PLACES.map((item) => {
            const saved = progress[item.id] ?? { words: 0, missions: 0 };
            const city = stampFor(item.id);
            const crop = cropFor(item.id);
            const isCurrent = item.id === selected;
            const photo = dishesForPlace(item.id)
              .map((dish) => dishImage(dish.id))
              .find(Boolean);
            const hue = `#${(crop.colour & 0xffffff).toString(16).padStart(6, "0")}`;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelected(item.id);
                  setPicking(false);
                }}
                className={`group overflow-hidden rounded-2xl border bg-card text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-md ${
                  isCurrent ? "border-primary ring-2 ring-primary/30" : ""
                }`}
              >
                <div className="relative h-36 w-full overflow-hidden">
                  {photo ? (
                    <img
                      src={photo}
                      alt={`A dish of ${item.name}`}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div
                      className="flex h-full w-full flex-col justify-end p-3"
                      style={{
                        background: `linear-gradient(160deg, ${hue}dd 0%, ${hue}88 55%, #ffffff22 100%)`,
                      }}
                    >
                      <p className="font-display text-xl leading-tight text-white drop-shadow">
                        {city?.monument}
                      </p>
                      <p className="text-xs text-white/85">{crop.name} country</p>
                    </div>
                  )}

                  {isCurrent ? (
                    <span className="absolute left-3 top-3 rounded-full bg-primary px-2.5 py-1 text-[11px] font-semibold text-primary-foreground shadow">
                      Current
                    </span>
                  ) : saved.missions > 0 ? (
                    <span className="absolute right-3 top-3 grid size-7 place-items-center rounded-full bg-success text-primary-foreground shadow">
                      <Check className="size-4" />
                    </span>
                  ) : null}
                </div>

                <div className="space-y-2 p-4">
                  <div>
                    <p className="font-display text-xl leading-tight">
                      {item.skills.language.title}
                    </p>
                    <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                      {item.name}
                    </p>
                  </div>

                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="size-3 shrink-0" />
                    {city ? `${city.at} · ${city.monument}` : item.name}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="rounded-full border px-2 py-0.5 text-[11px] text-muted-foreground">
                      {item.skills.dance.title}
                    </span>
                    <span className="rounded-full border px-2 py-0.5 text-[11px] text-muted-foreground">
                      {crop.name}
                    </span>
                    <span className="rounded-full border px-2 py-0.5 text-[11px] text-muted-foreground">
                      {dishesForPlace(item.id)[0]?.name}
                    </span>
                  </div>

                  <p className="text-[11px] text-muted-foreground">
                    {saved.words} words · {saved.missions} missions
                  </p>

                  <span
                    className={`mt-1 flex w-full items-center justify-center rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                      isCurrent
                        ? "bg-primary text-primary-foreground"
                        : "bg-accent text-accent-foreground group-hover:bg-primary group-hover:text-primary-foreground"
                    }`}
                  >
                    {isCurrent ? "Continue" : saved.missions > 0 ? "Practise again" : "Start"} →
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-display text-xl leading-tight">{place.name}</p>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="size-3" />
            {stamp ? `${stamp.at} · ${stamp.monument}` : place.name} · {place.skills.language.title}
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={() => setPicking(true)}>
          Change language
        </Button>
      </div>

      <LanguageStreet
        placeId={place.id}
        placeName={place.name}
        phrases={phrases}
        languageCode={phrasebookLanguage(place.id)}
        onCorrect={finish}
      />

      <p className="text-xs text-muted-foreground">
        {done.words} words learned here · {done.missions} mission{done.missions === 1 ? "" : "s"}{" "}
        done
      </p>
    </div>
  );
}
