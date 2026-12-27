import { describe, expect, it } from "vitest";

import { THODA, createThoda, judgeAim, shootArrow } from "@/lib/thoda-game";

describe("Thoda archery", () => {
  it("counts a hit below the knee", () => {
    expect(judgeAim({ x: 0, y: 0.3 })).toBe("hit");
    expect(judgeAim({ x: 0.4, y: THODA.kneeHeight })).toBe("hit");
  });

  it("calls a hit above the knee a foul", () => {
    expect(judgeAim({ x: 0, y: 1.1 })).toBe("foul");
  });

  it("misses outside the target", () => {
    expect(judgeAim({ x: 0.9, y: 0.3 })).toBe("miss");
    expect(judgeAim({ x: 0, y: -0.2 })).toBe("miss");
    expect(judgeAim({ x: 0, y: 2.4 })).toBe("miss");
  });

  it("wins the round after three hits", () => {
    let state = createThoda();
    for (let shot = 0; shot < 3; shot += 1) {
      state = shootArrow(state, { x: 0, y: 0.3 }).state;
    }
    expect(state.hits).toBe(3);
    expect(state.status).toBe("won");
    expect(state.arrowsLeft).toBe(THODA.arrows - 3);
  });

  it("loses the round when the arrows run out short of the target", () => {
    let state = createThoda();
    for (let shot = 0; shot < THODA.arrows; shot += 1) {
      state = shootArrow(state, { x: 0.9, y: 0.3 }).state;
    }
    expect(state.hits).toBe(0);
    expect(state.status).toBe("lost");
  });

  it("counts fouls but gives no points", () => {
    const result = shootArrow(createThoda(), { x: 0, y: 1.2 });
    expect(result.outcome).toBe("foul");
    expect(result.state.hits).toBe(0);
    expect(result.state.fouls).toBe(1);
  });

  it("takes no more shots once the round is over", () => {
    let state = createThoda();
    for (let shot = 0; shot < 3; shot += 1) state = shootArrow(state, { x: 0, y: 0.3 }).state;
    const result = shootArrow(state, { x: 0, y: 0.3 });
    expect(result.outcome).toBe("over");
    expect(result.state.arrowsLeft).toBe(state.arrowsLeft);
  });
});
