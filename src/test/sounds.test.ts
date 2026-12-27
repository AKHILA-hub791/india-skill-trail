import { describe, expect, it } from "vitest";

import {
  isSoundMuted,
  playDing,
  playKnob,
  playPour,
  playSizzle,
  playStir,
  setSoundMuted,
} from "@/components/cooking3d/sounds";

describe("kitchen sounds", () => {
  it("stays silent, and never throws, where there is no audio context", () => {
    setSoundMuted(false);
    expect(() => {
      playKnob();
      playSizzle();
      playPour();
      playStir();
      playDing();
    }).not.toThrow();
  });

  it("remembers when it is muted", () => {
    setSoundMuted(true);
    expect(isSoundMuted()).toBe(true);
    expect(() => playKnob()).not.toThrow();
    setSoundMuted(false);
    expect(isSoundMuted()).toBe(false);
  });
});
