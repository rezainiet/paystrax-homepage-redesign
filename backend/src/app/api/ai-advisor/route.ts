import { NextRequest, NextResponse } from "next/server";
import { resolveAdvisorActions, type AdvisorActionId } from "@/lib/ai/actions";
import {
  ALLOWED_SCREENSHOT_MIMES,
  MAX_SCREENSHOT_BYTES,
  sanitizeAdvisorScreenshot,
  type SanitizedScreenshot,
} from "@/lib/ai/image-guard";
import {
  ADVISOR_KNOWLEDGE_VERSION,
  buildApprovedKnowledge,
  retrieveKnowledge,
  type KnowledgeDocument,
} from "@/lib/ai/knowledge-base";
import {
  executeAdvisorRouting,
  generateLocalReply,
  getAdvisorConfig,
} from "@/lib/ai/provider";
import {
  ADVISOR_PROMPT_VERSION,
  advisorUsageTelemetry,
  buildAdvisorContact,
  detectHandoffIntent,
  detectLanguage,
  detectSecurityBoundary,
  validateAdvisorPayload,
} from "@/lib/ai/security";
import {
  getAdvisorProviderSettings,
  resolveEffectiveProviderChain,
} from "@/lib/ai/settings-store";
import { triageAdvisorTurn } from "@/lib/ai/triage";
import { clientBucket, HttpError, jsonBody } from "@/lib/admin/http";
import { getPublishedBrand, reserveAdvisorSlot } from "@/lib/admin/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};

const MAX_MULTIPART_CONTENT_LENGTH = MAX_SCREENSHOT_BYTES + 256 * 1024;

function prioritizeContextDocs(
  retrievedDocs: KnowledgeDocument[],
  preferredIds: string[],
  allDocs: KnowledgeDocument[]
): KnowledgeDocument[] {
  const byId = new Map(allDocs.map((d) => [d.id, d]));
  const ordered: KnowledgeDocument[] = [];
  const seen = new Set<string>();
  for (const id of preferredIds) {
    const doc = byId.get(id);
    if (doc && !seen.has(doc.id)) {
      ordered.push(doc);
      seen.add(doc.id);
    }
  }
  for (const doc of retrievedDocs) {
    if (!seen.has(doc.id)) {
      ordered.push(doc);
      seen.add(doc.id);
    }
  }
  return ordered.slice(0, 4);
}

interface ParsedAdvisorRequest {
  body: unknown;
  rawImage?: { buffer: Buffer; mime: string };
}

async function parseAdvisorRequest(request: NextRequest): Promise<ParsedAdvisorRequest> {
  const contentType = (request.headers.get("content-type") || "").toLowerCase();

  if (contentType.includes("multipart/form-data")) {
    const contentLength = Number(request.headers.get("content-length") || "0");
    if (Number.isFinite(contentLength) && contentLength > MAX_MULTIPART_CONTENT_LENGTH) {
      throw new HttpError(
        413,
        "Screenshot exceeds the 2 MB limit. Crop or compress the image first."
      );
    }

    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      throw new HttpError(400, "Invalid multipart upload payload.");
    }

    const payloadRaw = formData.get("payload");
    if (typeof payloadRaw !== "string" || payloadRaw.length === 0 || payloadRaw.length > 32_768) {
      throw new HttpError(400, "Advisor conversation payload is missing or exceeds size limits.");
    }

    let body: unknown;
    try {
      body = JSON.parse(payloadRaw);
    } catch {
      throw new HttpError(400, "Advisor conversation payload must be valid JSON.");
    }

    const imageEntry = formData.get("image");
    if (imageEntry instanceof File && imageEntry.size > 0) {
      if (formData.get("imageNoticeAccepted") !== "true") {
        throw new HttpError(
          400,
          "Confirm that sensitive details (OTPs, passwords, reset links, cards, personal data) are redacted before sending a screenshot."
        );
      }
      if (imageEntry.size > MAX_SCREENSHOT_BYTES) {
        throw new HttpError(
          413,
          "Screenshot exceeds the 2 MB limit. Crop or compress the image first."
        );
      }
      const declaredMime = (imageEntry.type || "").split(";")[0].trim().toLowerCase();
      if (!(ALLOWED_SCREENSHOT_MIMES as readonly string[]).includes(declaredMime)) {
        throw new HttpError(
          415,
          "Only PNG, JPEG, or WebP screenshots are accepted. Do not upload SVGs, PDFs, or other files."
        );
      }
      const buffer = Buffer.from(await imageEntry.arrayBuffer());
      return { body, rawImage: { buffer, mime: declaredMime } };
    }

    return { body };
  }

  const body = await jsonBody(request, 32_768);
  return { body };
}

