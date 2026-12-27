/** Client-side audio helpers (no secrets, safe in the browser). */

/** Turn a recorded Blob into base64 (no data: prefix) for the server functions. */
export async function blobToBase64(blob: Blob): Promise<string> {
  const buffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunk = 0x8000;
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
  }
  return btoa(binary);
}

/** Turn base64 audio into a Blob the browser can play. */
export function base64AudioToBlob(base64: string, mimeType: string): Blob {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return new Blob([bytes], { type: mimeType });
}

function words(text: string): string[] {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * How close a spoken transcript is to the phrase the traveller was asked to say.
 * Compares the words (not the order), 0 to 1.
 */
export function pronunciationScore(expected: string, heard: string): number {
  const want = words(expected);
  const got = words(heard);
  if (want.length === 0 || got.length === 0) return 0;

  const remaining = [...got];
  let matches = 0;
  for (const word of want) {
    const index = remaining.findIndex(
      (candidate) => candidate === word || candidate.includes(word) || word.includes(candidate),
    );
    if (index !== -1) {
      matches += 1;
      remaining.splice(index, 1);
    }
  }
  return matches / want.length;
}
