import { describe, expect, it } from "vitest";

import { tutorialKey } from "@/components/GameTutorial";

describe("In-game tutorials", () => {
  it("remembers each game's tutorial on its own key", () => {
    expect(tutorialKey("cooking")).toBe("bharat-quest-tutorial-cooking");
    expect(tutorialKey("fighting")).not.toBe(tutorialKey("thoda"));
  });
});
