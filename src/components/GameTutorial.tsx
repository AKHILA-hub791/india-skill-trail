import { useEffect, useState } from "react";
import { Hand, HelpCircle, X } from "lucide-react";

import { Button } from "@/components/ui/button";

/**
 * A small Subway-Surfers-style tutorial for the 3D games: a card in the corner
 * of the canvas with a hand and one short line at a time. It shows the first
 * time a game is opened, remembers that in the browser, and the ? button
 * brings it back.
 */

export type TutorialStep = {
  title: string;
  text: string;
};

export function tutorialKey(id: string): string {
  return `bharat-quest-tutorial-${id}`;
}

export function GameTutorial({ id, steps }: { id: string; steps: TutorialStep[] }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    try {
      if (!window.localStorage.getItem(tutorialKey(id))) setOpen(true);
    } catch {
      // Storage may be off; the tutorial simply shows again next time.
    }
  }, [id]);

  function close() {
    setOpen(false);
    setStep(0);
    try {
      window.localStorage.setItem(tutorialKey(id), "1");
    } catch {
      // Nothing to do: it will show again next visit.
    }
  }

  if (!open) {
    return (
      <Button
        size="icon"
        variant="ghost"
        aria-label="How to play"
        title="How to play"
        className="absolute right-2 top-2 z-10 size-8 rounded-full bg-background/80"
        onClick={() => {
          setStep(0);
          setOpen(true);
        }}
      >
        <HelpCircle className="size-4" />
      </Button>
    );
  }

  const current = steps[Math.min(step, steps.length - 1)];
  const last = step >= steps.length - 1;

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center p-3">
      <div className="pointer-events-auto w-full max-w-sm rounded-xl border bg-card/95 px-4 py-3 shadow-lg">
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
            <Hand className="size-4 animate-bounce" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              How to play · {step + 1}/{steps.length}
            </p>
            <p className="font-semibold">{current?.title}</p>
            <p className="text-sm text-muted-foreground">{current?.text}</p>
          </div>
          <button
            type="button"
            aria-label="Close the tutorial"
            className="grid size-6 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
            onClick={close}
          >
            <X className="size-3.5" />
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {steps.map((item, index) => (
              <span
                key={item.title}
                className={
                  index === step
                    ? "h-2 w-5 rounded-full bg-primary"
                    : "size-2 rounded-full bg-muted"
                }
              />
            ))}
          </div>
          <Button size="sm" onClick={() => (last ? close() : setStep(step + 1))}>
            {last ? "Got it" : "Next"}
          </Button>
        </div>
      </div>
    </div>
  );
}
