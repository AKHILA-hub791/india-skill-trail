export const SKILL_KEYS = [
  "cooking",
  "language",
  "farming",
  "dance",
  "fighting",
  "reading",
] as const;
export type SkillKey = (typeof SKILL_KEYS)[number];

/** Learned skills per place id. */
export type Progress = Record<string, SkillKey[]>;

export function learnedSkills(progress: Progress, placeId: string): SkillKey[] {
  return progress[placeId] ?? [];
}

export function isPlaceComplete(progress: Progress, placeId: string): boolean {
  const learned = learnedSkills(progress, placeId);
  return SKILL_KEYS.every((key) => learned.includes(key));
}

export type PlaceStatus = "open" | "started" | "done";

/** Every place is open from the start and can be played in any order; nothing is ever locked. */
export function placeStatus(progress: Progress, placeId: string): PlaceStatus {
  if (isPlaceComplete(progress, placeId)) return "done";
  return learnedSkills(progress, placeId).length > 0 ? "started" : "open";
}

export function completedPlaces(progress: Progress, placeIds: string[]): number {
  return placeIds.filter((id) => isPlaceComplete(progress, id)).length;
}

/** Suggested next stop: the first place on the trail that is not complete (the last one when all are done). */
export function currentPlaceIndex(progress: Progress, placeIds: string[]): number {
  const firstOpen = placeIds.findIndex((id) => !isPlaceComplete(progress, id));
  return firstOpen === -1 ? placeIds.length - 1 : firstOpen;
}

export function markLearned(progress: Progress, placeId: string, skill: SkillKey): Progress {
  const learned = learnedSkills(progress, placeId);
  if (learned.includes(skill)) return progress;
  return { ...progress, [placeId]: [...learned, skill] };
}

export function totalLearned(progress: Progress, placeIds: string[]): number {
  return placeIds.reduce((sum, id) => sum + learnedSkills(progress, id).length, 0);
}
