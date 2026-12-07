import { currentMerchant } from "@/lib/merchant/server";
import { finishTour, tourState } from "@/lib/merchant/tour";
import { endpoint, ensure, jsonBody, reply, requireOrigin } from "@/lib/admin/http";

export function POST(request: Request) {
  return endpoint(async () => {
    requireOrigin(request);
    const user = await currentMerchant();
    ensure(user && tourState(user.id).verified, "Sign in to your verified account.", 401);
    const body = await jsonBody(request, 512);
    ensure(body.merchant === user.id, "The signed-in account changed. Reload the portal.", 409);
    ensure(body.outcome === "completed" || body.outcome === "skipped", "Unknown tour outcome.");
    finishTour(user.id, body.outcome);
    return reply({ok:true});
  });
}
