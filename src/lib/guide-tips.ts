import type { SkillKey } from "@/lib/progress";

/** What the guide says at the top of each skill inside a place. */
export const GUIDE_TIPS: Record<SkillKey, string> = {
  cooking:
    "Pick one of this state's dishes, then turn the stove knob to light the gas and tilt the oil bottle to pour. Cook it right and the skill is yours.",
  language:
    "Press a speaker to hear a phrase in this place's language, then Say it and I will tell you how close you were.",
  farming:
    "Click the field in the 3D farm to plough, sow, water and harvest this state's own crop.",
  dance: "Try the moves one by one, then take the question at the end.",
  fighting:
    "Move with WASD or the arrow keys, J to strike, K for the low move and hold L to guard. Win the bout to tick the skill.",
  reading:
    "Click the book on the table in the reading room and turn the pages — the last page asks one question.",
};
