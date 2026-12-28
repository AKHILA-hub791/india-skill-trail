import { SARVAM_BASE } from "@/lib/sarvam";

/**
 * Sarvam Token Factory — the open-weight models, called through the same
 * OpenAI-compatible /v2 chat completions endpoint the Guru already uses.
 * The list is read from GET /v2/models, which needs no key.
 */

export type TokenFactoryModel = { id: string; label: string };

/** A few of the Token Factory chat models the Guru can be asked with. */
export const GURU_MODELS: TokenFactoryModel[] = [
  { id: "sarvam-105b", label: "Sarvam 105B" },
  { id: "sarvam-105b-conversations", label: "Sarvam 105B Conversations" },
  { id: "glm5.3-flash", label: "GLM 5.3 Flash" },
  { id: "gemma4", label: "Gemma 4 31B" },
  { id: "qwen38-27b", label: "Qwen 3.8 27B" },
  { id: "deepseekv4-pro", label: "DeepSeek V4 Pro" },
  { id: "kimi-k3.1-pro", label: "Kimi K3.1 Pro" },
];

type ModelsReply = {
  data?: { id?: string; display_name?: string; type?: string }[];
};

/** Every chat model Token Factory offers, straight from GET /v2/models. */
export async function listChatModels(): Promise<TokenFactoryModel[]> {
  const response = await fetch(`${SARVAM_BASE}/v2/models`);
  if (!response.ok) return GURU_MODELS;
  const reply = (await response.json()) as ModelsReply;
  const rows = (reply.data ?? [])
    .filter((model) => model.type === "chat" && typeof model.id === "string")
    .map((model) => ({ id: model.id ?? "", label: model.display_name ?? model.id ?? "" }));
  return rows.length > 0 ? rows : GURU_MODELS;
}
