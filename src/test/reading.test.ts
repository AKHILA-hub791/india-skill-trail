import { describe, expect, it } from "vitest";

import { booksFor } from "@/data/books";
import { PLACE_IDS } from "@/data/places";
import { SKILL_KEYS } from "@/lib/progress";
import { readingLesson, readingPages } from "@/lib/reading";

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

describe("Reading room pages", () => {
  it("gives every place at least five pages to read", () => {
    for (const placeId of PLACE_IDS) {
      const pages = readingPages(placeId);
      expect(pages.length, placeId).toBeGreaterThanOrEqual(5);
    }
  });

  it("opens with the shelf, then a page per work, the writers, and a question", () => {
    for (const placeId of PLACE_IDS) {
      const pages = readingPages(placeId);
      const works = booksFor(placeId);
      expect(pages[0]?.kind).toBe("text");
      expect(pages[0]?.heading).toBe("This shelf");
      for (let index = 0; index < works.length; index += 1) {
        const page = pages[1 + index];
        expect(page?.kind).toBe("text");
        expect(page?.heading).toBe(works[index]?.title);
      }
      const writers = pages[1 + works.length];
      expect(writers?.heading).toBe("The writers");
      const last = pages[pages.length - 1];
      expect(last?.kind).toBe("quiz");
    }
  });

  it("has a right answer among the quiz options on the last page", () => {
    for (const placeId of PLACE_IDS) {
      const pages = readingPages(placeId);
      const last = pages[pages.length - 1];
      if (last?.kind !== "quiz") throw new Error("no quiz page");
      expect(last.options[last.answer]).toBe(booksFor(placeId)[0]?.author);
    }
  });
});
