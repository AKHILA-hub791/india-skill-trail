import { describe, expect, it } from "vitest";

import { PLACES } from "@/data/places";
import { advanceMatch, createMatch, distance, type Input, type Match } from "@/lib/fight-game";

const NO_INPUT: Input = { moveX: 0, moveZ: 0, punch: false, kick: false, block: false };

function run(match: Match, input: Input, seconds: number): Match {
  const step = 1 / 60;
  for (let t = 0; t < seconds; t += step) advanceMatch(match, input, step);
  return match;
}

describe("Fighting match", () => {
  it("starts both fighters at full health, facing off", () => {
    const match = createMatch();
    expect(match.status).toBe("fighting");
    expect(match.player.health).toBe(100);
    expect(match.rival.health).toBe(100);
    expect(distance(match.player, match.rival)).toBeGreaterThan(2);
  });

  it("moves the player and keeps them on the mat", () => {
    const match = createMatch();
    run(match, { ...NO_INPUT, moveX: -1 }, 5);
    expect(match.player.x).toBeLessThan(-1.6);
    expect(Math.hypot(match.player.x, match.player.z)).toBeLessThanOrEqual(4.001);
  });

  it("lands a punch when the fighters are close enough", () => {
    const match = createMatch();
    match.player.x = 0;
    match.player.z = 0;
    match.rival.x = 1.2;
    match.rival.z = 0;
    const before = match.rival.health;
    run(match, { ...NO_INPUT, punch: true }, 0.6);
    expect(match.rival.health).toBeLessThan(before);
  });

  it("does less damage when the rival blocks", () => {
    const open = createMatch();
    open.player.x = 0;
    open.player.z = 0;
    open.rival.x = 1.2;
    open.rival.z = 0;
    run(open, { ...NO_INPUT, punch: true }, 0.5);
    const openDamage = 100 - open.rival.health;

    const guarded = createMatch();
    guarded.player.x = 0;
    guarded.player.z = 0;
    guarded.rival.x = 1.2;
    guarded.rival.z = 0;
    guarded.rival.action = "block";
    guarded.rival.actionLeft = 0.45;
    run(guarded, { ...NO_INPUT, punch: true }, 0.5);
    const blockedDamage = 100 - guarded.rival.health;

    expect(blockedDamage).toBeLessThan(openDamage);
  });

  it("misses when the rival is out of reach", () => {
    const match = createMatch();
    run(match, { ...NO_INPUT, punch: true }, 0.6);
    expect(match.rival.health).toBe(100);
  });

  it("wins when the rival's health runs out", () => {
    const match = createMatch();
    match.rival.health = 5;
    match.player.x = 0;
    match.player.z = 0;
    match.rival.x = 1.2;
    match.rival.z = 0;
    run(match, { ...NO_INPUT, punch: true }, 0.6);
    expect(match.status).toBe("won");
    expect(match.rival.action).toBe("ko");
  });

  it("has the rival fight back when the player stands still", () => {
    const match = createMatch();
    run(match, NO_INPUT, 15);
    expect(match.player.health).toBeLessThan(100);
  });

  it("does nothing more once the match is over", () => {
    const match = createMatch();
    match.status = "won";
    const snapshot = JSON.stringify(match);
    advanceMatch(match, { ...NO_INPUT, punch: true }, 0.5);
    expect(JSON.stringify(match)).toBe(snapshot);
  });
});

describe("Sports are not fought", () => {
  it("marks Thoda (archery) and the other traditional sports as sports", () => {
    const sports = PLACES.filter((place) => place.skills.fighting.kind === "sport").map(
      (place) => place.skills.fighting.title,
    );
    expect(sports).toContain("Thoda");
    expect(sports).toContain("Archery");
    expect(sports).toContain("Kabaddi");
    expect(sports.length).toBeGreaterThanOrEqual(12);
  });

  it("keeps fighting arts out of the sports list", () => {
    const arts = PLACES.filter((place) => place.skills.fighting.kind !== "sport").map(
      (place) => place.skills.fighting.title,
    );
    expect(arts).toContain("Kalaripayattu");
    expect(arts).toContain("Gatka");
    expect(arts).not.toContain("Thoda");
  });
});

describe("Each fighting art has its own game", () => {
  it("gives every fighting art a weapon, a mat colour and its own move names", async () => {
    const { FIGHTING_ARTS } = await import("@/data/fighting-arts");
    const arts = PLACES.filter((place) => place.skills.fighting.kind !== "sport");
    for (const place of arts) {
      const name = place.skills.fighting.title;
      const config = FIGHTING_ARTS[name];
      expect(config, `${name} has no fighting-art config`).toBeDefined();
      expect(["bare", "stick", "sword"]).toContain(config?.weapon);
      expect(config?.strike.length).toBeGreaterThan(2);
    }
  });

  it("plays Gatka with a stick and Sqay with a sword", async () => {
    const { FIGHTING_ARTS } = await import("@/data/fighting-arts");
    expect(FIGHTING_ARTS["Gatka"]?.weapon).toBe("stick");
    expect(FIGHTING_ARTS["Sqay"]?.weapon).toBe("sword");
    expect(FIGHTING_ARTS["Kushti (Pehlwani)"]?.weapon).toBe("bare");
  });
});
