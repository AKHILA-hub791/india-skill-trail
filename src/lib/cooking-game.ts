import type { Dish, DishStep } from "@/data/dishes";

/**
 * The 3D cooking game's rules, kept out of the three.js scene so they can be
 * tested on their own. Every dish plays the same way: light the gas at the
 * stove knob, put in what each step asks for, stir where the step says to, and
 * turn the flame down to low for the simmer.
 */

/** The gas stove knob: off, a high flame, or a low flame. */
export type GasLevel = "off" | "high" | "low";

export type CookingState = {
  /** Index into the dish's steps; equals the length once the dish is done. */
  stepIndex: number;
  /** Ingredient ids already in the pot. */
  added: string[];
  stirred: boolean;
  simmered: boolean;
  gas: GasLevel;
  done: boolean;
};

export const INITIAL_COOKING_STATE: CookingState = {
  stepIndex: 0,
  added: [],
  stirred: false,
  simmered: false,
  gas: "off",
  done: false,
};

export type CookingResult = { state: CookingState; ok: boolean; message: string };

/** The step being played, or null once the dish is done. */
export function currentStep(state: CookingState, dish: Dish): DishStep | null {
  return state.done ? null : (dish.steps[state.stepIndex] ?? null);
}

/** Ingredient ids still to be added for the current step. */
export function remainingIngredients(state: CookingState, dish: Dish): string[] {
  const step = currentStep(state, dish);
  if (!step) return [];
  return step.needs.filter((id) => !state.added.includes(id));
}

function ingredientLabel(dish: Dish, id: string): string {
  return dish.ingredients.find((item) => item.id === id)?.label ?? id;
}

function stepComplete(state: CookingState, dish: Dish): boolean {
  const step = currentStep(state, dish);
  if (!step) return false;
  if (step.id === "gas") return state.gas !== "off";
  const hasAll = step.needs.every((id) => state.added.includes(id));
  if (!hasAll) return false;
  if (step.stir && !state.stirred) return false;
  if (step.simmerSeconds && !state.simmered) return false;
  return true;
}

function advance(state: CookingState, dish: Dish): CookingState {
  const stepIndex = state.stepIndex + 1;
  const done = stepIndex >= dish.steps.length;
  return { ...state, stepIndex, stirred: false, simmered: false, done };
}

function afterStepCheck(state: CookingState, dish: Dish, message: string): CookingResult {
  if (!stepComplete(state, dish)) return { state, ok: true, message };
  const next = advance(state, dish);
  if (next.done) {
    return { state: next, ok: true, message: `${dish.name} is ready. Serve it hot.` };
  }
  return {
    state: next,
    ok: true,
    message: `${message} Next: ${dish.steps[next.stepIndex]?.title ?? ""}`,
  };
}

/**
 * Turn the stove knob.
 *
 * On the first step it lights the gas (a high flame). On the simmer step it
 * turns the flame down to low. Any other time it does nothing.
 */
export function turnGas(state: CookingState, dish: Dish): CookingResult {
  if (state.done) return { state, ok: false, message: "The dish is ready — the gas can go off." };

  const step = currentStep(state, dish);
  if (!step) return { state, ok: false, message: "The dish is ready." };

  if (step.id === "gas") {
    if (state.gas !== "off") return { state, ok: false, message: "The gas is already lit." };
    return afterStepCheck(
      { ...state, gas: "high" },
      dish,
      "Click — the knob turns and a ring of blue flame lights under the pot.",
    );
  }

  if (step.simmerSeconds) {
    if (state.gas === "low") return { state, ok: false, message: "The flame is already on low." };
    if (state.gas === "off") return { state, ok: false, message: "Light the gas first." };
    return {
      state: { ...state, gas: "low" },
      ok: true,
      message: "The flame turns down to low. Let the pot simmer.",
    };
  }

  return { state, ok: false, message: "The gas is already on — follow the step on the list." };
}

/** Tap an ingredient: it goes into the pot only when it belongs to the current step. */
export function tapIngredient(state: CookingState, dish: Dish, id: string): CookingResult {
  if (state.done) {
    return { state, ok: false, message: "The dish is ready — nothing more to add." };
  }

  const ingredient = dish.ingredients.find((item) => item.id === id);
  if (!ingredient) {
    return { state, ok: false, message: "That is not an ingredient for this dish." };
  }
  if (state.added.includes(id)) {
    return { state, ok: false, message: `${ingredient.label} is already in the pot.` };
  }

  const stepIndex = dish.steps.findIndex((step) => step.needs.includes(id));
  if (stepIndex < state.stepIndex) {
    return {
      state,
      ok: false,
      message: `${ingredient.label} belongs to a step you have finished.`,
    };
  }
  if (stepIndex > state.stepIndex) {
    return { state, ok: false, message: `Not yet — ${ingredient.label} comes in a later step.` };
  }

  const next: CookingState = { ...state, added: [...state.added, id] };
  const step = currentStep(next, dish);

  if (step && step.needs.every((need) => next.added.includes(need)) && step.stir && !next.stirred) {
    return {
      state: next,
      ok: true,
      message: `${ingredient.label} goes in. Now stir the pot with the spoon.`,
    };
  }

  return afterStepCheck(next, dish, `${ingredient.label} goes in.`);
}

/** Click the spoon. Only counts on a step that asks for stirring. */
export function stirPot(state: CookingState, dish: Dish): CookingResult {
  if (state.done) return { state, ok: false, message: "The dish is ready." };

  const step = currentStep(state, dish);
  if (!step) return { state, ok: false, message: "The dish is ready." };
  if (!step.stir) {
    return { state, ok: false, message: "Nothing to stir just now — follow the step on the list." };
  }
  if (!step.needs.every((id) => state.added.includes(id))) {
    return { state, ok: false, message: "Add the ingredients for this step first." };
  }
  if (state.stirred) return { state, ok: false, message: "That is stirred enough." };

  return afterStepCheck({ ...state, stirred: true }, dish, "You stir the pot well.");
}

/** The simmer timer has run out. Only counts on a step that asks for simmering. */
export function finishSimmer(state: CookingState, dish: Dish): CookingResult {
  if (state.done) return { state, ok: false, message: "The dish is ready." };

  const step = currentStep(state, dish);
  if (!step?.simmerSeconds) {
    return { state, ok: false, message: "Nothing is simmering just now." };
  }
  if (state.simmered) return { state, ok: false, message: "That is simmered enough." };

  return afterStepCheck(
    { ...state, simmered: true },
    dish,
    `${dish.name} simmers, and the kitchen smells wonderful.`,
  );
}

export { ingredientLabel };
