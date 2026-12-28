import { useMemo, useState } from "react";

import { CookingGame } from "@/components/cooking3d/CookingGame";
import { dishesForPlace } from "@/data/dishes";
import { cn } from "@/lib/utils";

/**
 * The cooking tab: five authentic dishes of the place, and the 3D game for the
 * one picked. Finishing a dish marks the cooking skill learned.
 */
export function CookingSection({
  placeId,
  onCorrect,
  onNext,
}: {
  placeId: string;
  onCorrect: () => void;
  /** Goes on to the next skill once a dish is cooked. */
  onNext?: (() => void) | undefined;
}) {
  const dishes = useMemo(() => dishesForPlace(placeId), [placeId]);
  const [dishId, setDishId] = useState(dishes[0]?.id ?? "");
  const dish = dishes.find((item) => item.id === dishId) ?? dishes[0];

  if (!dish) return null;

  return (
    <div className="space-y-4">
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Pick a dish of this place · {dishes.length} to cook
        </h4>
        <div className="mt-2 flex flex-wrap gap-2">
          {dishes.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setDishId(item.id)}
              aria-pressed={item.id === dish.id}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors hover:border-primary hover:bg-accent/50",
                item.id === dish.id && "border-primary bg-accent/60 text-foreground",
              )}
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>

      <CookingGame key={dish.id} dish={dish} onCorrect={onCorrect} onNext={onNext} />
    </div>
  );
}
