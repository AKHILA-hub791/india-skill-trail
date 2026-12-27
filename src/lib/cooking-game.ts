/**
 * The 3D cooking game for Kashmir's Rogan Josh: the rules, kept out of the
 * three.js scene so they can be tested on their own.
 *
 * A step is done when every ingredient it needs is in the pot, and — where the
 * step says so — the pot has been stirred or left to simmer. The first step is
 * the gas stove: the traveller turns the knob to light it, and turns it down
 * to low for the simmer.
 */

export type CookingIngredient = {
  id: string;
  label: string;
  /** Short name for the 3D scene, where the full label would not fit. */
  short: string;
  /** The step this ingredient belongs to (0-based). */
  step: number;
};

export type CookingStep = {
  id: string;
  title: string;
  /** Ingredient ids that must go into the pot for this step. */
  needs: string[];
  /** Click the spoon to stir once the ingredients are in. */
  stir?: boolean;
  /** Click the stove knob to turn the flame low, then wait this many seconds. */
  simmerSeconds?: number;
};

/** The gas stove knob: off, a high flame, or a low flame. */
export type GasLevel = "off" | "high" | "low";

export const ROGAN_JOSH_INGREDIENTS: CookingIngredient[] = [
  { id: "oil", label: "Mustard oil", short: "Mustard oil", step: 1 },
  { id: "lamb", label: "Lamb pieces", short: "Lamb", step: 1 },
  { id: "spices", label: "Whole spices", short: "Whole spices", step: 1 },
  { id: "chilli", label: "Kashmiri chilli powder", short: "Chilli powder", step: 2 },
  { id: "fennel", label: "Fennel powder", short: "Fennel powder", step: 2 },
  { id: "ginger", label: "Dry ginger powder", short: "Ginger powder", step: 2 },
  { id: "yogurt", label: "Whisked yogurt", short: "Whisked yogurt", step: 3 },
];

export const ROGAN_JOSH_STEPS: CookingStep[] = [
  {
    id: "gas",
    title: "Turn the stove knob to light the gas",
    needs: [],
  },
  {
    id: "brown",
    title: "Heat the oil, then brown the lamb with the whole spices",
    needs: ["oil", "lamb", "spices"],
  },
  {
    id: "powders",
    title: "Stir in the Kashmiri chilli, fennel and dry ginger powders",
    needs: ["chilli", "fennel", "ginger"],
  },
  {
    id: "yogurt",
    title: "Add the whisked yogurt a spoon at a time, then stir",
    needs: ["yogurt"],
    stir: true,
  },
  {
    id: "simmer",
    title: "Turn the flame down to low and simmer for about an hour",
    needs: [],
    simmerSeconds: 6,
  },
];

export type CookingState = {
  /** Index into ROGAN_JOSH_STEPS; equals the length once the dish is done. */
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
export function currentStep(state: CookingState): CookingStep | null {
  return state.done ? null : (ROGAN_JOSH_STEPS[state.stepIndex] ?? null);
}

/** Ingredient ids still to be added for the current step. */
export function remainingIngredients(state: CookingState): string[] {
  const step = currentStep(state);
  if (!step) return [];
  return step.needs.filter((id) => !state.added.includes(id));
}

function stepComplete(state: CookingState): boolean {
  const step = currentStep(state);
  if (!step) return false;
  if (step.id === "gas") return state.gas !== "off";
  const hasAll = step.needs.every((id) => state.added.includes(id));
  if (!hasAll) return false;
  if (step.stir && !state.stirred) return false;
  if (step.simmerSeconds && !state.simmered) return false;
  return true;
}

function advance(state: CookingState): CookingState {
  const stepIndex = state.stepIndex + 1;
  const done = stepIndex >= ROGAN_JOSH_STEPS.length;
  return { ...state, stepIndex, stirred: false, simmered: false, done };
}

function afterStepCheck(state: CookingState, message: string): CookingResult {
  if (!stepComplete(state)) return { state, ok: true, message };
  const next = advance(state);
  if (next.done) {
    return { state: next, ok: true, message: "Rogan Josh is ready. Serve it with rice." };
  }
  return {
    state: next,
    ok: true,
    message: `${message} Next: ${ROGAN_JOSH_STEPS[next.stepIndex]?.title ?? ""}`,
  };
}

/**
 * Turn the stove knob.
 *
 * On the first step it lights the gas (a high flame). On the simmer step it
 * turns the flame down to low. Any other time it does nothing.
 */
export function turnGas(state: CookingState): CookingResult {
  if (state.done) return { state, ok: false, message: "The dish is ready — the gas can go off." };

  const step = currentStep(state);
  if (!step) return { state, ok: false, message: "The dish is ready." };

  if (step.id === "gas") {
    if (state.gas !== "off") return { state, ok: false, message: "The gas is already lit." };
    return afterStepCheck(
      { ...state, gas: "high" },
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
export function tapIngredient(state: CookingState, id: string): CookingResult {
  if (state.done) {
    return { state, ok: false, message: "The dish is ready — nothing more to add." };
  }

  const ingredient = ROGAN_JOSH_INGREDIENTS.find((item) => item.id === id);
  if (!ingredient) {
    return { state, ok: false, message: "That is not an ingredient for this dish." };
  }
  if (state.added.includes(id)) {
    return { state, ok: false, message: `${ingredient.label} is already in the pot.` };
  }
  if (ingredient.step < state.stepIndex) {
    return {
      state,
      ok: false,
      message: `${ingredient.label} belongs to a step you have finished.`,
    };
  }
  if (ingredient.step > state.stepIndex) {
    return { state, ok: false, message: `Not yet — ${ingredient.label} comes in a later step.` };
  }

  const next: CookingState = { ...state, added: [...state.added, id] };
  const step = currentStep(next);

  if (step && step.needs.every((need) => next.added.includes(need)) && step.stir && !next.stirred) {
    return {
      state: next,
      ok: true,
      message: `${ingredient.label} goes in. Now stir the pot with the spoon.`,
    };
  }

  return afterStepCheck(next, `${ingredient.label} goes in.`);
}

/** Click the spoon. Only counts on a step that asks for stirring. */
export function stirPot(state: CookingState): CookingResult {
  if (state.done) return { state, ok: false, message: "The dish is ready." };

  const step = currentStep(state);
  if (!step) return { state, ok: false, message: "The dish is ready." };
  if (!step.stir) {
    return { state, ok: false, message: "Nothing to stir just now — follow the step on the list." };
  }
  if (!step.needs.every((id) => state.added.includes(id))) {
    return { state, ok: false, message: "Add the ingredients for this step first." };
  }
  if (state.stirred) return { state, ok: false, message: "That is stirred enough." };

  return afterStepCheck({ ...state, stirred: true }, "You stir the pot well.");
}

/** The simmer timer has run out. Only counts on a step that asks for simmering. */
export function finishSimmer(state: CookingState): CookingResult {
  if (state.done) return { state, ok: false, message: "The dish is ready." };

  const step = currentStep(state);
  if (!step?.simmerSeconds) {
    return { state, ok: false, message: "Nothing is simmering just now." };
  }
  if (state.simmered) return { state, ok: false, message: "That is simmered enough." };

  return afterStepCheck(
    { ...state, simmered: true },
    "The pot simmers and the kitchen smells of Kashmiri chillies.",
  );
}
