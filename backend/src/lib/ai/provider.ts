import type { BrandConfig } from "@/lib/brand";
import type { SanitizedScreenshot } from "./image-guard";
import { ADVISOR_KNOWLEDGE_VERSION, type KnowledgeDocument } from "./knowledge-base";
import {
  DEFAULT_GEMINI_MODEL,
  DEFAULT_OPENROUTER_FREE_MODEL,
  GEMINI_FREE_MODELS,
  GEMINI_MODEL_CATALOG,
  OPENROUTER_FREE_MODELS,
  OPENROUTER_MODEL_CATALOG,
  isAllowedGeminiModel,
  isAllowedOpenRouterFreeModel,
  modelSupportsVision,
  resolveEnvGeminiModel,
  resolveEnvOpenRouterModel,
  type AdvisorProviderId,
  type AllowedGeminiModel,
  type AllowedOpenRouterFreeModel,
  type RemoteProviderId,
} from "./models";
import {
  ADVISOR_PROMPT_VERSION,
  advisorUsageTelemetry,
  buildSystemInstructions,
  type AdvisorContext,
  type AdvisorLanguage,
  type ChatTurn,
} from "./security";
import {
  getAdvisorProviderSettings,
  resolveEffectiveProviderChain,
  type AdvisorProviderSettings,
} from "./settings-store";
import type { TriagePlan } from "./triage";

export {
  DEFAULT_GEMINI_MODEL,
  DEFAULT_OPENROUTER_FREE_MODEL,
  GEMINI_FREE_MODELS,
  GEMINI_MODEL_CATALOG,
  OPENROUTER_FREE_MODELS,
  OPENROUTER_MODEL_CATALOG,
  isAllowedGeminiModel,
  isAllowedOpenRouterFreeModel,
  modelSupportsVision,
  type AdvisorProviderId,
  type AllowedGeminiModel,
  type AllowedOpenRouterFreeModel,
  type RemoteProviderId,
};

export type AdvisorFallbackReason =
  | "timeout"
  | "quota"
  | "daily_quota"
  | "upstream"
  | "auth"
  | "vision_unavailable";

export class AdvisorProviderError extends Error {
  constructor(
    public readonly reason: AdvisorFallbackReason,
    message: string
  ) {
    super(message);
  }
}

export interface AdvisorProviderAttempt {
  provider: AdvisorProviderId;
  model: string;
  status: "ok" | "skipped" | AdvisorFallbackReason;
  latencyMs: number;
  vision?: boolean;
}

export interface AdvisorProviderMeta {
  mode: AdvisorProviderId;
  provider: AdvisorProviderId;
  model: string;
  allowlistedModels: readonly string[];
  allowlistedGeminiModels: readonly string[];
  allowlistedOpenRouterModels: readonly string[];
  effectiveChain: AdvisorProviderId[];
  visionAvailable: boolean;
  visionProviders: RemoteProviderId[];
  promptVersion: string;
  knowledgeVersion: string;
  enabled: boolean;
  label: string;
}

export interface AdvisorReplyRequest {
  brand: BrandConfig;
  messages: ChatTurn[];
  retrievedDocs: KnowledgeDocument[];
  language: AdvisorLanguage;
  context?: AdvisorContext;
  triage?: TriagePlan;
  image?: SanitizedScreenshot;
  timeoutMs?: number;
}

export interface AdvisorRoutingRequest extends AdvisorReplyRequest {
  settings?: AdvisorProviderSettings;
  allowRemote?: boolean;
  skipInstantLocal?: boolean;
  dailyQuotaFallback?: boolean;
}

export interface AdvisorRoutingResult {
  answer: string;
  provider: AdvisorProviderId;
  mode: AdvisorProviderId;
  model: string;
  latencyMs: number;
  fallbackReason: AdvisorFallbackReason | null;
  retryable: boolean;
  instantLocal: boolean;
  visionUsed: boolean;
  visionUnavailable: boolean;
  attempts: AdvisorProviderAttempt[];
}

export function isAllowedFreeModel(model: string): model is AllowedOpenRouterFreeModel {
  return isAllowedOpenRouterFreeModel(model);
}

