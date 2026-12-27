/**
 * Thoda — the Baisakhi archery contest of the Himachal hills: two teams shoot
 * blunt arrows at each other's legs. A hit below the knee counts; a hit above
 * the knee is a foul; the target hops and kicks the legs to dodge.
 *
 * These are the rules, kept out of the three.js scene so they can be tested.
 */

export const THODA = {
  /** Arrows in one round. */
  arrows: 5,
  /** Hits needed to win the round. */
  needed: 3,
  /** Anything at or below this height is a fair hit (below the knee). */
  kneeHeight: 0.65,
  /** The whole target stands this tall; above it the arrow misses. */
  bodyHeight: 1.95,
  /** Half the target's width; outside this the arrow misses. */
  targetHalfWidth: 0.55,
};

export type ThodaState = {
  arrowsLeft: number;
  hits: number;
  fouls: number;
  status: "shooting" | "won" | "lost";
};

export type ShotOutcome = "hit" | "foul" | "miss" | "over";

export type ShotResult = {
  state: ThodaState;
  outcome: ShotOutcome;
  message: string;
};

export function createThoda(): ThodaState {
  return { arrowsLeft: THODA.arrows, hits: 0, fouls: 0, status: "shooting" };
}

/** Where an arrow lands, given where the archer aimed (metres on the target). */
export function judgeAim(aim: { x: number; y: number }): ShotOutcome {
  if (Math.abs(aim.x) > THODA.targetHalfWidth) return "miss";
  if (aim.y < 0) return "miss";
  if (aim.y > THODA.bodyHeight) return "miss";
  if (aim.y <= THODA.kneeHeight) return "hit";
  return "foul";
}

/** Loose one arrow at (aim.x, aim.y) on the target. */
export function shootArrow(state: ThodaState, aim: { x: number; y: number }): ShotResult {
  if (state.status !== "shooting") {
    return { state, outcome: "over", message: "This round is over — start a new one." };
  }

  const outcome = judgeAim(aim);
  const arrowsLeft = state.arrowsLeft - 1;
  const hits = state.hits + (outcome === "hit" ? 1 : 0);
  const fouls = state.fouls + (outcome === "foul" ? 1 : 0);

  let status: ThodaState["status"] = "shooting";
  if (hits >= THODA.needed) status = "won";
  else if (arrowsLeft === 0) status = "lost";

  const message =
    outcome === "hit"
      ? "Below the knee — a fair hit! The target hops and kicks to dodge."
      : outcome === "foul"
        ? "Above the knee — a foul, no point."
        : "The arrow misses the target.";

  return {
    state: { arrowsLeft, hits, fouls, status },
    outcome,
    message,
  };
}
