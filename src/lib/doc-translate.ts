import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { toDocumentCode } from "@/lib/languages";
import { blobFromBase64, sarvamFetch } from "@/lib/sarvam";

/**
 * Document translation — translates a whole PDF, Word file, spreadsheet, slide deck,
 * web page or text file into an Indian language, keeping the layout.
 *
 * Jobs are asynchronous: create, upload, start, poll, export, download.
 * Odia is `or-IN` on this API; toDocumentCode() maps it from the text-translation code.
 */

const startInput = z.object({
  fileBase64: z.string().min(1).max(14_000_000),
  fileName: z.string().trim().min(1).max(120),
  mimeType: z.string().trim().min(1).max(120),
  sourceLanguageCode: z.string().trim().max(10).default("en-IN"),
  targetLanguageCode: z.string().trim().max(10),
});

export const startDocumentTranslation = createServerFn({ method: "POST" })
  .validator((input: unknown) => startInput.parse(input))
  .handler(async ({ data }): Promise<{ jobId: string }> => {
    const target = toDocumentCode(data.targetLanguageCode);

    const created = await sarvamFetch("/translate/document/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        job_name: data.fileName,
        source_language_code: data.sourceLanguageCode,
        target_language_codes: [target],
        original_filename: data.fileName,
      }),
    });
    const job = (await created.json()) as { job_id?: string; upload_url?: string };
    if (!job.job_id || !job.upload_url) throw new Error("Sarvam did not return an upload link.");

    // Upload the bytes straight to the signed link (never send the API key to it).
    const upload = await fetch(job.upload_url, {
      method: "PUT",
      headers: { "Content-Type": data.mimeType, "x-ms-blob-type": "BlockBlob" },
      body: blobFromBase64(data.fileBase64, data.mimeType),
    });
    if (!upload.ok) throw new Error(`The file upload failed (storage returned ${upload.status}).`);

    await sarvamFetch(`/translate/document/jobs/${encodeURIComponent(job.job_id)}/start`, {
      method: "POST",
    });

    return { jobId: job.job_id };
  });

const jobInput = z.object({ jobId: z.string().trim().min(1).max(80) });

export type DocumentJobState = {
  jobState: string;
  progress: number;
  /** Per-language state: Pending, Running, Completed or Failed. */
  languageState: string;
  error: string | null;
};

export const getDocumentTranslation = createServerFn({ method: "POST" })
  .validator((input: unknown) => jobInput.parse(input))
  .handler(async ({ data }): Promise<DocumentJobState> => {
    const response = await sarvamFetch(
      `/translate/document/jobs/${encodeURIComponent(data.jobId)}/live-status`,
    );
    const status = (await response.json()) as {
      job_state?: string;
      progress?: number;
      error_message?: string;
      translations?: { target_language_code?: string; state?: string }[];
    };

    const translation = status.translations?.[0];
    return {
      jobState: status.job_state ?? "Accepted",
      progress: status.progress ?? 0,
      languageState: translation?.state ?? "Pending",
      error: status.error_message ?? null,
    };
  });

export const startDocumentExport = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z
      .object({ jobId: z.string().trim().min(1).max(80), lang: z.string().trim().min(2).max(10) })
      .parse(input),
  )
  .handler(async ({ data }): Promise<{ exportId: string }> => {
    const response = await sarvamFetch(
      `/translate/document/jobs/${encodeURIComponent(data.jobId)}/export?lang=${encodeURIComponent(toDocumentCode(data.lang))}`,
      { method: "POST" },
    );
    const reply = (await response.json()) as { export_id?: string };
    if (!reply.export_id) throw new Error("Sarvam did not return an export id.");
    return { exportId: reply.export_id };
  });

export const getDocumentExport = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z
      .object({
        jobId: z.string().trim().min(1).max(80),
        exportId: z.string().trim().min(1).max(120),
      })
      .parse(input),
  )
  .handler(async ({ data }): Promise<{ exportState: string; downloadUrl: string | null }> => {
    const response = await sarvamFetch(
      `/translate/document/jobs/${encodeURIComponent(data.jobId)}/export/status?export_id=${encodeURIComponent(data.exportId)}`,
    );
    const reply = (await response.json()) as {
      export_state?: string;
      download_url?: string | null;
    };
    return {
      exportState: reply.export_state ?? "Pending",
      downloadUrl: reply.download_url ?? null,
    };
  });
