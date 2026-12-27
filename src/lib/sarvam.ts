/**
 * Shared helpers for the Sarvam APIs Bharat Quest uses.
 *
 * Server-only: reads the SARVAM_API_KEY secret (Lovable → More → Secrets) and must
 * never be imported into browser code. Every module in src/lib/sarvam/ calls these.
 */

export const SARVAM_BASE = "https://api.sarvam.ai";

/** The Sarvam key, or a message that tells the user which secret is missing. */
export function sarvamKey(): string {
  const key = process.env["SARVAM_API_KEY"];
  if (!key) {
    throw new Error("Sarvam is not set up yet: add SARVAM_API_KEY in Lovable → More → Secrets.");
  }
  return key;
}

/** Read the human message out of a Sarvam error body, whichever shape the service uses. */
export function readErrorMessage(raw: string, status: number): string {
  try {
    const parsed = JSON.parse(raw) as {
      error?: { message?: string; code?: string; request_id?: string } | string;
      message?: string;
      detail?: string;
      request_id?: string;
    };
    const fromError = typeof parsed.error === "string" ? parsed.error : parsed.error?.message;
    const message = fromError ?? parsed.message ?? parsed.detail;
    const requestId =
      (typeof parsed.error === "object" ? parsed.error?.request_id : undefined) ??
      parsed.request_id;
    if (typeof message === "string" && message.trim()) {
      const ref = requestId ? `, ref ${requestId}` : "";
      return `${message.trim()} (Sarvam ${status}${ref})`;
    }
  } catch {
    // Not JSON; fall through to the raw text.
  }
  const trimmed = raw.trim().slice(0, 200);
  return trimmed ? `Sarvam returned ${status}: ${trimmed}` : `Sarvam returned ${status}.`;
}

/** Statuses Sarvam's docs say to retry: a busy or briefly broken server, not a bad request. */
const RETRY_STATUSES = new Set([429, 500, 502, 503]);
const RETRY_DELAYS_MS = [1500];

/**
 * fetch() against api.sarvam.ai with the subscription key attached and errors as thrown messages.
 * A 429/5xx is retried twice with a short backoff, as Sarvam's error guide asks.
 */
export async function sarvamFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set("api-subscription-key", sarvamKey());

  let lastError = "";
  let lastStatus = 0;

  for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt += 1) {
    const response = await fetch(`${SARVAM_BASE}${path}`, { ...init, headers });
    if (response.ok) return response;

    lastStatus = response.status;
    lastError = await response.text();
    if (!RETRY_STATUSES.has(response.status) || attempt === RETRY_DELAYS_MS.length) break;

    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAYS_MS[attempt] ?? 2000));
  }

  throw new Error(readErrorMessage(lastError, lastStatus));
}

/** Decode the base64 audio or file bytes the browser sends into a File for a multipart request. */
export function fileFromBase64(base64: string, fileName: string, mimeType: string): File {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return new File([bytes], fileName, { type: mimeType });
}

/** A Blob from base64, for requests that upload raw bytes (signed upload URLs). */
export function blobFromBase64(base64: string, mimeType: string): Blob {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return new Blob([bytes], { type: mimeType });
}