export function resolveConfiguredFreeModel(): {
  model: AllowedOpenRouterFreeModel;
  rejected?: string;
} {
  const configured = (process.env.OPENROUTER_MODEL || "").trim();
  if (!configured) {
    return { model: DEFAULT_OPENROUTER_FREE_MODEL };
  }
  if (isAllowedOpenRouterFreeModel(configured)) {
    return { model: configured };
  }
  return { model: DEFAULT_OPENROUTER_FREE_MODEL, rejected: configured };
}

export function resolveConfiguredGeminiModel(): {
  model: AllowedGeminiModel;
  rejected?: string;
} {
  const configured = (process.env.GEMINI_MODEL || "").trim();
  if (!configured) {
    return { model: DEFAULT_GEMINI_MODEL };
  }
  if (isAllowedGeminiModel(configured)) {
    return { model: configured };
  }
  return { model: DEFAULT_GEMINI_MODEL, rejected: configured };
}

/**
 * Resolves runtime AI configuration securely on the server only.
 * Reads admin-configured provider preferences + masked server env presence.
 * Never reads NEXT_PUBLIC_* or falls back to paid models.
 */
export function getAdvisorConfig(): AdvisorProviderMeta {
  const enabledFlag = (process.env.AI_ASSISTANT_ENABLED ?? "true").toLowerCase();
  const enabled = enabledFlag !== "false" && enabledFlag !== "0";
  const settings = getAdvisorProviderSettings();
  const effective = resolveEffectiveProviderChain(settings);
  const firstRemote = effective.remoteProviders[0];

  if (enabled && firstRemote) {
    const label =
      firstRemote.provider === "gemini"
        ? `Gemini Direct (${firstRemote.model})`
        : `OpenRouter Free (${firstRemote.model})`;
    return {
      mode: firstRemote.provider,
      provider: firstRemote.provider,
      model: firstRemote.model,
      allowlistedModels: OPENROUTER_FREE_MODELS,
      allowlistedGeminiModels: GEMINI_FREE_MODELS,
      allowlistedOpenRouterModels: OPENROUTER_FREE_MODELS,
      effectiveChain: effective.chain,
      visionAvailable: effective.visionAvailable,
      visionProviders: effective.visionProviders,
      promptVersion: ADVISOR_PROMPT_VERSION,
      knowledgeVersion: ADVISOR_KNOWLEDGE_VERSION,
      enabled: true,
      label,
    };
  }

  return {
    mode: "local",
    provider: "local",
    model: "verified-kb-v3",
    allowlistedModels: OPENROUTER_FREE_MODELS,
    allowlistedGeminiModels: GEMINI_FREE_MODELS,
    allowlistedOpenRouterModels: OPENROUTER_FREE_MODELS,
    effectiveChain: ["local"],
    visionAvailable: false,
    visionProviders: [],
    promptVersion: ADVISOR_PROMPT_VERSION,
    knowledgeVersion: ADVISOR_KNOWLEDGE_VERSION,
    enabled,
    label: "Published knowledge base",
  };
}

