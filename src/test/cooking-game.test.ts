import { describe, expect, it } from "vitest";

import { dishesForPlace, type Dish } from "@/data/dishes";
import { PLACE_IDS } from "@/data/places";
import {
  INITIAL_COOKING_STATE,
  finishSimmer,
  remainingIngredients,
  stirPot,
  tapIngredient,
  turnGas,
  type CookingState,
} from "@/lib/cooking-game";

const ROGAN_JOSH = dishesForPlace("kashmir")[0] as Dish;
const PUNJAB_BUTTER_CHICKEN = dishesForPlace("punjab")[2] as Dish;

function tap(state: CookingState, dish: Dish, id: string): CookingState {
  return tapIngredient(state, dish, id).state;
}

/** Plays any dish through to the end the way the game does. */
function playDish(dish: Dish): CookingState {
  let state = INITIAL_COOKING_STATE;
  state = turnGas(state, dish).state;

  for (const step of dish.steps.slice(1)) {
    for (const id of step.needs) state = tap(state, dish, id);
    if (step.stir) state = stirPot(state, dish).state;
    if (step.simmerSeconds) {
      state = turnGas(state, dish).state;
      state = finishSimmer(state, dish).state;
    }
  }
  return state;
}

describe("Rogan Josh cooking game", () => {
  it("plays a whole dish from the gas knob to the last ingredient", () => {
    let state = INITIAL_COOKING_STATE;

    // The stove has to be lit before anything goes in the pot.
    expect(tapIngredient(state, ROGAN_JOSH, "oil").ok).toBe(false);
    state = turnGas(state, ROGAN_JOSH).state;
    expect(state.gas).toBe("high");
    expect(state.stepIndex).toBe(1);

    for (const id of ["oil", "lamb", "spices"]) state = tap(state, ROGAN_JOSH, id);
    expect(state.stepIndex).toBe(2);

    for (const id of ["chilli", "fennel", "ginger", "salt", "turmeric"]) {
      state = tap(state, ROGAN_JOSH, id);
    }
    expect(state.stepIndex).toBe(3);

    state = tap(state, ROGAN_JOSH, "yogurt");
    expect(state.stepIndex).toBe(3); // still needs a stir
    state = stirPot(state, ROGAN_JOSH).state;
    expect(state.stepIndex).toBe(4);

    // The knob turns the flame down to low for the simmer.
    const turned = turnGas(state, ROGAN_JOSH);
    expect(turned.ok).toBe(true);
    expect(turned.state.gas).toBe("low");
    state = finishSimmer(turned.state, ROGAN_JOSH).state;
    expect(state.done).toBe(true);
    expect(state.stepIndex).toBe(ROGAN_JOSH.steps.length);
  });

  it("does not light the gas twice", () => {
    const lit = turnGas(INITIAL_COOKING_STATE, ROGAN_JOSH).state;
    expect(turnGas(lit, ROGAN_JOSH).ok).toBe(false);
  });

  it("keeps the gas high until the simmer step", () => {
    let state = turnGas(INITIAL_COOKING_STATE, ROGAN_JOSH).state;
    const result = turnGas(state, ROGAN_JOSH);
    expect(result.ok).toBe(false);
    expect(result.state.gas).toBe("high");
    state = tap(state, ROGAN_JOSH, "oil");
    expect(state.gas).toBe("high");
  });

  it("rejects an ingredient that belongs to a later step", () => {
    const state = turnGas(INITIAL_COOKING_STATE, ROGAN_JOSH).state;
    const result = tapIngredient(state, ROGAN_JOSH, "yogurt");
    expect(result.ok).toBe(false);
    expect(result.message).toContain("later step");
  });

  it("rejects an ingredient that is already in the pot", () => {
    const lit = turnGas(INITIAL_COOKING_STATE, ROGAN_JOSH).state;
    const state = tap(lit, ROGAN_JOSH, "oil");
    const result = tapIngredient(state, ROGAN_JOSH, "oil");
    expect(result.ok).toBe(false);
    expect(result.message).toContain("already in the pot");
  });

  it("does not stir before the step asks for it", () => {
    const lit = turnGas(INITIAL_COOKING_STATE, ROGAN_JOSH).state;
    const result = stirPot(lit, ROGAN_JOSH);
    expect(result.ok).toBe(false);
    expect(result.state.stepIndex).toBe(1);
  });

  it("does not finish a simmer before the simmer step", () => {
    expect(finishSimmer(INITIAL_COOKING_STATE, ROGAN_JOSH).ok).toBe(false);
  });

  it("lists what is still needed for the current step", () => {
    const lit = turnGas(INITIAL_COOKING_STATE, ROGAN_JOSH).state;
    expect(remainingIngredients(lit, ROGAN_JOSH)).toEqual(["oil", "lamb", "spices"]);
    expect(remainingIngredients(tap(lit, ROGAN_JOSH, "oil"), ROGAN_JOSH)).toEqual([
      "lamb",
      "spices",
    ]);
  });

  it("has an ingredient for every need, and every ingredient in a step", () => {
    const ids = new Set(ROGAN_JOSH.ingredients.map((item) => item.id));
    for (const step of ROGAN_JOSH.steps) {
      for (const need of step.needs) expect(ids.has(need)).toBe(true);
    }
  });

  it("adds nothing more once the dish is done", () => {
    const done: CookingState = {
      ...INITIAL_COOKING_STATE,
      stepIndex: ROGAN_JOSH.steps.length,
      done: true,
    };
    expect(tapIngredient(done, ROGAN_JOSH, "oil").ok).toBe(false);
    expect(stirPot(done, ROGAN_JOSH).ok).toBe(false);
    expect(finishSimmer(done, ROGAN_JOSH).ok).toBe(false);
    expect(turnGas(done, ROGAN_JOSH).ok).toBe(false);
  });
});

describe("Dishes for every state", () => {
  it("gives each place on the trail at least five dishes of its own", () => {
    for (const placeId of PLACE_IDS) {
      const dishes = dishesForPlace(placeId);
      expect(dishes.length).toBeGreaterThanOrEqual(5);
      expect(new Set(dishes.map((dish) => dish.name)).size).toBe(dishes.length);
    }
  });

  it("has no dish name repeated between two states", () => {
    const seen = new Map<string, string>();
    for (const placeId of PLACE_IDS) {
      for (const dish of dishesForPlace(placeId)) {
        expect(
          seen.get(dish.name),
          `${dish.name} is in ${seen.get(dish.name)} and ${placeId}`,
        ).toBe(undefined);
        seen.set(dish.name, placeId);
      }
    }
  });

  it("plays every dish of every state to the end", () => {
    for (const placeId of PLACE_IDS) {
      for (const dish of dishesForPlace(placeId)) {
        const final = playDish(dish);
        expect(final.done, `${dish.name} (${placeId}) did not finish`).toBe(true);
      }
    }
  });

  it("gives every dish a gas step, an oil to pour and a simmer", () => {
    for (const placeId of PLACE_IDS) {
      for (const dish of dishesForPlace(placeId)) {
        expect(dish.steps[0]?.id).toBe("gas");
        expect(dish.ingredients.some((item) => item.look === "oil")).toBe(true);
        expect(dish.steps.some((step) => step.simmerSeconds)).toBe(true);
      }
    }
  });

  it("plays a plain four-ingredient dish the same way", () => {
    const state = playDish(PUNJAB_BUTTER_CHICKEN);
    expect(state.done).toBe(true);
    expect(state.gas).toBe("low");
  });
});
