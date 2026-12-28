import { describe, expect, it } from "vitest";

import { booksFor } from "@/data/books";
import { PLACE_IDS } from "@/data/places";
import { SKILL_KEYS } from "@/lib/progress";
import { readingLesson } from "@/lib/reading";

describe("Reading skill — legendary works of every state", () => {
  it("gives every place at least three legendary works", () => {
    for (const placeId of PLACE_IDS) {
      const works = booksFor(placeId);
      expect(works.length, `${placeId} has too few works`).toBeGreaterThanOrEqual(3);
      for (const work of works) {
        expect(work.title.length).toBeGreaterThan(2);
        expect(work.author.length).toBeGreaterThan(2);
        expect(work.about.length).toBeGreaterThan(20);
      }
    }
  });

  it("builds a reading lesson for every place", () => {
    for (const placeId of PLACE_IDS) {
      const lesson = readingLesson(placeId);
      expect(lesson, placeId).not.toBeNull();
      expect(lesson?.points.length, placeId).toBe(booksFor(placeId).length);
      expect(lesson?.quiz.options.length, placeId).toBeGreaterThanOrEqual(3);
      expect(lesson?.quiz.answer, placeId).toBeGreaterThanOrEqual(0);
    }
  });

  it("asks who wrote the first work, with the right author as the answer", () => {
    for (const placeId of PLACE_IDS) {
      const lesson = readingLesson(placeId);
      const first = booksFor(placeId)[0];
      if (!lesson || !first) continue;
      expect(lesson.quiz.question).toContain(first.title);
      expect(lesson.quiz.options[lesson.quiz.answer]).toBe(first.author);
    }
  });

  it("counts reading among the six skills of a place", () => {
    expect(SKILL_KEYS).toContain("reading");
    expect(SKILL_KEYS.length).toBe(6);
  });
});
