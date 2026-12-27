import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { DUBBING_TARGET_CODES, toDocumentCode } from "@/lib/languages";
import { blobFromBase64, sarvamFetch } from "@/lib/sarvam";

/**
 * Dubbing (Content Studio API) — takes a short video or audio clip and returns it
 * dubbed into an Indian language, keeping the speaker's voice, plus subtitles.
 *
 * Asynchronous: create the job, upload the media, start, poll, then read export-status.
 */

const startInput = z.object({
  fileBase64: z.string().min(1).max(20_000_000),
  fileName: z.string().trim().min(1).max(120),
  mimeType: z.string().trim().min(1).max(120),
  sourceLanguageCode: z.string().trim().max(10).default("en-IN"),
  targetLanguageCode: z.string().trim().max(10),
});

export const startDubbing = createServerFn({ method: "POST" })
  .validator((input: unknown) => startInput.parse(input))
  .handler(async ({ data }): Promise<{ jobId: string }> => {
    const target = toDocumentCode(data.targetLanguageCode);
    if (!DUBBING_TARGET_CODES.has(target)) {
      throw new Error("That language is not available for dubbing.");
    }

    const created = await sarvamFetch("/dubbing/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        src_lang: data.sourceLanguageCode,
        target_langs: [target],
        export_options: ["video", "srt"],
        voice_cloning: true,
        num_speakers: 1,
        job_name: data.fileName,
      }),
    });
    const job = (await created.json()) as { data?: { job_id?: string; upload_url?: string } };
    const jobId = job.data?.job_id;
    const uploadUrl = job.data?.upload_url;
    if (!jobId || !uploadUrl) throw new Error("Sarvam did not return an upload link.");

    const upload = await fetch(uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": data.mimeType, "x-ms-blob-type": "BlockBlob" },
      body: blobFromBase64(data.fileBase64, data.mimeType),
    });
    if (!upload.ok) throw new Error(`The video upload failed (storage returned ${upload.status}).`);

    await sarvamFetch(`/dubbing/jobs/${encodeURIComponent(jobId)}/start`, { method: "POST" });

    return { jobId };
  });

export type DubbingJobState = {
  status: string;
  progress: number;
  step: string;
  error: string | null;
};

export const getDubbingStatus = createServerFn({ method: "POST" })
  .validator((input: unknown) => z.object({ jobId: z.string().trim().min(1).max(80) }).parse(input))
  .handler(async ({ data }): Promise<DubbingJobState> => {
    const response = await sarvamFetch(
      `/dubbing/jobs/${encodeURIComponent(data.jobId)}/live-status`,
    );
    const reply = (await response.json()) as {
      data?: {
        status?: string;
        progress?: number;
        current_step_label?: string;
        error_message?: string | null;
      };
    };
    return {
      status: reply.data?.status ?? "queued",
      progress: reply.data?.progress ?? 0,
      step: reply.data?.current_step_label ?? "",
      error: reply.data?.error_message ?? null,
    };
  });

export type DubbingExport = {
  language: string;
  type: string;
  status: string;
  url: string | null;
};

export const getDubbingExports = createServerFn({ method: "POST" })
  .validator((input: unknown) => z.object({ jobId: z.string().trim().min(1).max(80) }).parse(input))
  .handler(async ({ data }): Promise<{ exports: DubbingExport[] }> => {
    const response = await sarvamFetch(
      `/dubbing/jobs/${encodeURIComponent(data.jobId)}/export-status?limit=100`,
    );
    const reply = (await response.json()) as {
      data?: {
        exports?: {
          target_language?: string;
          export_type?: string;
          status?: string;
          download_url?: string;
        }[];
      };
    };
    return {
      exports: (reply.data?.exports ?? []).map((entry) => ({
        language: entry.target_language ?? "",
        type: entry.export_type ?? "",
        status: entry.status ?? "",
        url: entry.download_url ?? null,
      })),
    };
  });