export async function GET() {
  const config = getAdvisorConfig();
  const brand = getPublishedBrand();
  const contact = buildAdvisorContact(brand);

  return NextResponse.json(
    {
      enabled: config.enabled && brand.advisorEnabled,
      mode: config.mode,
      provider: config.provider,
      model: config.model,
      allowlistedModels: config.allowlistedModels,
      allowlistedGeminiModels: config.allowlistedGeminiModels,
      allowlistedOpenRouterModels: config.allowlistedOpenRouterModels,
      effectiveChain: config.effectiveChain,
      visionAvailable: config.visionAvailable,
      visionProviders: config.visionProviders,
      maxImageBytes: MAX_SCREENSHOT_BYTES,
      allowedImageTypes: ALLOWED_SCREENSHOT_MIMES,
      promptVersion: config.promptVersion,
      knowledgeVersion: config.knowledgeVersion,
      label: config.label,
      suggestedPrompts: brand.suggestions,
      contact,
      privacy:
        "Conversations and screenshots are not stored permanently; never share OTPs, passwords, reset links, card numbers, or private records.",
    },
    { headers: NO_STORE_HEADERS }
  );
}

export async function POST(request: NextRequest) {
  advisorUsageTelemetry.totalRequests += 1;

  const config = getAdvisorConfig();
  const brand = getPublishedBrand();
  const contact = buildAdvisorContact(brand);

  if (!config.enabled || !brand.advisorEnabled) {
    return NextResponse.json(
      {
        error:
          "The Payment Advisor is currently paused by server configuration. Please reach our team using the published contact route.",
        contact,
        actions: resolveAdvisorActions({
          actionIds: ["contact_support", "open_merchant_review"],
          brand,
          language: "en",
          onHomePage: true,
        }),
      },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  let parsed: ParsedAdvisorRequest;
  try {
    parsed = await parseAdvisorRequest(request);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof HttpError ? error.message : "Invalid request payload." },
      { status: error instanceof HttpError ? error.status : 400, headers: NO_STORE_HEADERS }
    );
  }

  const validation = validateAdvisorPayload(parsed.body);
  if (!validation.ok || !validation.messages) {
    return NextResponse.json(
      { error: validation.error || "Invalid request." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const latestUserMessage = validation.messages[validation.messages.length - 1].content;
  const language = detectLanguage(latestUserMessage, validation.language);
  const baseHandoff = detectHandoffIntent(latestUserMessage, validation.context);
  const onHomePage = (validation.context?.page ?? "home") === "home";
  const hasImage = Boolean(parsed.rawImage);

  // 1. Enforce sensitive-data & injection guardrails BEFORE touching image decoding, quota, or remote providers
  const security =
    validation.messages
      .map((turn) => detectSecurityBoundary(turn.content, language))
      .find((check) => check.blocked) || { blocked: false, reason: undefined, safeReply: undefined };

  if (security.blocked && security.safeReply) {
    const boundaryActionIds: AdvisorActionId[] =
      security.reason === "sensitive_credential_data"
        ? ["open_verify_email", "open_forgot_password", "contact_support"]
        : ["contact_support", "open_merchant_review"];
    return NextResponse.json(
      {
        answer: security.safeReply,
        mode: "local",
        provider: "local",
        model: "guardrail",
        promptVersion: ADVISOR_PROMPT_VERSION,
        knowledgeVersion: ADVISOR_KNOWLEDGE_VERSION,
        language,
        handoff: true,
        handoffReason: "boundary",
        boundary: security.reason,
        retryable: false,
        visionAvailable: config.visionAvailable,
        visionUsed: false,
        visionUnavailable: false,
        actions: resolveAdvisorActions({
          actionIds: boundaryActionIds,
          brand,
          language,
          onHomePage,
        }),
        contact,
        sources: [],
        attempts: [{ provider: "local", model: "guardrail", status: "ok", latencyMs: 0 }],
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  }

  // 2. Build KB context & triage plan so instant-local turns avoid consuming daily remote provider slots
  const approvedDocs = buildApprovedKnowledge(brand);
  const retrieved = retrieveKnowledge(latestUserMessage, 4, approvedDocs);
  const retrievedDocs = retrieved.map((r) => r.doc);
  const triage = triageAdvisorTurn({
    messages: validation.messages,
    language,
    context: validation.context,
    retrievedDocs,
    baseHandoff,
    hasImage,
  });
  const contextDocs = prioritizeContextDocs(retrievedDocs, triage.preferredDocIds, approvedDocs);
  const sources = contextDocs.map((d) => ({
    id: d.id,
    category: d.category,
    title: language === "bn" && d.bnTitle ? d.bnTitle : d.title,
  }));

  const settings = getAdvisorProviderSettings();
  const effectiveForTurn = resolveEffectiveProviderChain(settings, { requireVision: hasImage });
  const willUseInstantLocal =
    !hasImage && settings.instantLocalSimple && triage.instantLocalEligible;
  const wantsRemote = !willUseInstantLocal && effectiveForTurn.remoteProviders.length > 0;

  // 3. Enforce per-client rate limit & UTC daily remote cap before heavy image decode or remote calls
  const clientKey = clientBucket(request);
  let slot;
  try {
    slot = reserveAdvisorSlot(clientKey, wantsRemote);
  } catch {
    const answer = generateLocalReply({
      retrievedDocs: contextDocs,
      language,
      fallbackReason: "upstream",
      handoff: true,
      triage,
    });
    return NextResponse.json(
      {
        answer,
        mode: "local",
        provider: "local",
        model: "verified-kb-v3",
        promptVersion: ADVISOR_PROMPT_VERSION,
        knowledgeVersion: ADVISOR_KNOWLEDGE_VERSION,
        language,
        handoff: true,
        handoffReason: "fallback",
        fallbackReason: "upstream",
        retryable: true,
        visionAvailable: config.visionAvailable,
        visionUsed: false,
        visionUnavailable: hasImage,
        actions: resolveAdvisorActions({
          actionIds: ["contact_support", ...triage.actionIds],
          brand,
          language,
          onHomePage,
        }),
        contact,
        sources,
        attempts: [{ provider: "local", model: "verified-kb-v3", status: "ok", latencyMs: 0 }],
      },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  if (!slot.allowed) {
    advisorUsageTelemetry.rateLimitedRequests += 1;
    const answer =
      language === "bn"
        ? "অল্প সময়ে অনেক অনুরোধ পাঠানো হয়েছে। এক মিনিট পর আবার চেষ্টা করুন অথবা নিচের অফিশিয়াল সাপোর্ট কার্ড ব্যবহার করুন।"
        : "Too many requests were sent in a short window. Wait a minute to try again, or use the official support card below.";
    return NextResponse.json(
      {
        error: answer,
        answer,
        mode: "local",
        provider: "local",
        model: "verified-kb-v3",
        promptVersion: ADVISOR_PROMPT_VERSION,
        knowledgeVersion: ADVISOR_KNOWLEDGE_VERSION,
        language,
        handoff: true,
        handoffReason: "fallback",
        fallbackReason: "quota",
        retryable: true,
        visionAvailable: config.visionAvailable,
        visionUsed: false,
        visionUnavailable: hasImage,
        actions: resolveAdvisorActions({
          actionIds: ["contact_support"],
          brand,
          language,
          onHomePage,
        }),
        contact,
        sources: [],
        attempts: [{ provider: "local", model: "verified-kb-v3", status: "quota", latencyMs: 0 }],
      },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          "Retry-After": "60",
        },
      }
    );
  }

  // 4. Decode, validate magic bytes, enforce pixel cap, and strip metadata in memory (zero disk storage)
  let sanitizedImage: SanitizedScreenshot | undefined;
  if (parsed.rawImage) {
    try {
      sanitizedImage = await sanitizeAdvisorScreenshot(
        parsed.rawImage.buffer,
        parsed.rawImage.mime
      );
    } catch (error) {
      return NextResponse.json(
        {
          error:
            error instanceof HttpError
              ? error.message
              : "The screenshot could not be validated. Upload a PNG, JPEG, or WebP image under 2 MB.",
        },
        { status: error instanceof HttpError ? error.status : 400, headers: NO_STORE_HEADERS }
      );
    }
  }

  // 5. Execute strictly sequential provider routing (Gemini / OpenRouter / verified local fallback)
  const routing = await executeAdvisorRouting({
    brand,
    messages: validation.messages,
    retrievedDocs: contextDocs,
    language,
    context: validation.context,
    triage,
    image: sanitizedImage,
    settings,
    allowRemote: slot.useProvider,
    dailyQuotaFallback: slot.fallbackReason === "daily_quota",
  });

  const handoff =
    triage.handoff ||
    routing.visionUnavailable ||
    Boolean(routing.fallbackReason && routing.fallbackReason !== "daily_quota");
  const handoffReason = triage.handoffReason ?? (handoff ? "fallback" : null);

  const actionIds: AdvisorActionId[] = handoff
    ? ["contact_support", ...triage.actionIds]
    : triage.actionIds;
  const actions = resolveAdvisorActions({
    actionIds,
    brand,
    language,
    onHomePage,
  });

  return NextResponse.json(
    {
      answer: routing.answer,
      mode: routing.mode,
      provider: routing.provider,
      model: routing.model,
      promptVersion: ADVISOR_PROMPT_VERSION,
      knowledgeVersion: ADVISOR_KNOWLEDGE_VERSION,
      triage: {
        mode: triage.mode,
        playbook: triage.playbook,
      },
      language,
      handoff,
      handoffReason,
      fallbackReason: routing.fallbackReason,
      retryable: routing.retryable,
      instantLocal: routing.instantLocal,
      visionAvailable: config.visionAvailable,
      visionUsed: routing.visionUsed,
      visionUnavailable: routing.visionUnavailable,
      attempts: routing.attempts,
      actions,
      contact,
      sources,
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}
