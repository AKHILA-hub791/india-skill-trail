import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { fileFromBase64, sarvamFetch } from "@/lib/sarvam";

/**
 * Sarvam Vision (Document AI) — reads a scanned page or a photo of handwritten notes
 * into clean Markdown. Jobs are asynchronous: start one, then poll it.
 */

const TERMINAL = new Set(["completed", "partially_completed", "failed", "rejected"]);

const startInput = z.object({
  fileBase64: z.string().min(1).max(14_000_000),
  fileName: z.string().trim().min(1).max(120),
  mimeType: z.string().trim().min(1).max(80),
  /** Language of the document, e.g. "en-IN", "hi-IN"; "indic" reads any Indic script. */
  language: z.string().trim().max(10).default("indic"),
  /** "printed", "handwritten" or "mixed". */
  contentType: z.enum(["printed", "handwritten", "mixed"]).default("mixed"),
});

export const startPageParse = createServerFn({ method: "POST" })
  .validator((input: unknown) => startInput.parse(input))
  .handler(async ({ data }): Promise<{ jobId: string }> => {
    const form = new FormData();
    form.append("file", fileFromBase64(data.fileBase64, data.fileName, data.mimeType));
    form.append("language", data.language);
    form.append("content_type", data.contentType);
    form.append("output_format", "md");

    const response = await sarvamFetch("/doc-ai/v1/job/parse", { method: "POST", body: form });
    const reply = (await response.json()) as { job_id?: string };
    if (!reply.job_id) throw new Error("Sarvam did not return a job id.");

    return { jobId: reply.job_id };
  });

type ResultsReply = {
  documents?: {
    filename?: string;
    page_count?: number;
    pages?: { page_num?: number; blocks?: { text?: string; reading_order?: number }[] }[];
  }[];
};

/** Flatten the JSON results into reading-order text, one block per paragraph. */
export function blocksToText(results: ResultsReply): string {
  const parts: string[] = [];
  for (const document of results.documents ?? []) {
    for (const page of document.pages ?? []) {
      const blocks = [...(page.blocks ?? [])].sort(
        (a, b) => (a.reading_order ?? 0) - (b.reading_order ?? 0),
      );
      for (const block of blocks) {
        const text = block.text?.trim();
        if (text) parts.push(text);
      }
    }
  }
  return parts.join("\n\n");
}

const statusInput = z.object({ jobId: z.string().trim().min(1).max(80) });

export type PageParseState = {
  status: "pending" | "running" | "completed" | "failed";
  pages: number;
  text: string;
  error: string | null;
};

export const getPageParse = createServerFn({ method: "POST" })
  .validator((input: unknown) => statusInput.parse(input))
  .handler(async ({ data }): Promise<PageParseState> => {
    const jobPath = `/doc-ai/v1/job/${encodeURIComponent(data.jobId)}`;

    const statusResponse = await sarvamFetch(`${jobPath}/status`);
    const status = (await statusResponse.json()) as {
      status?: string;
      error_message?: string;
      usage?: { pages_total?: number; pages_processed?: number };
    };

    const state = status.status ?? "pending";
    if (!TERMINAL.has(state)) {
      return {
        status: state === "running" || state === "processing" ? "running" : "pending",
        pages: status.usage?.pages_total ?? 0,
        text: "",
        error: null,
      };
    }

    if (state === "failed" || state === "rejected") {
      return {
        status: "failed",
        pages: status.usage?.pages_total ?? 0,
        text: "",
        error: status.error_message ?? "Sarvam could not read that page.",
      };
    }

    const resultsResponse = await sarvamFetch(`${jobPath}/results`);
    const results = (await resultsResponse.json()) as ResultsReply;
    const text = blocksToText(results);
    const pages =
      results.documents?.reduce((sum, document) => sum + (document.page_count ?? 0), 0) ?? 0;

    return {
      status: "completed",
      pages,
      text,
      error: text ? null : "No text was found on that page.",
    };
  });
