import { booksFor, type Work } from "@/data/books";
import type { Lesson } from "@/data/places";

/**
 * The reading skill: the legendary works of a place (from src/data/books.ts),
 * turned into the lesson the reading tab shows and the pages the 3D reading
 * room turns.
 */

export function worksFor(placeId: string): Work[] {
  return booksFor(placeId);
}

/** A reading lesson for the tab: the place's works, and a question on the first. */
export function readingLesson(placeId: string): Lesson | null {
  const works = booksFor(placeId);
  const first = works[0];
  if (!first) return null;

  const others = works.slice(1).map((work) => work.author);
  const options = [others[0] ?? "An anonymous poet", first.author, others[1] ?? "A court poet"];

  return {
    title: works.map((work) => work.title).join(" · "),
    intro: `${works.length} legendary works of this place, to be read in the reading room.`,
    points: works.map((work) => `${work.title} — ${work.author} (${work.date}, ${work.language})`),
    quiz: {
      question: `Who wrote ${first.title}?`,
      options,
      answer: 1,
    },
  };
}
