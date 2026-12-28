import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { sarvamFetch } from "@/lib/sarvam";

/**
 * Sarvam Prism — the System One decision model (Token Factory).
 *
 * The quiz asks Prism which option it thinks is right, and gets a calibrated
 * probability for every option in one call. It generates no text, so there is
 * nothing to parse: the answer is one of our own options.
 */

export const PRISM_MODEL = "sarvam-prism";

const prismInput = z.object({
  question: z.string().trim().min(3).max(400),
  options: z.array(z.string().trim().min(1).max(160)).min(2).max(6),
});

export type PrismPick = {
  index: number;
  /** Probability of the top option, 0 to 1. */
  probability: number;
  probabilities: number[];
};

type PrismReply = {
  answers?: {
    pick?: {
      choice?: string;
      confidence?: number;
      probabilities?: Record<string, number>;
    };
  };
};

export const prismPick = createServerFn({ method: "POST" })
  .validator((input: unknown) => prismInput.parse(input))
  .handler(async ({ data }): Promise<PrismPick> => {
    const criteria: Record<string, string> = {};
    data.options.forEach((option, index) => {
      criteria[String(index)] = option;
    });

    const response = await sarvamFetch("/v2/systemone", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: PRISM_MODEL,
        state: data.question,
        questions: {
          pick: {
            type: "choice",
            instructions: "Which of these answers the question correctly?",
            criteria,
          },
        },
      }),
    });

    const reply = (await response.json()) as PrismReply;
    const answer = reply.answers?.pick;
    const choice = Number(answer?.choice ?? -1);
    const probabilities = data.options.map(
      (_, index) => answer?.probabilities?.[String(index)] ?? 0,
    );

    if (!Number.isFinite(choice) || choice < 0 || choice >= data.options.length) {
      throw new Error("Prism did not pick one of the options.");
    }

    return { index: choice, probability: probabilities[choice] ?? 0, probabilities };
  });
