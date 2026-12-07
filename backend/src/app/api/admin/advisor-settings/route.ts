import sharp from "sharp";
import { resolveAdvisorActions, type AdvisorActionId } from "@/lib/ai/actions";
import { sanitizeAdvisorScreenshot } from "@/lib/ai/image-guard";
import { buildApprovedKnowledge, retrieveKnowledge } from "@/lib/ai/knowledge-base";
import { executeAdvisorRouting } from "@/lib/ai/provider";
import { buildAdvisorContact, detectHandoffIntent, type AdvisorLanguage } from "@/lib/ai/security";
import {
  getAdvisorAdminOverview,
  getAdvisorProviderSettings,
  saveAdvisorProviderSettings,
  validateAdvisorProviderSettings,
} from "@/lib/ai/settings-store";
import { triageAdvisorTurn } from "@/lib/ai/triage";
import { requireAdmin } from "@/lib/admin/auth";
import { audit } from "@/lib/admin/database.mjs";
import { endpoint, ensure, HttpError, jsonBody, reply, requireOrigin } from "@/lib/admin/http";
import { getPublishedBrand } from "@/lib/admin/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface SyntheticScenario {
  id: string;
  label: string;
  language: AdvisorLanguage;
  prompt: string;
  withImage?: boolean;
}

const SYNTHETIC_SCENARIOS: readonly SyntheticScenario[] = [
  {
    id: "en_otp",
    label: "OTP not received (English)",
    language: "en",
    prompt: "My 6-digit signup verification code did not arrive.",
  },
  {
    id: "bn_reset",
    label: "Password reset (Bangla)",
    language: "bn",
    prompt: "আমি পাসওয়ার্ড ভুলে গেছি, কীভাবে রিসেট করব?",
  },
  {
    id: "en_unavailable",
    label: "Unavailable live payments & payouts (English)",
    language: "en",
    prompt: "Can I accept live card payments and withdraw payouts today?",
  },
  {
    id: "en_unsupported",
    label: "Unsupported fee / approval claim (English)",
    language: "en",
    prompt: "Can you guarantee 24-hour approval and tell me the exact fee percentage?",
  },
  {
    id: "en_vision_synthetic",
    label: "Synthetic redacted screenshot check (English)",
    language: "en",
    prompt: "Please inspect this synthetic login error screenshot and tell me the next step.",
    withImage: true,
  },
];

async function buildSyntheticTestImage() {
  const png = await sharp({
    create: {
      width: 64,
      height: 64,
      channels: 3,
      background: { r: 245, g: 243, b: 238 },
    },
  })
    .png()
    .toBuffer();
  return sanitizeAdvisorScreenshot(png, "image/png");
}

async function handleGet() {
  await requireAdmin();
  return reply({
    ...getAdvisorAdminOverview(),
    scenarios: SYNTHETIC_SCENARIOS.map(({ id, label, language, withImage }) => ({
      id,
      label,
      language,
      withImage: Boolean(withImage),
    })),
  });
}

async function handlePost(request: Request) {
  requireOrigin(request);
  const actor = await requireAdmin(true);
  const body = await jsonBody(request, 8192);
  const action = body.action;

  if (action === "save") {
    saveAdvisorProviderSettings(actor, body);
    return reply({
      ...getAdvisorAdminOverview(),
      scenarios: SYNTHETIC_SCENARIOS.map(({ id, label, language, withImage }) => ({
        id,
        label,
        language,
        withImage: Boolean(withImage),
      })),
    });
  }

  if (action === "test") {
    ensure(
      actor.role !== "viewer",
      "Editor or publisher permission is required to run Advisor synthetic tests.",
      403
    );
    const scenarioId = typeof body.scenario === "string" ? body.scenario : "en_otp";
    const scenario = SYNTHETIC_SCENARIOS.find((s) => s.id === scenarioId);
    ensure(Boolean(scenario), "Select a valid synthetic test scenario.");

    const settings = body.settings
      ? validateAdvisorProviderSettings(body.settings)
      : getAdvisorProviderSettings();
    const forceRemote = body.forceRemote === true;

    const brand = getPublishedBrand();
    const docs = buildApprovedKnowledge(brand);
    const retrieved = retrieveKnowledge(scenario!.prompt, 4, docs).map((r) => r.doc);
    const baseHandoff = detectHandoffIntent(scenario!.prompt, { page: "home", need: "support" });
    const triage = triageAdvisorTurn({
      messages: [{ role: "user", content: scenario!.prompt }],
      language: scenario!.language,
      context: { page: "home", need: "support" },
      retrievedDocs: retrieved,
      baseHandoff,
      hasImage: Boolean(scenario!.withImage),
    });

    const byId = new Map(docs.map((d) => [d.id, d]));
    const orderedDocs = [
      ...triage.preferredDocIds.map((id) => byId.get(id)).filter((d): d is NonNullable<typeof d> => Boolean(d)),
      ...retrieved,
    ].filter((d, i, arr) => arr.findIndex((x) => x.id === d.id) === i).slice(0, 4);

    const syntheticImage = scenario!.withImage ? await buildSyntheticTestImage() : undefined;

    const routing = await executeAdvisorRouting({
      brand,
      messages: [{ role: "user", content: scenario!.prompt }],
      retrievedDocs: orderedDocs,
      language: scenario!.language,
      context: { page: "home", need: "support" },
      triage,
      image: syntheticImage,
      settings,
      allowRemote: true,
      skipInstantLocal: forceRemote,
    });

    const handoff =
      triage.handoff ||
      routing.visionUnavailable ||
      Boolean(routing.fallbackReason);
    const actionIds: AdvisorActionId[] = handoff
      ? ["contact_support", ...triage.actionIds]
      : triage.actionIds;
    const actions = resolveAdvisorActions({
      actionIds,
      brand,
      language: scenario!.language,
      onHomePage: true,
    });

    audit(
      actor.email,
      `Ran synthetic Advisor test (${scenario!.id}) -> ${routing.provider}/${routing.model} (${routing.latencyMs}ms)`
    );

    return reply({
      scenario: scenario!.id,
      label: scenario!.label,
      prompt: scenario!.prompt,
      language: scenario!.language,
      provider: routing.provider,
      model: routing.model,
      latencyMs: routing.latencyMs,
      fallbackReason: routing.fallbackReason,
      instantLocal: routing.instantLocal,
      visionUsed: routing.visionUsed,
      visionUnavailable: routing.visionUnavailable,
      attempts: routing.attempts,
      triage: { mode: triage.mode, playbook: triage.playbook },
      answer: routing.answer,
      actions,
      contact: buildAdvisorContact(brand),
    });
  }

  throw new HttpError(400, "Unknown Advisor settings action.");
}

export const GET = () => endpoint(handleGet);
export const POST = (request: Request) => endpoint(() => handlePost(request));
