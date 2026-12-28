import { describe, expect, it } from "vitest";

import {
  SKILL_KEYS,
  completedPlaces,
  currentPlaceIndex,
  markLearned,
  placeStatus,
  type Progress,
} from "@/lib/progress";

const ids = ["a", "b", "c"];

function complete(progress: Progress, placeId: string): Progress {
  let next = progress;
  for (const key of SKILL_KEYS) next = markLearned(next, placeId, key);
  return next;
}

describe("playing places in any order", () => {
  it("opens every place from the start", () => {
    expect(ids.map((id) => placeStatus({}, id))).toEqual(["open", "open", "open"]);
  });

  it("lets a later place be finished while earlier ones are untouched", () => {
    const progress = complete({}, "c");
    expect(placeStatus(progress, "c")).toBe("done");
    expect(placeStatus(progress, "a")).toBe("open");
    expect(placeStatus(progress, "b")).toBe("open");
    expect(completedPlaces(progress, ids)).toBe(1);
  });

  it("marks a place as started until every skill is learned", () => {
    let progress: Progress = {};
    for (const key of SKILL_KEYS.slice(0, -1)) progress = markLearned(progress, "b", key);
    expect(placeStatus(progress, "b")).toBe("started");
    expect(completedPlaces(progress, ids)).toBe(0);

    progress = markLearned(progress, "b", SKILL_KEYS[SKILL_KEYS.length - 1] ?? "reading");
    expect(placeStatus(progress, "b")).toBe("done");
  });

  it("suggests the first unfinished place on the trail", () => {
    expect(currentPlaceIndex(complete({}, "c"), ids)).toBe(0);
    expect(currentPlaceIndex(complete({}, "a"), ids)).toBe(1);
  });

  it("does not count the same skill twice", () => {
    const once = markLearned({}, "a", "cooking");
    expect(markLearned(once, "a", "cooking")).toBe(once);
  });
});
