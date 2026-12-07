import { consume } from "@/lib/admin/database.mjs";
import { processUnsubscribeToken } from "@/lib/admin/contacts-store.mjs";
import { clientBucket, endpoint, ensure, jsonBody, reply, requireOrigin, valueText } from "@/lib/admin/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  return endpoint(async () => {
    requireOrigin(req);
    ensure(
      consume("unsubscribe-ip:" + clientBucket(req), 30, 600_000),
      "Too many unsubscribe requests. Please try again later.",
      429
    );
    const body = await jsonBody(req, 4096);
    const token = valueText(body.token, 256);
    const result = processUnsubscribeToken(token);
    if (!result.ok) {
      return reply({ error: "This unsubscribe link is invalid or unrecognized." }, 400);
    }
    return reply({
      ok: true,
      message:
        "You have been unsubscribed from PayStrax marketing updates. Transactional account security and verification emails are not affected.",
    });
  });
}
