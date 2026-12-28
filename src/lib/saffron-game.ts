/**
 * Saffron Fields — the game rules for Kashmir's saffron, kept out of the 3D
 * scene so they can be tested: plant a corm, water it, harvest the bloom for
 * threads, sell them at a market that moves, buy more corms, reach the goal.
 */

export const SAFFRON = {
  plots: 12,
  goal: 1000,
  cormCost: 4,
  threadsPerBloom: 3,
  startCorms: 5,
  /** Growth per second on a dry plot (about 28 s to bloom). */
  growthRate: 0.035,
  /** Water speeds growth up for a while. */
  waterBoost: 1.8,
  waterSeconds: 20,
  minPrice: 8,
  maxPrice: 20,
  startPrice: 12,
};

export type Plot = {
  planted: boolean;
  /** 0 to 1; a bloom is ready at 1. */
  growth: number;
  /** Seconds of water left in the soil. */
  wet: number;
};

export type SaffronState = {
  coins: number;
  corms: number;
  threads: number;
  /** Coins a thread sells for right now. */
  price: number;
  plots: Plot[];
  /** The plot the player has picked out. */
  selected: number;
  /** Time of day, 0 to 1 (0 is dawn, 0.5 is midday). */
  day: number;
  won: boolean;
};

export type SaffronResult = { state: SaffronState; ok: boolean; message: string };

function emptyPlot(): Plot {
  return { planted: false, growth: 0, wet: 0 };
}

export function createSaffron(): SaffronState {
  return {
    coins: 0,
    corms: SAFFRON.startCorms,
    threads: 0,
    price: SAFFRON.startPrice,
    plots: Array.from({ length: SAFFRON.plots }, emptyPlot),
    selected: 0,
    day: 0.3,
    won: false,
  };
}

export function isRipe(plot: Plot): boolean {
  return plot.planted && plot.growth >= 1;
}

function withPlot(state: SaffronState, index: number, plot: Plot): SaffronState {
  return {
    ...state,
    plots: state.plots.map((current, at) => (at === index ? plot : current)),
  };
}

/** Pick the next plot that can take the action, starting from the selected one. */
function nextPlotFor(state: SaffronState, pick: (plot: Plot) => boolean): number {
  for (let offset = 0; offset < state.plots.length; offset += 1) {
    const index = (state.selected + offset) % state.plots.length;
    const plot = state.plots[index];
    if (plot && pick(plot)) return index;
  }
  return -1;
}

export function plantCorm(state: SaffronState, index: number): SaffronResult {
  const plot = state.plots[index];
  if (!plot) return { state, ok: false, message: "No such plot." };
  if (state.corms <= 0)
    return { state, ok: false, message: "No corms left — buy one at the market." };
  if (plot.planted) return { state, ok: false, message: "That plot already has a corm in it." };

  return {
    state: {
      ...withPlot(state, index, { planted: true, growth: 0, wet: plot.wet }),
      corms: state.corms - 1,
      selected: index,
    },
    ok: true,
    message: "Corm planted. Water it to speed it up.",
  };
}

export function waterPlot(state: SaffronState, index: number): SaffronResult {
  const plot = state.plots[index];
  if (!plot) return { state, ok: false, message: "No such plot." };
  if (!plot.planted) return { state, ok: false, message: "Nothing planted there yet." };

  return {
    state: withPlot(state, index, { ...plot, wet: SAFFRON.waterSeconds }),
    ok: true,
    message: "Watered — it will grow faster now.",
  };
}

export function harvestPlot(state: SaffronState, index: number): SaffronResult {
  const plot = state.plots[index];
  if (!plot) return { state, ok: false, message: "No such plot." };
  if (!isRipe(plot)) return { state, ok: false, message: "Not in bloom yet." };

  // Sometimes a bloom gives a new corm back
  const bonusCorm = (index + Math.round(state.threads)) % 4 === 0 ? 1 : 0;

  return {
    state: {
      ...withPlot(state, index, emptyPlot()),
      threads: state.threads + SAFFRON.threadsPerBloom,
      corms: state.corms + bonusCorm,
    },
    ok: true,
    message:
      bonusCorm > 0
        ? `Harvested ${SAFFRON.threadsPerBloom} threads — and a new corm with them.`
        : `Harvested ${SAFFRON.threadsPerBloom} threads.`,
  };
}

export function sellThreads(state: SaffronState): SaffronResult {
  if (state.threads <= 0) return { state, ok: false, message: "No threads to sell yet." };
  const earned = state.threads * state.price;
  const coins = state.coins + earned;
  return {
    state: { ...state, threads: 0, coins, won: state.won || coins >= SAFFRON.goal },
    ok: true,
    message: `Sold ${state.threads} threads for ${earned} coins.`,
  };
}

export function buyCorm(state: SaffronState): SaffronResult {
  if (state.coins < SAFFRON.cormCost) {
    return { state, ok: false, message: "Not enough coins for a corm." };
  }
  return {
    state: { ...state, coins: state.coins - SAFFRON.cormCost, corms: state.corms + 1 },
    ok: true,
    message: "Bought a corm.",
  };
}

/** Advance growth, the water in the soil, the market price and the time of day. */
export function tickSaffron(state: SaffronState, dt: number): SaffronState {
  const plots = state.plots.map((plot) => {
    if (!plot.planted || plot.growth >= 1) {
      return { ...plot, wet: Math.max(0, plot.wet - dt) };
    }
    const boost = plot.wet > 0 ? SAFFRON.waterBoost : 1;
    return {
      planted: true,
      growth: Math.min(1, plot.growth + SAFFRON.growthRate * boost * dt),
      wet: Math.max(0, plot.wet - dt),
    };
  });

  // The market drifts between the floor and the ceiling
  const drift = Math.sin(state.day * Math.PI * 4) * 0.6 + Math.sin(state.day * Math.PI * 9) * 0.3;
  const price = Math.min(
    SAFFRON.maxPrice,
    Math.max(SAFFRON.minPrice, Math.round(SAFFRON.startPrice + drift * 4)),
  );

  return {
    ...state,
    plots,
    price,
    day: (state.day + dt / 120) % 1,
  };
}

/** Where the action keys point: the first plot that can take them. */
export function autoTarget(state: SaffronState, action: "plant" | "water" | "harvest"): number {
  if (action === "plant") return nextPlotFor(state, (plot) => !plot.planted);
  if (action === "water") return nextPlotFor(state, (plot) => plot.planted && plot.wet <= 0);
  return nextPlotFor(state, (plot) => isRipe(plot));
}
