import { Stamp } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { PLACES } from "@/data/places";
import { stampFor } from "@/data/stamps";
import { isPlaceComplete, type Progress } from "@/lib/progress";
import { cn } from "@/lib/utils";

/**
 * The traveller's passport: one stamp for each state, earned when all six of
 * its skills are learned. Each stamp carries a landmark of that state — the Taj
 * Mahal for Uttar Pradesh, Hampi for Karnataka, the Konark Sun Temple for Odisha.
 */
export function PassportSheet({
  open,
  onOpenChange,
  progress,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  progress: Progress;
}) {
  const earned = PLACES.filter((place) => isPlaceComplete(progress, place.id)).length;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full gap-0 overflow-y-auto p-0 sm:max-w-2xl">
        <SheetHeader className="border-b bg-panel-header px-6 pb-5 pt-7 text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Traveller&apos;s passport
          </p>
          <SheetTitle className="font-display text-4xl font-normal leading-tight">
            Stamps <span className="text-primary">{earned}</span> / {PLACES.length}
          </SheetTitle>
          <SheetDescription className="text-sm text-muted-foreground">
            Finish all six skills of a state and its stamp is inked in — a landmark from that state.
            Open a state on the map to see what is still missing.
          </SheetDescription>
        </SheetHeader>

        <div className="grid grid-cols-2 gap-3 px-6 py-6 sm:grid-cols-3">
          {PLACES.map((place, index) => {
            const stamp = stampFor(place.id);
            const done = isPlaceComplete(progress, place.id);
            return (
              <div
                key={place.id}
                className={cn(
                  "relative grid min-h-32 place-items-center rounded-xl border p-3 text-center",
                  done
                    ? "border-primary/40 bg-primary/5"
                    : "border-dashed bg-muted/30 text-muted-foreground",
                )}
              >
                {done && stamp ? (
                  <div
                    className={cn(
                      "grid place-items-center gap-1 rounded-full border-[3px] border-primary/70 px-3 py-2 text-primary",
                      "rotate-[-6deg]",
                    )}
                    style={{ transform: `rotate(${index % 2 === 0 ? -6 : 5}deg)` }}
                  >
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">
                      {place.name}
                    </span>
                    <span className="font-display text-base leading-tight">{stamp.monument}</span>
                    <span className="text-[10px] uppercase tracking-[0.18em]">{stamp.at}</span>
                  </div>
                ) : (
                  <>
                    <Stamp className="size-5 opacity-40" />
                    <p className="text-xs font-medium">{place.name}</p>
                    <p className="text-[11px]">
                      {stamp ? `${stamp.monument} — ${stamp.at}` : "stamp to earn"}
                    </p>
                  </>
                )}
              </div>
            );
          })}
        </div>

        <p className="px-6 pb-6 text-xs text-muted-foreground">
          A grey card shows the landmark you will earn there. The stamp is inked the moment the
          sixth skill of that state is learned.
        </p>
      </SheetContent>
    </Sheet>
  );
}

export function PassportButton({ onOpen, earned }: { onOpen: () => void; earned: number }) {
  return (
    <Button variant="outline" size="sm" onClick={onOpen}>
      <Stamp className="size-4" />
      Passport {earned > 0 ? `(${earned})` : ""}
    </Button>
  );
}
