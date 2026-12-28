import { describe, expect, it } from "vitest";

import {
  SAFFRON,
  autoTarget,
  buyCorm,
  createSaffron,
  harvestPlot,
  isRipe,
  plantCorm,
  sellThreads,
  tickSaffron,
  waterPlot,
} from "@/lib/saffron-game";

function grown(state = createSaffron()) {
  return tickSaffron(state, 200);
}

describe("Saffron Fields", () => {
  it("starts with corms, no coins and empty plots", () => {
    const state = createSaffron();
    expect(state.corms).toBe(SAFFRON.startCorms);
    expect(state.coins).toBe(0);
    expect(state.plots.every((plot) => !plot.planted)).toBe(true);
  });

  it("plants a corm and uses one up", () => {
    const result = plantCorm(createSaffron(), 0);
    expect(result.ok).toBe(true);
    expect(result.state.plots[0]?.planted).toBe(true);
    expect(result.state.corms).toBe(SAFFRON.startCorms - 1);
  });

  it("will not plant on a plot that already has a corm", () => {
    const once = plantCorm(createSaffron(), 0).state;
    expect(plantCorm(once, 0).ok).toBe(false);
  });

  it("grows to a bloom with time, and faster when watered", () => {
    const dry = tickSaffron(plantCorm(createSaffron(), 0).state, 10);
    const wet = tickSaffron(waterPlot(plantCorm(createSaffron(), 0).state, 0).state, 10);
    expect(wet.plots[0]?.growth ?? 0).toBeGreaterThan(dry.plots[0]?.growth ?? 0);
    expect(isRipe(grown().plots[0] ?? { planted: false, growth: 0, wet: 0 })).toBe(false);
  });

  it("harvests a ripe plot for threads and clears it", () => {
    const planted = plantCorm(createSaffron(), 0).state;
    const ripe = grown(planted);
    expect(isRipe(ripe.plots[0] ?? { planted: false, growth: 0, wet: 0 })).toBe(true);

    const result = harvestPlot(ripe, 0);
    expect(result.ok).toBe(true);
    expect(result.state.threads).toBe(SAFFRON.threadsPerBloom);
    expect(result.state.plots[0]?.planted).toBe(false);
  });

  it("will not harvest a plot that is not in bloom", () => {
    const planted = plantCorm(createSaffron(), 0).state;
    expect(harvestPlot(planted, 0).ok).toBe(false);
  });

  it("sells threads at the market price and wins at the goal", () => {
    const state = createSaffron();
    const loaded = { ...state, threads: 100, price: SAFFRON.maxPrice };
    const sold = sellThreads(loaded);
    expect(sold.state.coins).toBe(100 * SAFFRON.maxPrice);
    expect(sold.state.threads).toBe(0);
    expect(sold.state.won).toBe(true);
  });

  it("buys a corm for coins, and refuses without them", () => {
    const state = createSaffron();
    expect(buyCorm(state).ok).toBe(false);
    const rich = { ...state, coins: SAFFRON.cormCost };
    const bought = buyCorm(rich);
    expect(bought.ok).toBe(true);
    expect(bought.state.corms).toBe(state.corms + 1);
    expect(bought.state.coins).toBe(0);
  });

  it("keeps the market price inside its floor and ceiling", () => {
    let state = createSaffron();
    for (let step = 0; step < 200; step += 1) {
      state = tickSaffron(state, 5);
      expect(state.price).toBeGreaterThanOrEqual(SAFFRON.minPrice);
      expect(state.price).toBeLessThanOrEqual(SAFFRON.maxPrice);
    }
  });

  it("points the action keys at the plot that can take them", () => {
    const planted = plantCorm(createSaffron(), 0).state;
    expect(autoTarget(planted, "plant")).toBe(1);
    expect(autoTarget(planted, "water")).toBe(0);
    expect(autoTarget(planted, "harvest")).toBe(-1);
  });
});
