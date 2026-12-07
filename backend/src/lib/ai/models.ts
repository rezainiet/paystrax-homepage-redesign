/**
 * Strict server-side provider and model allowlists for the PayStrax Payment Advisor.
 * - Direct Gemini: official Gemini Developer API Flash / Flash-Lite models only
 *   (no paid-only Pro/video/imagen routes, no Google Search grounding or billable tools).
 * - OpenRouter: verified `$0 / $0` `:free` models only (never paid models or paid fallbacks).
 */

export type RemoteProviderId = "gemini" | "openrouter";
export type AdvisorProviderId = RemoteProviderId | "local";

export interface ModelDescriptor {
  id: string;
  provider: RemoteProviderId;
  label: string;
  supportsVision: boolean;
  tierNote: string;
}

export const GEMINI_MODEL_CATALOG = [
  {
    id: "gemini-3.5-flash-lite",
    provider: "gemini",
    label: "Gemini 3.5 Flash-Lite",
    supportsVision: true,
    tierNote: "Gemini Developer API free-tier eligible (text + vision)",
  },
  {
    id: "gemini-3.8-flash",
    provider: "gemini",
    label: "Gemini 3.8 Flash",
    supportsVision: true,
    tierNote: "Gemini Developer API free-tier eligible (text + vision)",
  },
  {
    id: "gemini-2.5-flash-lite",
    provider: "gemini",
    label: "Gemini 2.5 Flash-Lite",
    supportsVision: true,
    tierNote: "Gemini Developer API free-tier eligible (text + vision)",
  },
  {
    id: "gemini-2.5-flash",
    provider: "gemini",
    label: "Gemini 2.5 Flash",
    supportsVision: true,
    tierNote: "Gemini Developer API free-tier eligible (text + vision)",
  },
] as const satisfies readonly ModelDescriptor[];

export const OPENROUTER_MODEL_CATALOG = [
  {
    id: "google/gemma-4-31b-it:free",
    provider: "openrouter",
    label: "Gemma 4 31B (:free)",
    supportsVision: true,
    tierNote: "OpenRouter :free ($0 prompt / $0 completion, text + vision)",
  },
  {
    id: "google/gemma-4-26b-a4b-it:free",
    provider: "openrouter",
    label: "Gemma 4 26B A4B (:free)",
    supportsVision: true,
    tierNote: "OpenRouter :free ($0 prompt / $0 completion, text + vision)",
  },
  {
    id: "nvidia/nemotron-3.5-lightning:free",
    provider: "openrouter",
    label: "Nemotron 3.5 Lightning (:free)",
    supportsVision: false,
    tierNote: "OpenRouter :free ($0 prompt / $0 completion, text only)",
  },
] as const satisfies readonly ModelDescriptor[];

export type AllowedGeminiModel = (typeof GEMINI_MODEL_CATALOG)[number]["id"];
export type AllowedOpenRouterFreeModel = (typeof OPENROUTER_MODEL_CATALOG)[number]["id"];

export const GEMINI_FREE_MODELS = GEMINI_MODEL_CATALOG.map((m) => m.id) as readonly AllowedGeminiModel[];
export const OPENROUTER_FREE_MODELS = OPENROUTER_MODEL_CATALOG.map(
  (m) => m.id
) as readonly AllowedOpenRouterFreeModel[];

export const DEFAULT_GEMINI_MODEL: AllowedGeminiModel = "gemini-3.5-flash-lite";
export const DEFAULT_OPENROUTER_FREE_MODEL: AllowedOpenRouterFreeModel =
  "google/gemma-4-31b-it:free";

export function isAllowedGeminiModel(model: string): model is AllowedGeminiModel {
  return typeof model === "string" && (GEMINI_FREE_MODELS as readonly string[]).includes(model);
}

export function isAllowedOpenRouterFreeModel(model: string): model is AllowedOpenRouterFreeModel {
  return (
    typeof model === "string" &&
    model.endsWith(":free") &&
    (OPENROUTER_FREE_MODELS as readonly string[]).includes(model)
  );
}

export function getModelDescriptor(
  provider: RemoteProviderId,
  modelId: string
): ModelDescriptor | undefined {
  const list: readonly ModelDescriptor[] =
    provider === "gemini" ? GEMINI_MODEL_CATALOG : OPENROUTER_MODEL_CATALOG;
  return list.find((m) => m.id === modelId);
}

export function modelSupportsVision(provider: RemoteProviderId, modelId: string): boolean {
  return Boolean(getModelDescriptor(provider, modelId)?.supportsVision);
}

export function resolveEnvGeminiModel(): AllowedGeminiModel {
  const raw = (process.env.GEMINI_MODEL || "").trim();
  return isAllowedGeminiModel(raw) ? raw : DEFAULT_GEMINI_MODEL;
}

export function resolveEnvOpenRouterModel(): AllowedOpenRouterFreeModel {
  const raw = (process.env.OPENROUTER_MODEL || "").trim();
  return isAllowedOpenRouterFreeModel(raw) ? raw : DEFAULT_OPENROUTER_FREE_MODEL;
}
