import { describe, expect, it } from "vitest";

import {
  INITIAL_COOKING_STATE,
  ROGAN_JOSH_INGREDIENTS,
  ROGAN_JOSH_STEPS,
  finishSimmer,
  remainingIngredients,
  stirPot,
  tapIngredient,
  turnGas,
  type CookingState,
} from "@/lib/cooking-game";

function tap(state: CookingState, id: string): CookingState {
  return tapIngredient(state, id).state;
}

describe("Rogan Josh cooking game", () => {
  it("plays a whole dish from the gas knob to the last ingredient", () => {
    let state = INITIAL_COOKING_STATE;

    // The stove has to be lit before anything goes in the pot.
    expect(tapIngredient(state, "oil").ok).toBe(false);
    state = turnGas(state).state;
    expect(state.gas).toBe("high");
    expect(state.stepIndex).toBe(1);

    for (const id of ["oil", "lamb", "spices"]) state = tap(state, id);
    expect(state.stepIndex).toBe(2);

    for (const id of ["chilli", "fennel", "ginger"]) state = tap(state, id);
    expect(state.stepIndex).toBe(3);

    state = tap(state, "yogurt");
    expect(state.stepIndex).toBe(3); // still needs a stir
    state = stirPot(state).state;
    expect(state.stepIndex).toBe(4);

    // The knob turns the flame down to low for the simmer.
    const turned = turnGas(state);
    expect(turned.ok).toBe(true);
    expect(turned.state.gas).toBe("low");
    state = finishSimmer(turned.state).state;
    expect(state.done).toBe(true);
    expect(state.stepIndex).toBe(ROGAN_JOSH_STEPS.length);
  });

  it("does not light the gas twice", () => {
    const lit = turnGas(INITIAL_COOKING_STATE).state;
    expect(turnGas(lit).ok).toBe(false);
  });

  it("keeps the gas high until the simmer step", () => {
    let state = turnGas(INITIAL_COOKING_STATE).state;
    const result = turnGas(state);
    expect(result.ok).toBe(false);
    expect(result.state.gas).toBe("high");
    state = tap(state, "oil");
    expect(state.gas).toBe("high");
  });

  it("rejects an ingredient that belongs to a later step", () => {
    const state = turnGas(INITIAL_COOKING_STATE).state;
    const result = tapIngredient(state, "yogurt");
    expect(result.ok).toBe(false);
    expect(result.message).toContain("later step");
  });

  it("rejects an ingredient that is already in the pot", () => {
    const lit = turnGas(INITIAL_COOKING_STATE).state;
    const state = tap(lit, "oil");
    const result = tapIngredient(state, "oil");
    expect(result.ok).toBe(false);
    expect(result.message).toContain("already in the pot");
  });

  it("does not stir before the step asks for it", () => {
    const lit = turnGas(INITIAL_COOKING_STATE).state;
    const result = stirPot(lit);
    expect(result.ok).toBe(false);
    expect(result.state.stepIndex).toBe(1);
  });

  it("does not finish a simmer before the simmer step", () => {
    const result = finishSimmer(INITIAL_COOKING_STATE);
    expect(result.ok).toBe(false);
  });

  it("lists what is still needed for the current step", () => {
    const lit = turnGas(INITIAL_COOKING_STATE).state;
    expect(remainingIngredients(lit)).toEqual(["oil", "lamb", "spices"]);
    expect(remainingIngredients(tap(lit, "oil"))).toEqual(["lamb", "spices"]);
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
    const done: CookingState = { ...INITIAL_COOKING_STATE, stepIndex: 5, done: true };
    expect(tapIngredient(done, "oil").ok).toBe(false);
    expect(stirPot(done).ok).toBe(false);
    expect(finishSimmer(done).ok).toBe(false);
    expect(turnGas(done).ok).toBe(false);
  });
});
