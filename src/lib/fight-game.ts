/**
 * The 3D fighting drill: the rules, kept out of the three.js scene so they can
 * be tested on their own. Every fighting art (and traditional sport) plays the
 * same five-cue drill on the mat.
 */

export type FightAction = "stance" | "guard" | "strike" | "block" | "salute";

export const FIGHT_ACTIONS: { id: FightAction; label: string }[] = [
  { id: "stance", label: "Take stance" },
  { id: "guard", label: "Guard" },
  { id: "strike", label: "Strike" },
  { id: "block", label: "Block" },
  { id: "salute", label: "Salute" },
];

export type FightStep = {
  id: string;
  /** What the partner is doing, so the player knows which move to make. */
  prompt: string;
  correct: FightAction;
};

export const FIGHT_STEPS: FightStep[] = [
  { id: "stance", prompt: "Step onto the mat and take your stance", correct: "stance" },
  { id: "guard", prompt: "Your partner swings high — guard your head", correct: "guard" },
  { id: "strike", prompt: "Your partner is open in the middle — strike", correct: "strike" },
  { id: "block", prompt: "Your partner swings back — block it", correct: "block" },
  { id: "salute", prompt: "The bout is over — salute your partner", correct: "salute" },
];

export type FightState = {
  stepIndex: number;
  done: boolean;
  /** Wrong moves so far. */
  misses: number;
};

export const INITIAL_FIGHT_STATE: FightState = { stepIndex: 0, done: false, misses: 0 };

export type FightResult = { state: FightState; ok: boolean; message: string };

/** The cue being answered, or null once the drill is over. */
export function currentFightStep(state: FightState): FightStep | null {
  return state.done ? null : (FIGHT_STEPS[state.stepIndex] ?? null);
}

/** Pick a move: right move advances the drill, anything else is a miss. */
export function chooseAction(state: FightState, action: FightAction): FightResult {
  if (state.done) return { state, ok: false, message: "The bout is over — well fought." };

  const step = currentFightStep(state);
  if (!step) return { state, ok: false, message: "The bout is over." };

  if (action !== step.correct) {
    return {
      state: { ...state, misses: state.misses + 1 },
      ok: false,
      message: "Not that move — read the cue and try again.",
    };
  }

  const stepIndex = state.stepIndex + 1;
  const done = stepIndex >= FIGHT_STEPS.length;
  const next: FightState = { ...state, stepIndex, done };

  return {
    state: next,
    ok: true,
    message: done
      ? "You finish the drill and salute your partner."
      : `Good. Next: ${FIGHT_STEPS[stepIndex]?.prompt ?? ""}`,
  };
}

/** The partner's reply to the player's move, for the 3D scene. */
export function partnerReply(action: FightAction): FightAction {
  if (action === "strike") return "block";
  if (action === "block") return "strike";
  return action;
}
