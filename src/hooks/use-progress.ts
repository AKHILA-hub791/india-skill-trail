import { useCallback, useEffect, useState } from "react";

import { SKILL_KEYS, markLearned, type Progress, type SkillKey } from "@/lib/progress";

const STORAGE_KEY = "bharat-quest-progress";

function readStored(): Progress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return {};
    const result: Progress = {};
    for (const [placeId, value] of Object.entries(parsed)) {
      if (!Array.isArray(value)) continue;
      result[placeId] = SKILL_KEYS.filter((key) => value.includes(key));
    }
    return result;
  } catch {
    return {};
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<Progress>({});

  useEffect(() => {
    setProgress(readStored());
  }, []);

  const save = useCallback((next: Progress) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage can be unavailable (private mode); progress then lasts for this visit only.
    }
  }, []);

  const learn = useCallback(
    (placeId: string, skill: SkillKey) => {
      setProgress((prev) => {
        const next = markLearned(prev, placeId, skill);
        if (next !== prev) save(next);
        return next;
      });
    },
    [save],
  );

  const reset = useCallback(() => {
    setProgress({});
    save({});
  }, [save]);

  return { progress, learn, reset };
}
