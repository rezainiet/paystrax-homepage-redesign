import { requireAdmin } from "@/lib/admin/auth";
import { endpoint, ensure, jsonBody, reply, requireOrigin, valueText } from "@/lib/admin/http";
import { listMerchantsForAdmin, setMerchantApiKeyPermission, setMerchantBusinessVerification } from "@/lib/merchant/store.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return endpoint(async () => {
    await requireAdmin();
    return reply({ merchants: listMerchantsForAdmin() });
  });
}

export async function POST(req: Request) {
  return endpoint(async () => {
    requireOrigin(req);
    const actor = await requireAdmin(true);
    const body = await jsonBody(req, 4096);
    const merchantId = valueText(body.merchantId, 128);
    if (typeof body.businessVerified === "boolean") {
      const updated = setMerchantBusinessVerification(merchantId, body.businessVerified, actor.email);
      ensure(updated, "Merchant account not found.", 404);
      return reply({ ok: true, merchant: updated });
    }
    ensure(typeof body.enabled === "boolean", "Specify enabled or businessVerified as true or false.");
    const updated = setMerchantApiKeyPermission(merchantId, body.enabled, actor.email);
    ensure(updated, "Merchant account not found.", 404);
    return reply({ ok: true, merchant: updated });
  });
}
