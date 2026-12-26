export const SKILL_KEYS = ["cooking", "language", "farming", "dance", "fighting"] as const;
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

/** The first place is always open; every other place opens once the place before it is complete. */
export function isPlaceUnlocked(progress: Progress, placeIds: string[], index: number): boolean {
  if (index <= 0) return index === 0;
  const previous = placeIds[index - 1];
  return previous !== undefined && isPlaceComplete(progress, previous);
}

/** Index of the place the traveller is currently working on (the last one when all are done). */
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
