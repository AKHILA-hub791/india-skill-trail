import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Lock, RotateCcw } from "lucide-react";
import { toast } from "sonner";

import { IndiaMap, type PinStatus } from "@/components/IndiaMap";
import { PlacePanel } from "@/components/PlacePanel";
import { Button } from "@/components/ui/button";
import { Progress as ProgressBar } from "@/components/ui/progress";
import { PLACES, PLACE_IDS } from "@/data/places";
import { useProgress } from "@/hooks/use-progress";
import {
  SKILL_KEYS,
  currentPlaceIndex,
  isPlaceComplete,
  isPlaceUnlocked,
  learnedSkills,
  totalLearned,
} from "@/lib/progress";
import { cn } from "@/lib/utils";

const TITLE = "Bharat Quest — Learn India's skills, one place at a time";
const DESCRIPTION =
  "Travel a map of India level by level. In each state, learn its cooking, language, farming, dance and fighting art or traditional sport to unlock the next stop.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { progress, learn, reset } = useProgress();
  const [selected, setSelected] = useState<number | null>(null);

  const statuses = useMemo<PinStatus[]>(
    () =>
      PLACE_IDS.map((id, index) =>
        isPlaceComplete(progress, id) ? "done" : isPlaceUnlocked(progress, PLACE_IDS, index) ? "open" : "locked",
      ),
    [progress],
  );
  const current = currentPlaceIndex(progress, PLACE_IDS);
  const learnedCount = totalLearned(progress, PLACE_IDS);
  const totalSkills = PLACES.length * SKILL_KEYS.length;

  const select = (index: number) => {
    if (statuses[index] === "locked") {
      const previous = PLACES[index - 1];
      toast(`${PLACES[index]?.name ?? "This place"} is locked`, {
        description: previous ? `Learn all five skills in ${previous.name} first.` : undefined,
      });
      return;
    }
    setSelected(index);
  };

  const selectedPlace = selected === null ? null : (PLACES[selected] ?? null);
  const nextPlace = selected === null ? undefined : PLACES[selected + 1];

  return (
    <div className="flex h-dvh flex-col bg-background">
      <header className="z-10 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b bg-card px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <h1 className="truncate font-display text-2xl leading-none sm:text-3xl">
            Bharat <span className="text-primary">Quest</span>
          </h1>
          <p className="mt-1 hidden truncate text-sm text-muted-foreground sm:block">
            Learn each place's cooking, language, farming, dance and fighting art or sport to open the road ahead.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <div className="w-32 sm:w-48">
            <p className="text-right text-xs font-medium text-muted-foreground">
              Level {current + 1} of {PLACES.length} · {learnedCount}/{totalSkills} skills
            </p>
            <ProgressBar value={(learnedCount / totalSkills) * 100} className="mt-1.5 h-2" />
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Start over"
            title="Start over"
            disabled={learnedCount === 0}
            onClick={() => {
              if (window.confirm("Start the journey again? Your learned skills will be cleared.")) {
                reset();
                setSelected(null);
              }
            }}
          >
            <RotateCcw className="size-4" />
          </Button>
        </div>
      </header>

      <main className="relative min-h-0 flex-1 bg-sea">
        <div className="absolute inset-0 pb-24 lg:pb-0 lg:pl-64">
          <IndiaMap statuses={statuses} currentIndex={current} onSelect={select} />
        </div>

        <nav
          aria-label="Journey"
          className="absolute inset-x-0 bottom-0 flex gap-2 overflow-x-auto border-t bg-card/95 p-3 lg:inset-x-auto lg:inset-y-0 lg:left-0 lg:w-64 lg:flex-col lg:overflow-y-auto lg:border-r lg:border-t-0 lg:p-4"
        >
          <p className="hidden pb-1 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground lg:block">
            The trail
          </p>
          {PLACES.map((place, index) => {
            const status = statuses[index] ?? "locked";
            const count = learnedSkills(progress, place.id).length;
            return (
              <button
                key={place.id}
                type="button"
                onClick={() => select(index)}
                className={cn(
                  "grid shrink-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-lg border px-3 py-2 text-left transition-colors hover:bg-accent/50",
                  index === current && status === "open" && "border-primary bg-accent/40",
                  status === "locked" && "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "grid size-8 place-items-center rounded-full font-display text-sm",
                    status === "done" && "bg-success text-primary-foreground",
                    status === "open" && "bg-primary text-primary-foreground",
                    status === "locked" && "bg-locked text-locked-foreground",
                  )}
                >
                  {status === "done" ? (
                    <Check className="size-4" strokeWidth={3} />
                  ) : status === "locked" ? (
                    <Lock className="size-3.5" />
                  ) : (
                    index + 1
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{place.name}</span>
                  <span className="block text-xs text-muted-foreground">
                    {status === "locked" ? "Locked" : `${count}/5 skills`}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>
      </main>

      <PlacePanel
        place={selectedPlace}
        level={(selected ?? 0) + 1}
        learned={selectedPlace ? learnedSkills(progress, selectedPlace.id) : []}
        nextPlaceName={nextPlace?.name ?? null}
        isLastPlace={selected === PLACES.length - 1}
        onLearn={(skill) => selectedPlace && learn(selectedPlace.id, skill)}
        onNext={() => selected !== null && setSelected(selected + 1)}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}
