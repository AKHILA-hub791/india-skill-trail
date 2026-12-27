import { describe, expect, it } from "vitest";

import {
  FIGHT_ACTIONS,
  FIGHT_STEPS,
  INITIAL_FIGHT_STATE,
  chooseAction,
  currentFightStep,
  partnerReply,
  type FightState,
} from "@/lib/fight-game";

describe("Fighting drill", () => {
  it("plays the whole drill when the right move is made each time", () => {
    let state: FightState = INITIAL_FIGHT_STATE;
    for (const step of FIGHT_STEPS) {
      expect(currentFightStep(state)?.correct).toBe(step.correct);
      const result = chooseAction(state, step.correct);
      expect(result.ok).toBe(true);
      state = result.state;
    }
    expect(state.done).toBe(true);
    expect(state.misses).toBe(0);
    expect(currentFightStep(state)).toBeNull();
  });

  it("counts a wrong move as a miss and keeps the same cue", () => {
    const result = chooseAction(INITIAL_FIGHT_STATE, "strike");
    expect(result.ok).toBe(false);
    expect(result.state.misses).toBe(1);
    expect(result.state.stepIndex).toBe(0);
    expect(result.message).toContain("Not that move");
  });

  it("takes nothing more once the drill is done", () => {
    const done: FightState = { stepIndex: FIGHT_STEPS.length, done: true, misses: 0 };
    expect(chooseAction(done, "stance").ok).toBe(false);
  });

  it("has a button for every correct move in the drill", () => {
    const ids = new Set(FIGHT_ACTIONS.map((action) => action.id));
    for (const step of FIGHT_STEPS) expect(ids.has(step.correct)).toBe(true);
  });

  it("answers a strike with a block and a block with a strike", () => {
    expect(partnerReply("strike")).toBe("block");
    expect(partnerReply("block")).toBe("strike");
    expect(partnerReply("salute")).toBe("salute");
  });
});
