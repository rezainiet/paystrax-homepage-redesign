import { requireAdmin } from "@/lib/admin/auth";
import { audit } from "@/lib/admin/database.mjs";
import {
  assignEventTemplateBinding,
  createEmailTemplate,
  duplicateEmailTemplate,
  listEmailTemplates,
  publishEmailTemplate,
  rollbackEmailTemplateVersion,
  setEmailTemplateArchived,
  unassignEventTemplateBinding,
  updateEmailTemplateDraft,
} from "@/lib/admin/email-templates-store";
import { endpoint, ensure, jsonBody, reply, requireOrigin, valueText } from "@/lib/admin/http";
import { getPublishedBrand } from "@/lib/admin/store";
import {
  buildFakePreviewVariables,
  buildStarterTemplate,
  categoryForEvent,
  compileEmailTemplate,
  EMAIL_EVENTS,
  EMAIL_PLACEHOLDERS,
  normalizeEventKey,
  sanitizeEmailBlocks,
  validateEmailTemplateDraft,
  type EmailTemplateCategory,
} from "@/lib/mail/builder";
import {
  getMailTransportStatus,
  resolveMailTransportMode,
  sendTransactionalEmail,
} from "@/lib/mail/transport";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function resolveOrigin(req: Request): string {
  return process.env.CIRCUSPAY_ORIGIN || new URL(req.url).origin;
}

export async function GET() {
  return endpoint(async () => {
    await requireAdmin(false);
    const brand = getPublishedBrand();
    const mail = getMailTransportStatus();
    return reply({
      ...listEmailTemplates(),
      events: EMAIL_EVENTS,
      placeholders: EMAIL_PLACEHOLDERS,
      previewVariables: buildFakePreviewVariables(brand),
      brandAssets: brand.assets,
      mailTransport: mail.transport,
      canCapturePreview: mail.transport === "capture",
    });
  });
}

