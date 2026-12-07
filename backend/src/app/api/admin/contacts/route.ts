import { randomUUID } from "node:crypto";
import { requireAdmin } from "@/lib/admin/auth";
import {
  MARKETING_CONSENT_COPY,
  MARKETING_CONSENT_COPY_VERSION,
  backfillFirstPartyContacts,
  listContacts,
  recordFirstPartyContact,
  updateContactPermission,
} from "@/lib/admin/contacts-store.mjs";
import { endpoint, ensure, jsonBody, reply, requireOrigin, valueText, webUrl } from "@/lib/admin/http";
import { getMarketingTransportStatus } from "@/lib/mail/marketing-transport";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  return endpoint(async () => {
    await requireAdmin(false);
    const url = new URL(req.url);
    const search = url.searchParams.get("search") || "";
    const source = url.searchParams.get("source") || "all";
    const purpose = url.searchParams.get("purpose") || "all";
    const permission = url.searchParams.get("permission") || "all";

    const data = listContacts({ search, source, purpose, permission });
    return reply({
      ...data,
      consentCopyVersion: MARKETING_CONSENT_COPY_VERSION,
      consentCopy: MARKETING_CONSENT_COPY,
      marketingTransport: getMarketingTransportStatus(),
    });
  });
}

export async function POST(req: Request) {
  return endpoint(async () => {
    requireOrigin(req);
    const actor = await requireAdmin(true);
    const body = await jsonBody(req, 16384);
    const action = valueText(body.action, 40);

    if (action === "create") {
      const email = valueText(body.email, 254).toLowerCase();
      ensure(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), "Enter a valid email address.");
      const name = valueText(body.name || "", 120, true);
      const company = valueText(body.company || "", 160, true);
      const website = webUrl(body.website || "", true);
      const industry = valueText(body.industry || "", 120, true);
      const regions = Array.isArray(body.regions)
        ? body.regions.slice(0, 8).map((r) => valueText(r, 60))
        : [];
      const marketingOptIn = body.marketingOptIn === true;
      const consentCopyVersion = marketingOptIn
        ? valueText(body.consentCopyVersion || "", 80)
        : "";
      if (marketingOptIn) {
        ensure(consentCopyVersion.length > 0, "Consent copy version is required for explicit opt-in.");
      }

      const result = recordFirstPartyContact({
        email,
        name,
        company,
        website,
        industry,
        regions,
        source: "manual",
        purpose: "manual_outreach",
        sourceRecordId: "manual-" + randomUUID(),
        marketingOptIn: marketingOptIn ? true : null,
        consentCopyVersion,
        actor: actor.email,
      });
      return reply({ ok: true, ...result }, 201);
    }

    if (action === "update_permission") {
      const contactId = valueText(body.contactId, 64);
      const permAction = valueText(body.permissionAction, 40) as
        | "opted_in"
        | "opted_out"
        | "bounced"
        | "complained"
        | "admin_suppressed";
      ensure(
        ["opted_in", "opted_out", "bounced", "complained", "admin_suppressed"].includes(permAction),
        "Select a valid permission or suppression action."
      );
      const consentCopyVersion =
        permAction === "opted_in"
          ? valueText(body.consentCopyVersion || "", 80)
          : "";
      const consentSource = valueText(body.consentSource || "manual", 60, true) || "manual";
      try {
        const res = updateContactPermission({
          contactId,
          action: permAction,
          consentCopyVersion,
          consentSource,
          actor: actor.email,
        });
        return reply(res);
      } catch (err) {
        return reply({ error: err instanceof Error ? err.message : "Could not update contact." }, 400);
      }
    }

    if (action === "backfill") {
      const summary = backfillFirstPartyContacts(actor.email);
      return reply({ ok: true, summary });
    }

    return reply({ error: "Unknown contacts operation." }, 400);
  });
}
