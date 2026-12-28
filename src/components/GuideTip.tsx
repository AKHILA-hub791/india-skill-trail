import { Compass } from "lucide-react";

/**
 * The guide, in their own words, at the top of every skill inside a place:
 * what to do first in the kitchen, the language lesson, the fighting game,
 * the reading room and the rest. The words themselves live in src/lib/guide-tips.ts.
 */

export function GuideTip({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
        <Compass className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Your guide
        </p>
        <p className="mt-0.5 text-sm leading-relaxed">{text}</p>
      </div>
    </div>
  );
}