export async function POST(req: Request) {
  return endpoint(async () => {
    requireOrigin(req);
    const body = await jsonBody(req, 96_000);
    const action = valueText(body.action, 40);
    const origin = resolveOrigin(req);

    // Read-only server-side preview (viewer+) with synthetic preview data only
    if (action === "preview") {
      await requireAdmin(false);
      const brand = getPublishedBrand();
      const eventKey = normalizeEventKey(body.eventKey);
      const category: EmailTemplateCategory = categoryForEvent(
        eventKey,
        body.category === "marketing" ? "marketing" : "transactional"
      );
      const subject = valueText(body.subject || "", 160, true);
      const preheader = valueText(body.preheader || "", 200, true);
      try {
        const blocks = sanitizeEmailBlocks(body.blocks);
        const validation = validateEmailTemplateDraft({
          subject,
          preheader,
          blocks,
          eventKey,
          category,
        });
        const variables = buildFakePreviewVariables(brand);
        const compiled = compileEmailTemplate({
          brand,
          subject: subject || `${brand.name} preview`,
          preheader,
          blocks,
          eventKey,
          category,
          variables,
          origin,
          previewMode: true,
        });
        return reply({
          ok: true,
          preview: compiled,
          validation,
          syntheticPreview: true,
        });
      } catch (err) {
        return reply(
          { error: err instanceof Error ? err.message : "Could not render email preview." },
          400
        );
      }
    }

    // Local capture-only preview write (editor+, blocked unless transport === "capture")
    if (action === "capture_preview") {
      const actor = await requireAdmin(true);
      const transportMode = resolveMailTransportMode();
      ensure(
        transportMode === "capture",
        "Preview capture is only available when CIRCUSPAY_MAIL_TRANSPORT=capture (real sends are blocked).",
        409
      );
      const brand = getPublishedBrand();
      const eventKey = normalizeEventKey(body.eventKey);
      const category: EmailTemplateCategory = categoryForEvent(
        eventKey,
        body.category === "marketing" ? "marketing" : "transactional"
      );
      const subject = valueText(body.subject || "", 160);
      const preheader = valueText(body.preheader || "", 200, true);
      try {
        const blocks = sanitizeEmailBlocks(body.blocks);
        const compiled = compileEmailTemplate({
          brand,
          subject: `[PREVIEW] ${subject}`,
          preheader,
          blocks,
          eventKey,
          category,
          variables: buildFakePreviewVariables(brand),
          origin,
          previewMode: true,
        });
        const result = await sendTransactionalEmail({
          to: "alex.rivera@example.invalid",
          rendered: {
            templateId: "template_preview",
            subject: compiled.subject,
            html: compiled.html,
            text: compiled.text,
          },
        });
        audit(actor.email, `Captured synthetic email preview (${eventKey || "unassigned"}) -> ${result.id}`);
        return reply({
          ok: true,
          captureId: result.id,
          mode: result.mode,
          message: "Synthetic preview captured locally (no external email sent).",
        });
      } catch (err) {
        return reply(
          { error: err instanceof Error ? err.message : "Could not capture preview." },
          400
        );
      }
    }

    if (action === "starter") {
      await requireAdmin(false);
      const eventKey = normalizeEventKey(body.eventKey);
      return reply({ ok: true, starter: buildStarterTemplate(eventKey) });
    }

    if (action === "create") {
      const actor = await requireAdmin(true);
      try {
        const res = createEmailTemplate(
          {
            name: valueText(body.name, 120),
            description: valueText(body.description || "", 240, true),
            eventKey: body.eventKey,
            category: body.category,
            subject: typeof body.subject === "string" ? body.subject : undefined,
            preheader: typeof body.preheader === "string" ? body.preheader : undefined,
            blocks: body.blocks,
          },
          actor.email
        );
        return reply({ ok: true, ...res }, 201);
      } catch (err) {
        return reply({ error: err instanceof Error ? err.message : "Could not create template." }, 400);
      }
    }

    if (action === "update") {
      const actor = await requireAdmin(true);
      try {
        const res = updateEmailTemplateDraft(
          valueText(body.templateId, 64),
          {
            name: typeof body.name === "string" ? body.name : undefined,
            description: typeof body.description === "string" ? body.description : undefined,
            eventKey: body.eventKey,
            category: body.category,
            subject: valueText(body.subject, 160),
            preheader: valueText(body.preheader || "", 200, true),
            blocks: body.blocks,
          },
          actor.email
        );
        return reply({ ok: true, ...res });
      } catch (err) {
        return reply({ error: err instanceof Error ? err.message : "Could not save draft." }, 400);
      }
    }

    if (action === "duplicate") {
      const actor = await requireAdmin(true);
      try {
        const res = duplicateEmailTemplate(valueText(body.templateId, 64), actor.email);
        return reply({ ok: true, ...res }, 201);
      } catch (err) {
        return reply({ error: err instanceof Error ? err.message : "Could not duplicate template." }, 400);
      }
    }

    if (action === "archive") {
      const actor = await requireAdmin(true);
      try {
        const res = setEmailTemplateArchived(
          valueText(body.templateId, 64),
          body.archived === true,
          actor.email
        );
        return reply({ ok: true, ...res });
      } catch (err) {
        return reply({ error: err instanceof Error ? err.message : "Could not update archive status." }, 400);
      }
    }

    // Publisher-only governance actions: publish, rollback, assign_event, unassign_event
    if (action === "publish") {
      const actor = await requireAdmin(true);
      ensure(
        actor.role === "publisher",
        "Publisher permission is required to publish an email template revision.",
        403
      );
      try {
        const res = publishEmailTemplate(
          valueText(body.templateId, 64),
          valueText(body.note || "", 200, true),
          actor.email
        );
        return reply({ ok: true, ...res });
      } catch (err) {
        return reply({ error: err instanceof Error ? err.message : "Template failed publish validation." }, 400);
      }
    }

    if (action === "rollback") {
      const actor = await requireAdmin(true);
      ensure(
        actor.role === "publisher",
        "Publisher permission is required to roll back a published email template revision.",
        403
      );
      try {
        const res = rollbackEmailTemplateVersion(
          valueText(body.templateId, 64),
          valueText(body.versionId, 64),
          body.restoreDraft === true,
          actor.email
        );
        return reply({ ok: true, ...res });
      } catch (err) {
        return reply({ error: err instanceof Error ? err.message : "Could not roll back revision." }, 400);
      }
    }

    if (action === "assign_event") {
      const actor = await requireAdmin(true);
      ensure(
        actor.role === "publisher",
        "Publisher permission is required to assign an email template to a send event.",
        403
      );
      try {
        const binding = assignEventTemplateBinding(
          valueText(body.eventKey, 40),
          valueText(body.templateId, 64),
          valueText(body.versionId || "", 64, true) || undefined,
          actor.email
        );
        return reply({ ok: true, binding });
      } catch (err) {
        return reply({ error: err instanceof Error ? err.message : "Could not assign send event." }, 400);
      }
    }

    if (action === "unassign_event") {
      const actor = await requireAdmin(true);
      ensure(
        actor.role === "publisher",
        "Publisher permission is required to revert a send event to the built-in default template.",
        403
      );
      try {
        const res = unassignEventTemplateBinding(valueText(body.eventKey, 40), actor.email);
        return reply({ ok: true, ...res });
      } catch (err) {
        return reply({ error: err instanceof Error ? err.message : "Could not reset event binding." }, 400);
      }
    }

    return reply({ error: "Unknown email template operation." }, 400);
  });
}
