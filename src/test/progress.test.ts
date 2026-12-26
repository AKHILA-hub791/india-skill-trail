import { describe, expect, it } from "vitest";

import {
  SKILL_KEYS,
  currentPlaceIndex,
  isPlaceComplete,
  isPlaceUnlocked,
  markLearned,
  type Progress,
} from "@/lib/progress";

const ids = ["a", "b", "c"];

describe("level unlocking", () => {
  it("opens only the first place at the start", () => {
    expect(isPlaceUnlocked({}, ids, 0)).toBe(true);
    expect(isPlaceUnlocked({}, ids, 1)).toBe(false);
    expect(isPlaceUnlocked({}, ids, 2)).toBe(false);
  });

  it("keeps the next place locked until all five skills are learned", () => {
    let progress: Progress = {};
    for (const key of SKILL_KEYS.slice(0, 4)) progress = markLearned(progress, "a", key);
    expect(isPlaceComplete(progress, "a")).toBe(false);
    expect(isPlaceUnlocked(progress, ids, 1)).toBe(false);

    progress = markLearned(progress, "a", "fighting");
    expect(isPlaceComplete(progress, "a")).toBe(true);
    expect(isPlaceUnlocked(progress, ids, 1)).toBe(true);
    expect(isPlaceUnlocked(progress, ids, 2)).toBe(false);
    expect(currentPlaceIndex(progress, ids)).toBe(1);
  });

  it("does not count the same skill twice", () => {
    const once = markLearned({}, "a", "cooking");
    expect(markLearned(once, "a", "cooking")).toBe(once);
  });
});
