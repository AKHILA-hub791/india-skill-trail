import { describe, expect, it } from "vitest";

import {
  INITIAL_COOKING_STATE,
  ROGAN_JOSH_INGREDIENTS,
  ROGAN_JOSH_STEPS,
  finishSimmer,
  remainingIngredients,
  stirPot,
  tapIngredient,
  type CookingState,
} from "@/lib/cooking-game";

function tap(state: CookingState, id: string): CookingState {
  return tapIngredient(state, id).state;
}

describe("Rogan Josh cooking game", () => {
  it("plays a whole dish from the first ingredient to the last", () => {
    let state = INITIAL_COOKING_STATE;

    for (const id of ["oil", "lamb", "spices"]) state = tap(state, id);
    expect(state.stepIndex).toBe(1);

    for (const id of ["chilli", "fennel", "ginger"]) state = tap(state, id);
    expect(state.stepIndex).toBe(2);

    state = tap(state, "yogurt");
    expect(state.stepIndex).toBe(2); // still needs a stir
    state = stirPot(state).state;
    expect(state.stepIndex).toBe(3);

    state = finishSimmer(state).state;
    expect(state.done).toBe(true);
    expect(state.stepIndex).toBe(ROGAN_JOSH_STEPS.length);
  });

  it("rejects an ingredient that belongs to a later step", () => {
    const result = tapIngredient(INITIAL_COOKING_STATE, "yogurt");
    expect(result.ok).toBe(false);
    expect(result.state).toBe(INITIAL_COOKING_STATE);
    expect(result.message).toContain("later step");
  });

  it("rejects an ingredient that is already in the pot", () => {
    const state = tap(INITIAL_COOKING_STATE, "oil");
    const result = tapIngredient(state, "oil");
    expect(result.ok).toBe(false);
    expect(result.message).toContain("already in the pot");
  });

  it("does not stir before the step asks for it", () => {
    const result = stirPot(INITIAL_COOKING_STATE);
    expect(result.ok).toBe(false);
    expect(result.state.stepIndex).toBe(0);
  });

  it("does not finish a simmer before the simmer step", () => {
    const result = finishSimmer(INITIAL_COOKING_STATE);
    expect(result.ok).toBe(false);
  });

  it("lists what is still needed for the current step", () => {
    let state = INITIAL_COOKING_STATE;
    expect(remainingIngredients(state)).toEqual(["oil", "lamb", "spices"]);
    state = tap(state, "oil");
    expect(remainingIngredients(state)).toEqual(["lamb", "spices"]);
  });

  it("has an ingredient for every need, and every ingredient in a step", () => {
    const ids = new Set(ROGAN_JOSH_INGREDIENTS.map((item) => item.id));
    for (const step of ROGAN_JOSH_STEPS) {
      for (const need of step.needs) expect(ids.has(need)).toBe(true);
    }
    for (const ingredient of ROGAN_JOSH_INGREDIENTS) {
      expect(ROGAN_JOSH_STEPS[ingredient.step]).toBeDefined();
    }
  });

  it("adds nothing more once the dish is done", () => {
    const done: CookingState = { ...INITIAL_COOKING_STATE, stepIndex: 4, done: true };
    expect(tapIngredient(done, "oil").ok).toBe(false);
    expect(stirPot(done).ok).toBe(false);
    expect(finishSimmer(done).ok).toBe(false);
  });
});
