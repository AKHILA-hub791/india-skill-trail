import { booksFor, type Work } from "@/data/books";
import type { Lesson } from "@/data/places";

/**
 * The reading skill: the legendary works of a place (from src/data/books.ts),
 * the lesson the reading tab shows, and the pages the 3D reading room turns.
 */

export function worksFor(placeId: string): Work[] {
  return booksFor(placeId);
}

export type ReadingPage =
  | { kind: "text"; heading: string; body: string }
  | { kind: "quiz"; heading: string; question: string; options: string[]; answer: number };

/** The pages of the reading room for a place: its shelf, its works, its writers, then a question. */
export function readingPages(placeId: string): ReadingPage[] {
  const works = booksFor(placeId);
  if (works.length === 0) return [];

  const pages: ReadingPage[] = [];

  pages.push({
    kind: "text",
    heading: "This shelf",
    body: `${works.length} legendary works of this place: ${works
      .map((work) => `${work.title} by ${work.author}`)
      .join("; ")}. Turn the page to meet each one.`,
  });

  for (const work of works) {
    pages.push({
      kind: "text",
      heading: work.title,
      body: `${work.title}\n${work.author} · ${work.date} · ${work.language} · ${work.form}\n\n${work.about}`,
    });
  }

  pages.push({
    kind: "text",
    heading: "The writers",
    body: works
      .map(
        (work) => `${work.author} — ${work.title}, ${work.date} (${work.language}, ${work.form}).`,
      )
      .join("\n"),
  });

  const first = works[0];
  const others = works.slice(1).map((work) => work.author);
  if (first) {
    pages.push({
      kind: "quiz",
      heading: "One question before you close the book",
      question: `Who wrote ${first.title}?`,
      options: [others[0] ?? "An anonymous poet", first.author, others[1] ?? "A court poet"],
      answer: 1,
    });
  }

  return pages;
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
