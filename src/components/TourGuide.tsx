import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Compass, Sparkles, X } from "lucide-react";

import { ListenButton, useBulbul, type BulbulState } from "@/components/ListenButton";
import { Button } from "@/components/ui/button";
import { NARRATION_LANGUAGE } from "@/lib/bulbul";
import { cn } from "@/lib/utils";

/**
 * The welcome card and the tour guide.
 *
 * Shown at the start of every visit (the flag lives in sessionStorage) and any time
 * after from the Tour button in the header. Each step can be read aloud by
 * Sarvam Bulbul, like the rest of the trail.
 */

export const TOUR_KEY = "bharat-quest-tour-seen";

export type TourStep = {
  title: string;
  body: string;
  hint: string;
};

export const TOUR_STEPS: TourStep[] = [
  {
    title: "Welcome to Bharat Quest",
    body: "This is a map of India you travel like a game. Pick any state — nothing is locked, and you can jump about as you please.",
    hint: "Tap a state on the map, or a name in the trail on the left.",
  },
  {
    title: "Six skills in every place",
    body: "Each state teaches six things: its cooking, its language, its farming, its dance, its fighting art or traditional sport, and its reading.",
    hint: "The tabs at the top of a place's panel are the six skills.",
  },
  {
    title: "Cook a state's dishes",
    body: "In the 3D kitchen you light a gas stove yourself, lift and tilt the oil bottle to pour, and cook one of the state's five dishes.",
    hint: "Cooking tab → pick a dish → turn the stove knob.",
  },
  {
    title: "Fight, or shoot arrows",
    body: "Every fighting art has its own weapon, outfit and mat — Gatka with a wooden stick, Sqay with sword and shield. Thoda, Himachal's archery contest, is a 3D range of its own.",
    hint: "Fighting tab → move with WASD, punch with J, kick with K, block with L.",
  },
  {
    title: "Read a legendary work",
    body: "The Reading tab opens a 3D reading room with the state's legendary works — read the pages and answer the question at the end.",
    hint: "Reading tab → click the book on the table.",
  },
  {
    title: "Ask the Guru, hear it all aloud",
    body: "The Guru bubble answers your questions, the speaker buttons read lessons in eleven languages, and Studio translates, dubs and clones a voice with Sarvam.",
    hint: "The chat button sits at the bottom of the screen; Studio is top right.",
  },
];

type Props = {
  open: boolean;
  onClose: () => void;
};

export function TourGuide({ open, onClose }: Props) {
  // -1 is the welcome card; 0 and up are the tour steps.
  const [step, setStep] = useState(-1);
  const bulbul = useBulbul();
  const stopRef = useRef(bulbul.stop);
  stopRef.current = bulbul.stop;

  useEffect(() => {
    if (!open) {
      setStep(-1);
      stopRef.current();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight")
        setStep((current) => Math.min(current + 1, TOUR_STEPS.length - 1));
      if (event.key === "ArrowLeft") setStep((current) => Math.max(current - 1, -1));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const welcome = step < 0;
  const current = welcome ? null : TOUR_STEPS[step];
  const last = step === TOUR_STEPS.length - 1;
  const narration = welcome
    ? "Welcome to Bharat Quest. Learn each place's cooking, language, farming, dance, fighting art and reading, then take the tour."
    : `${current?.title}. ${current?.body} ${current?.hint}`;
  const narrationKey = `tour:${step}`;
  const narrationState: BulbulState = bulbul.activeKey === narrationKey ? bulbul.state : "idle";

  function finish() {
    try {
      window.sessionStorage.setItem(TOUR_KEY, "1");
    } catch {
      // Storage may be off; the tour simply shows again next visit.
    }
    bulbul.stop();
    onClose();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        welcome ? "Welcome to Bharat Quest" : `Tour step ${step + 1} of ${TOUR_STEPS.length}`
      }
      className="fixed inset-0 z-50 flex items-end justify-center bg-background/60 p-4 sm:items-center"
    >
      <div className="w-full max-w-lg rounded-2xl border bg-card p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
              {welcome ? <Sparkles className="size-5" /> : <Compass className="size-5" />}
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {welcome ? "Your guide" : `Tour · ${step + 1} of ${TOUR_STEPS.length}`}
              </p>
              <h2 className="font-display text-2xl leading-tight">
                {welcome ? "Namaste, traveller!" : current?.title}
              </h2>
            </div>
          </div>
          <Button size="icon" variant="ghost" aria-label="Close" onClick={finish}>
            <X className="size-4" />
          </Button>
        </div>

        {welcome ? (
          <p className="mt-4 leading-relaxed">
            Bharat Quest is a trail across India: twenty-nine states, each with six skills to learn
            — cook its dishes in a 3D kitchen, say a few words of its language, play its fighting
            art or sport, and read a legendary work in a 3D library. Nothing is locked; go where you
            like.
          </p>
        ) : (
          <>
            <p className="mt-4 leading-relaxed">{current?.body}</p>
            <p className="mt-3 rounded-lg bg-accent/50 px-3 py-2 text-sm text-accent-foreground">
              {current?.hint}
            </p>
          </>
        )}

        <div className="mt-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {TOUR_STEPS.map((tourStep, index) => (
              <span
                key={tourStep.title}
                className={cn("size-2 rounded-full bg-muted", index === step && "w-5 bg-primary")}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <ListenButton
              state={narrationState}
              onToggle={() => bulbul.speak(narration, NARRATION_LANGUAGE, narrationKey)}
              onStop={bulbul.stop}
            />
            {welcome ? (
              <>
                <Button variant="ghost" size="sm" onClick={finish}>
                  Explore on my own
                </Button>
                <Button size="sm" onClick={() => setStep(0)}>
                  Take the tour <ArrowRight />
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setStep(step - 1)}
                  aria-label="Previous step"
                >
                  <ArrowLeft /> Back
                </Button>
                <Button size="sm" onClick={() => (last ? finish() : setStep(step + 1))}>
                  {last ? "Start playing" : "Next"} <ArrowRight />
                </Button>
              </>
            )}
          </div>
        </div>

        {!welcome && !last && (
          <button
            type="button"
            onClick={finish}
            className="mt-3 text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            Skip the tour
          </button>
        )}
      </div>
    </div>
  );
}
