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
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={() => setPicking(false)}>
            <ArrowLeft className="size-4" /> Back to the street
          </Button>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Change language
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {PLACES.map((item) => {
            const saved = progress[item.id] ?? { words: 0, missions: 0 };
            const city = stampFor(item.id);
            const isCurrent = item.id === selected;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelected(item.id);
                  setPicking(false);
                }}
                className={`overflow-hidden rounded-xl border text-left transition-colors hover:border-primary ${
                  isCurrent ? "border-primary bg-primary/5" : ""
                }`}
              >
                {(() => {
                  const photo = dishesForPlace(item.id)
                    .map((dish) => dishImage(dish.id))
                    .find(Boolean);
                  const crop = cropFor(item.id);
                  return photo ? (
                    <img
                      src={photo}
                      alt={`A dish of ${item.name}`}
                      className="h-28 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-28 flex-col justify-end bg-gradient-to-b from-primary/15 to-primary/5 p-3">
                      <p className="font-display text-xl leading-tight">{city?.monument}</p>
                      <p className="text-xs text-muted-foreground">{crop.name} country</p>
                    </div>
                  );
                })()}

                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-display text-lg leading-tight">{item.name}</p>
                      <p className="text-sm text-muted-foreground">{item.skills.language.title}</p>
                    </div>
                    {saved.missions > 0 ? <Check className="size-4 text-success" /> : null}
                  </div>
                  <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="size-3" />
                    {city ? `${city.at} · ${city.monument}` : item.name}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {cropFor(item.id).name} · {item.skills.dance.title} · {saved.words} words ·{" "}
                    {saved.missions} missions
                  </p>
                  <p className="mt-3 text-sm font-medium text-primary">
                    {isCurrent ? "Continue" : saved.missions > 0 ? "Practise again" : "Start"} →
                  </p>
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