function geminiEndpoint(model: AllowedGeminiModel): string {
  const base = (process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com")
    .trim()
    .replace(/\/+$/, "");
  return `${base}/v1beta/models/${encodeURIComponent(model)}:generateContent`;
}

function openRouterEndpoint(): string {
  const base = (process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1")
    .trim()
    .replace(/\/+$/, "");
  return `${base}/chat/completions`;
}

function clampTimeout(requested?: number, envFallback?: string): number {
  if (typeof requested === "number" && Number.isFinite(requested)) {
    return Math.min(20_000, Math.max(1_500, Math.round(requested)));
  }
  const parsed = Number.parseInt(envFallback || "12000", 10) || 12_000;
  return Math.min(20_000, Math.max(1_500, parsed));
}

function maxOutputTokensForTurn(triage?: TriagePlan, hasImage?: boolean): number {
  if (hasImage) return 380;
  return triage?.mode === "playbook" || triage?.mode === "detail" ? 360 : 220;
}

/**
 * Official Gemini Developer API REST adapter (`v1beta/models/{model}:generateContent`).
 * - Sends key strictly via `x-goog-api-key` header (never query params, UI, or logs).
 * - Uses only allowlisted Flash / Flash-Lite models; zero billable tools or grounding.
 */
export async function generateGeminiReply(
  req: AdvisorReplyRequest & { modelOverride?: AllowedGeminiModel }
): Promise<{ answer: string; model: AllowedGeminiModel; latencyMs: number }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new AdvisorProviderError("auth", "Gemini API key is not configured.");
  }

  const model = req.modelOverride ?? resolveEnvGeminiModel();
  if (!isAllowedGeminiModel(model)) {
    throw new AdvisorProviderError("upstream", "Requested Gemini model is not on the allowlist.");
  }

  if (req.image && !modelSupportsVision("gemini", model)) {
    throw new AdvisorProviderError(
      "vision_unavailable",
      "Selected Gemini model does not support screenshot input."
    );
  }

  const timeoutMs = clampTimeout(req.timeoutMs, process.env.GEMINI_TIMEOUT_MS);
  const systemPrompt = buildSystemInstructions({
    brand: req.brand,
    retrievedDocs: req.retrievedDocs,
    language: req.language,
    context: req.context,
    triage: req.triage,
    hasImage: Boolean(req.image),
  });

  const recentTurns = req.messages.slice(-8);
  const contents = recentTurns.map((turn, idx) => {
    const isLastUser = idx === recentTurns.length - 1 && turn.role === "user";
    const parts: Array<
      { text: string } | { inlineData: { mimeType: string; data: string } }
    > = [{ text: turn.content }];
    if (isLastUser && req.image) {
      parts.push({
        inlineData: {
          mimeType: req.image.mimeType,
          data: req.image.base64,
        },
      });
    }
    return {
      role: turn.role === "assistant" ? "model" : "user",
      parts,
    };
  });

  const startedAt = Date.now();
  advisorUsageTelemetry.geminiRequests += 1;
  if (req.image) advisorUsageTelemetry.visionRequests += 1;

  let response: Response;
  try {
    response = await fetch(geminiEndpoint(model), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        contents,
        generationConfig: {
          temperature: 0.15,
          maxOutputTokens: maxOutputTokensForTurn(req.triage, Boolean(req.image)),
        },
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    const isTimeout =
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError");
    throw new AdvisorProviderError(
      isTimeout ? "timeout" : "upstream",
      isTimeout ? "Gemini provider timed out." : "Unable to reach Gemini provider."
    );
  }

  if (response.status === 429 || response.status === 402) {
    throw new AdvisorProviderError("quota", `Gemini quota limited (HTTP ${response.status}).`);
  }
  if (response.status === 408 || response.status === 504) {
    throw new AdvisorProviderError("timeout", `Gemini provider timed out (HTTP ${response.status}).`);
  }
  if (response.status === 401 || response.status === 403) {
    throw new AdvisorProviderError("auth", `Gemini authorization error (HTTP ${response.status}).`);
  }
  if (!response.ok) {
    throw new AdvisorProviderError("upstream", `Gemini returned HTTP ${response.status}.`);
  }

  const parsed = (await response.json().catch(() => null)) as {
    candidates?: Array<{
      content?: {
        parts?: Array<{ text?: string; thought?: boolean }>;
      };
    }>;
  } | null;

  const parts = parsed?.candidates?.[0]?.content?.parts || [];
  const answer = parts
    .filter((part) => !part?.thought && typeof part?.text === "string")
    .map((part) => part.text || "")
    .join("")
    .trim();

  if (!answer) {
    throw new AdvisorProviderError("upstream", "Gemini returned an empty response.");
  }

  return {
    answer,
    model,
    latencyMs: Date.now() - startedAt,
  };
}

/**
 * OpenRouter `:free`-only chat & vision adapter.
 * - Strict `:free` allowlist + `provider: { allow_fallbacks: false }`.
 * - Never sends screenshots to text-only models.
 */
export async function generateOpenRouterReply(
  req: AdvisorReplyRequest & { modelOverride?: AllowedOpenRouterFreeModel }
): Promise<{ answer: string; model: AllowedOpenRouterFreeModel; latencyMs: number }> {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) {
    throw new AdvisorProviderError("auth", "OpenRouter API key is not configured.");
  }

  const model = req.modelOverride ?? resolveEnvOpenRouterModel();
  if (!isAllowedOpenRouterFreeModel(model)) {
    throw new AdvisorProviderError("upstream", "Requested model is not on the free allowlist.");
  }

  if (req.image && !modelSupportsVision("openrouter", model)) {
    throw new AdvisorProviderError(
      "vision_unavailable",
      "Selected OpenRouter model is text-only and cannot accept screenshots."
    );
  }

  const timeoutMs = clampTimeout(req.timeoutMs, process.env.OPENROUTER_TIMEOUT_MS);
  const systemPrompt = buildSystemInstructions({
    brand: req.brand,
    retrievedDocs: req.retrievedDocs,
    language: req.language,
    context: req.context,
    triage: req.triage,
    hasImage: Boolean(req.image),
  });

  const recentTurns = req.messages.slice(-8);
  const formattedMessages = recentTurns.map((turn, idx) => {
    const isLastUser = idx === recentTurns.length - 1 && turn.role === "user";
    if (isLastUser && req.image) {
      return {
        role: "user" as const,
        content: [
          { type: "text", text: turn.content },
          {
            type: "image_url",
            image_url: {
              url: `data:${req.image.mimeType};base64,${req.image.base64}`,
            },
          },
        ],
      };
    }
    return { role: turn.role, content: turn.content };
  });

  const startedAt = Date.now();
  advisorUsageTelemetry.openrouterRequests += 1;
  if (req.image) advisorUsageTelemetry.visionRequests += 1;

  let response: Response;
  try {
    response = await fetch(openRouterEndpoint(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "HTTP-Referer": process.env.CIRCUSPAY_ORIGIN || "https://pay-strax.com",
        "X-Title": `${req.brand.name} Payment Advisor`,
      },
      body: JSON.stringify({
        model,
        stream: false,
        temperature: 0.15,
        max_tokens: maxOutputTokensForTurn(req.triage, Boolean(req.image)),
        // Prevent OpenRouter from routing to any paid fallback provider
        provider: { allow_fallbacks: false },
        messages: [{ role: "system", content: systemPrompt }, ...formattedMessages],
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    const isTimeout =
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError");
    throw new AdvisorProviderError(
      isTimeout ? "timeout" : "upstream",
      isTimeout ? "Free model timed out." : "Unable to reach OpenRouter."
    );
  }

  if (response.status === 429 || response.status === 402) {
    throw new AdvisorProviderError("quota", `Free provider quota limited (HTTP ${response.status}).`);
  }
  if (response.status === 408 || response.status === 504) {
    throw new AdvisorProviderError("timeout", `Free provider timed out (HTTP ${response.status}).`);
  }
  if (response.status === 401 || response.status === 403) {
    throw new AdvisorProviderError("auth", `OpenRouter authorization error (HTTP ${response.status}).`);
  }
  if (!response.ok) {
    throw new AdvisorProviderError("upstream", `OpenRouter returned HTTP ${response.status}.`);
  }

  const parsed = (await response.json().catch(() => null)) as {
    choices?: Array<{ message?: { content?: string | Array<{ type?: string; text?: string }> } }>;
  } | null;

  const rawContent = parsed?.choices?.[0]?.message?.content;
  const answer =
    typeof rawContent === "string"
      ? rawContent.trim()
      : Array.isArray(rawContent)
        ? rawContent
            .map((part) => (typeof part?.text === "string" ? part.text : ""))
            .join("")
            .trim()
        : "";

  if (!answer) {
    throw new AdvisorProviderError("upstream", "OpenRouter returned an empty response.");
  }

  return {
    answer,
    model,
    latencyMs: Date.now() - startedAt,
  };
}

export function generateLocalReply(params: {
  retrievedDocs: KnowledgeDocument[];
  language: AdvisorLanguage;
  fallbackReason?: AdvisorFallbackReason;
  handoff?: boolean;
  triage?: TriagePlan;
  hasImage?: boolean;
}): string {
  advisorUsageTelemetry.localRequests += 1;
  const { retrievedDocs, language, fallbackReason, triage, hasImage } = params;

  if (fallbackReason === "vision_unavailable" || (hasImage && fallbackReason)) {
    const visionNote =
      language === "bn"
        ? "স্ক্রিনশট বিশ্লেষণের জন্য এই মুহূর্তে কোনো ভিশন-সক্ষম এআই প্রোভাইডার সক্রিয় নেই—আপনার ছবি সংরক্ষণ বা পাঠানো হয়নি। অনুগ্রহ করে ত্রুটি বার্তাটি টেক্সটে লিখুন বা নিচের অফিশিয়াল সাপোর্ট বাটন ব্যবহার করুন।\n"
        : "Screenshot analysis is not currently active because no vision-capable AI provider is enabled/configured—your image was not stored or sent externally. Describe the visible error in text or use the official support button below.\n";
    return visionNote + (triage?.localReply || "");
  }

  const prefix =
    fallbackReason === "timeout"
      ? language === "bn"
        ? "লাইভ ফ্রি এআই সময়মতো উত্তর দেয়নি—যাচাইকৃত স্থানীয় নির্দেশিকা:\n"
        : "The live free model timed out—here is verified local guidance:\n"
      : fallbackReason === "quota" || fallbackReason === "daily_quota"
        ? language === "bn"
          ? "ফ্রি এআই কোটা সীমা পূর্ণ হয়েছে—যাচাইকৃত স্থানীয় নির্দেশিকা:\n"
          : "The free AI quota limit was reached—here is verified local guidance:\n"
        : fallbackReason === "upstream" || fallbackReason === "auth"
          ? language === "bn"
            ? "লাইভ এআই সাময়িকভাবে অনুপলব্ধ—যাচাইকৃত স্থানীয় নির্দেশিকা:\n"
            : "Live AI is temporarily unavailable—here is verified local guidance:\n"
          : "";

  if (triage?.localReply) {
    return prefix + triage.localReply;
  }

  if (retrievedDocs.length === 0) {
    return (
      prefix +
      (language === "bn"
        ? "প্রকাশিত নির্দেশিকায় এই প্রশ্নের সুনির্দিষ্ট উত্তর নেই। সহায়তার জন্য নিচের অফিশিয়াল সাপোর্ট কার্ড ব্যবহার করুন।"
        : "That detail is not covered in published PayStrax guidance. Use the official support card below for assistance.")
    );
  }

  const primary = retrievedDocs[0];
  const concise =
    language === "bn"
      ? primary.bnShortAnswer || primary.bnSummary || primary.shortAnswer || primary.summary
      : primary.shortAnswer || primary.summary;
  const step = language === "bn" ? primary.bnNextStep : primary.nextStep;
  return prefix + (step ? `${concise}\n${step}` : concise);
}

/**
 * Strictly sequential provider router with bounded budgets, zero duplicate calls,
 * optional instant-local simple replies, vision eligibility enforcement, and
 * guaranteed verified local fallback as the last step.
 */
export async function executeAdvisorRouting(
  req: AdvisorRoutingRequest
): Promise<AdvisorRoutingResult> {
  const settings = req.settings ?? getAdvisorProviderSettings();
  const allowRemote = req.allowRemote ?? true;
  const hasImage = Boolean(req.image);
  const attempts: AdvisorProviderAttempt[] = [];
  const overallStart = Date.now();

  // 1. Instant local answer for simple/clarifying/guardrail turns (when enabled and no image attached)
  if (
    !hasImage &&
    !req.skipInstantLocal &&
    settings.instantLocalSimple &&
    req.triage?.instantLocalEligible
  ) {
    advisorUsageTelemetry.instantLocalRequests += 1;
    const answer = generateLocalReply({
      retrievedDocs: req.retrievedDocs,
      language: req.language,
      handoff: req.triage.handoff,
      triage: req.triage,
    });
    attempts.push({
      provider: "local",
      model: "verified-kb-instant",
      status: "ok",
      latencyMs: Date.now() - overallStart,
    });
    return {
      answer,
      provider: "local",
      mode: "local",
      model: "verified-kb-instant",
      latencyMs: Date.now() - overallStart,
      fallbackReason: null,
      retryable: false,
      instantLocal: true,
      visionUsed: false,
      visionUnavailable: false,
      attempts,
    };
  }

  // 2. Resolve ordered eligible remote providers (respecting primary, fallbackOrder, enablement, key presence, and vision capability)
  const effective = resolveEffectiveProviderChain(settings, { requireVision: hasImage });

  if (hasImage && (!allowRemote || effective.remoteProviders.length === 0)) {
    const reason: AdvisorFallbackReason =
      !allowRemote && req.dailyQuotaFallback ? "daily_quota" : "vision_unavailable";
    advisorUsageTelemetry.fallbackRequests += 1;
    const answer = generateLocalReply({
      retrievedDocs: req.retrievedDocs,
      language: req.language,
      fallbackReason: reason,
      handoff: true,
      triage: req.triage,
      hasImage: true,
    });
    attempts.push({
      provider: "local",
      model: "verified-kb-v3",
      status: "ok",
      latencyMs: Date.now() - overallStart,
      vision: false,
    });
    return {
      answer,
      provider: "local",
      mode: "local",
      model: "verified-kb-v3",
      latencyMs: Date.now() - overallStart,
      fallbackReason: reason,
      retryable: false,
      instantLocal: false,
      visionUsed: false,
      visionUnavailable: true,
      attempts,
    };
  }

  let lastFailureReason: AdvisorFallbackReason | null = null;

  // 3. Sequential remote execution (strictly one provider at a time; zero duplicate calls)
  if (allowRemote && effective.remoteProviders.length > 0) {
    const perAttemptCap = clampTimeout(req.timeoutMs ?? settings.timeoutMs);
    const totalBudgetMs = Math.min(22_000, Math.max(perAttemptCap, perAttemptCap * 2));

    for (const target of effective.remoteProviders) {
      const elapsed = Date.now() - overallStart;
      const remaining = totalBudgetMs - elapsed;
      if (remaining < 1_200) {
        attempts.push({
          provider: target.provider,
          model: target.model,
          status: "skipped",
          latencyMs: 0,
          vision: hasImage,
        });
        break;
      }

      const attemptStart = Date.now();
      const attemptTimeout = Math.min(perAttemptCap, remaining);
      try {
        const result =
          target.provider === "gemini"
            ? await generateGeminiReply({
                ...req,
                timeoutMs: attemptTimeout,
                modelOverride: target.model as AllowedGeminiModel,
              })
            : await generateOpenRouterReply({
                ...req,
                timeoutMs: attemptTimeout,
                modelOverride: target.model as AllowedOpenRouterFreeModel,
              });

        attempts.push({
          provider: target.provider,
          model: result.model,
          status: "ok",
          latencyMs: result.latencyMs,
          vision: hasImage,
        });
        return {
          answer: result.answer,
          provider: target.provider,
          mode: target.provider,
          model: result.model,
          latencyMs: Date.now() - overallStart,
          fallbackReason: null,
          retryable: false,
          instantLocal: false,
          visionUsed: hasImage,
          visionUnavailable: false,
          attempts,
        };
      } catch (error) {
        const reason: AdvisorFallbackReason =
          error instanceof AdvisorProviderError ? error.reason : "upstream";
        lastFailureReason = reason;
        attempts.push({
          provider: target.provider,
          model: target.model,
          status: reason,
          latencyMs: Date.now() - attemptStart,
          vision: hasImage,
        });
      }
    }
  }

  // 4. Guaranteed local verified KB fallback
  const fallbackReason: AdvisorFallbackReason | null =
    lastFailureReason ?? (req.dailyQuotaFallback ? "daily_quota" : null);
  if (fallbackReason) {
    advisorUsageTelemetry.fallbackRequests += 1;
  }

  const answer = generateLocalReply({
    retrievedDocs: req.retrievedDocs,
    language: req.language,
    fallbackReason: fallbackReason ?? undefined,
    handoff: req.triage?.handoff,
    triage: req.triage,
    hasImage,
  });

  attempts.push({
    provider: "local",
    model: "verified-kb-v3",
    status: "ok",
    latencyMs: 0,
    vision: false,
  });

  return {
    answer,
    provider: "local",
    mode: "local",
    model: "verified-kb-v3",
    latencyMs: Date.now() - overallStart,
    fallbackReason,
    retryable:
      fallbackReason === "timeout" ||
      fallbackReason === "quota" ||
      fallbackReason === "upstream",
    instantLocal: false,
    visionUsed: false,
    visionUnavailable: hasImage,
    attempts,
  };
}
