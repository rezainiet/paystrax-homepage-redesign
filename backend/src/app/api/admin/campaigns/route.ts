import { requireAdmin } from "@/lib/admin/auth";
import {
  createCampaignDraft,
  listCampaigns,
  previewCampaignAudience,
  runCampaignJob,
  setCampaignActivation,
  updateCampaignDraft,
} from "@/lib/admin/contacts-store.mjs";
import {
  getPublishedMarketingTemplateVersion,
  listEmailTemplates,
} from "@/lib/admin/email-templates-store";
import { endpoint, ensure, jsonBody, reply, requireOrigin, valueText } from "@/lib/admin/http";
import { getPublishedBrand } from "@/lib/admin/store";
import {
  buildRuntimeCommonVariables,
  compileEmailTemplate,
} from "@/lib/mail/builder";
import { getMarketingTransportStatus } from "@/lib/mail/marketing-transport";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return endpoint(async () => {
    await requireAdmin(false);
    const { publishedMarketingTemplates } = listEmailTemplates();
    return reply({
      ...listCampaigns(),
      publishedMarketingTemplates,
      marketingTransport: getMarketingTransportStatus(),
    });
  });
}

export async function POST(req: Request) {
  return endpoint(async () => {
    requireOrigin(req);
    const body = await jsonBody(req, 32768);
    const action = valueText(body.action, 40);

    if (action === "preview") {
      await requireAdmin(false);
      const campaignId = valueText(body.campaignId || "", 64, true);
      const mode = body.mode === "live" ? "live" : "dry_run";
      const filter =
        body.audienceFilter && typeof body.audienceFilter === "object"
          ? (body.audienceFilter as Record<string, unknown>)
          : {};
      return reply({
        preview: previewCampaignAudience(filter, campaignId, mode),
        marketingTransport: getMarketingTransportStatus(),
      });
    }

    if (action === "create") {
      const actor = await requireAdmin(true);
      const name = valueText(body.name, 120);
      const templateId = valueText(body.templateId || "", 64, true);
      const requestedVerId = valueText(body.templateVersionId || "", 64, true);
      let resolvedTemplateVersionId = "";
      let templateSubject = "";
      let templatePreheader = "";
      if (templateId) {
        const tpl = getPublishedMarketingTemplateVersion(templateId, requestedVerId || undefined);
        ensure(
          Boolean(tpl),
          "Select a valid published marketing email template containing an unsubscribe link.",
          400
        );
        resolvedTemplateVersionId = tpl!.versionId;
        templateSubject = tpl!.subject;
        templatePreheader = tpl!.preheader;
      }
      const subject = valueText(body.subject || templateSubject, 160);
      const preheader = valueText(body.preheader || templatePreheader, 200, true);
      const bodyText = valueText(body.bodyText || "", 8000, Boolean(templateId));
      const scheduledFor = valueText(body.scheduledFor || "", 40, true) || null;
      const audienceFilter =
        body.audienceFilter && typeof body.audienceFilter === "object"
          ? (body.audienceFilter as Record<string, unknown>)
          : {};
      try {
        const id = createCampaignDraft(
          {
            name,
            subject,
            preheader,
            bodyText,
            templateId,
            templateVersionId: resolvedTemplateVersionId,
            audienceFilter,
            scheduledFor,
          },
          actor.email
        );
        return reply({ ok: true, id }, 201);
      } catch (err) {
        return reply({ error: err instanceof Error ? err.message : "Could not create draft." }, 400);
      }
    }

    if (action === "update") {
      const actor = await requireAdmin(true);
      const campaignId = valueText(body.campaignId, 64);
      const name = valueText(body.name, 120);
      const templateId = valueText(body.templateId || "", 64, true);
      const requestedVerId = valueText(body.templateVersionId || "", 64, true);
      let resolvedTemplateVersionId = "";
      let templateSubject = "";
      let templatePreheader = "";
      if (templateId) {
        const tpl = getPublishedMarketingTemplateVersion(templateId, requestedVerId || undefined);
        ensure(
          Boolean(tpl),
          "Select a valid published marketing email template containing an unsubscribe link.",
          400
        );
        resolvedTemplateVersionId = tpl!.versionId;
        templateSubject = tpl!.subject;
        templatePreheader = tpl!.preheader;
      }
      const subject = valueText(body.subject || templateSubject, 160);
      const preheader = valueText(body.preheader || templatePreheader, 200, true);
      const bodyText = valueText(body.bodyText || "", 8000, Boolean(templateId));
      const scheduledFor = valueText(body.scheduledFor || "", 40, true) || null;
      const audienceFilter =
        body.audienceFilter && typeof body.audienceFilter === "object"
          ? (body.audienceFilter as Record<string, unknown>)
          : {};
      try {
        const res = updateCampaignDraft(
          campaignId,
          {
            name,
            subject,
            preheader,
            bodyText,
            templateId,
            templateVersionId: resolvedTemplateVersionId,
            audienceFilter,
            scheduledFor,
          },
          actor.email
        );
        return reply(res);
      } catch (err) {
        return reply({ error: err instanceof Error ? err.message : "Could not update draft." }, 400);
      }
    }

    if (action === "set_activation") {
      const actor = await requireAdmin(true);
      ensure(
        actor.role === "publisher",
        "Publisher permission is required to change per-campaign delivery activation.",
        403
      );
      const campaignId = valueText(body.campaignId, 64);
      const activated = body.activated === true;
      try {
        return reply(setCampaignActivation(campaignId, activated, actor.email));
      } catch (err) {
        return reply({ error: err instanceof Error ? err.message : "Could not update activation." }, 400);
      }
    }

    if (action === "queue_job") {
      const actor = await requireAdmin(true);
      const mode = body.mode === "live" ? "live" : "dry_run";
      if (mode === "live") {
        ensure(
          actor.role === "publisher",
          "Publisher permission is required to request live campaign delivery.",
          403
        );
      }
      const campaignId = valueText(body.campaignId, 64);
      const idempotencyKey = valueText(body.idempotencyKey || "", 128, true);
      const origin = process.env.CIRCUSPAY_ORIGIN || new URL(req.url).origin;
      const transportStatus = getMarketingTransportStatus();
      try {
        const result = runCampaignJob({
          campaignId,
          mode,
          idempotencyKey,
          actor: actor.email,
          transportStatus,
          origin,
        });
        let templateDryRunPreview: {
          templateId: string;
          templateName: string;
          versionNumber: number;
          renderedCount: number;
          sampleSubject: string;
          sampleContainsUnsubscribe: boolean;
        } | null = null;
        if (!result.blocked && mode === "dry_run") {
          const all = listCampaigns().campaigns;
          const cmp = all.find((c) => c.id === campaignId);
          if (cmp?.templateId) {
            const tpl = getPublishedMarketingTemplateVersion(
              cmp.templateId,
              cmp.templateVersionId || undefined
            );
            if (tpl) {
              const brand = getPublishedBrand();
              const firstRecipient = result.unsubscribePreviewUrls[0];
              const compiled = compileEmailTemplate({
                brand,
                subject: tpl.subject,
                preheader: tpl.preheader,
                blocks: tpl.blocks,
                eventKey: "marketing_campaign",
                category: "marketing",
                origin,
                previewMode: true,
                variables: {
                  ...buildRuntimeCommonVariables({
                    brand,
                    origin,
                    merchantName: firstRecipient?.name || firstRecipient?.company || "Merchant",
                    companyName: firstRecipient?.company || "Merchant",
                  }),
                  unsubscribe_url:
                    firstRecipient?.unsubscribeUrl ||
                    `${origin}/unsubscribe?token=PREVIEW_UNSUBSCRIBE_TOKEN`,
                },
              });
              templateDryRunPreview = {
                templateId: tpl.templateId,
                templateName: tpl.name,
                versionNumber: tpl.versionNumber,
                renderedCount: result.job.processedCount,
                sampleSubject: compiled.subject,
                sampleContainsUnsubscribe:
                  compiled.html.includes("/unsubscribe?token=") &&
                  compiled.text.includes("/unsubscribe?token="),
              };
            }
          }
        }
        return reply({ ...result, templateDryRunPreview }, result.blocked ? 409 : 200);
      } catch (err) {
        return reply({ error: err instanceof Error ? err.message : "Could not run campaign job." }, 400);
      }
    }

    return reply({ error: "Unknown campaign operation." }, 400);
  });
}
