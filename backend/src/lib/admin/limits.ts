import { atomic, audit, database } from "./database.mjs";
import { requireAdmin } from "./auth";
import { ensure, jsonBody, reply, requireOrigin } from "./http";

function ceiling(name:string,fallback:number) {
  const value=process.env[name];
  const parsed=Number(value);
  return value && Number.isSafeInteger(parsed) && parsed>=0 ? parsed:fallback;
}
export function advisorLimits() {
  const maxPerMinute=ceiling("AI_RATE_LIMIT_MAX_REQUESTS",20);
  const maxDailyProvider=ceiling("AI_DAILY_PROVIDER_REQUESTS",100);
  const row=database().prepare("SELECT perMinute,dailyProvider,revision FROM advisor_limits WHERE id=1").get();
  return {
    perMinute:Math.min(Number(row?.perMinute ?? maxPerMinute),maxPerMinute),
    dailyProvider:Math.min(Number(row?.dailyProvider ?? maxDailyProvider),maxDailyProvider),
    maxPerMinute,maxDailyProvider,revision:Number(row?.revision || 0)
  };
}
export async function getLimits() {
  await requireAdmin();
  return reply(advisorLimits());
}
export async function saveLimits(req:Request) {
  requireOrigin(req);
  const actor=await requireAdmin(true);
  ensure(actor.role==="publisher","Publisher permission is required to change advisor limits.",403);
  const body=await jsonBody(req,1024);
  return atomic(db=>{
    const current=advisorLimits();
    ensure(body.revision===current.revision,"The limits changed. Reload before saving.",409);
    ensure(body.confirmed===true,"Confirm changes to the operational limits.");
    const minute=body.perMinute, daily=body.dailyProvider;
    ensure(typeof minute==="number" && Number.isSafeInteger(minute) && minute>=0 && minute<=current.maxPerMinute,"Per-minute limit exceeds the deployment ceiling.");
    ensure(typeof daily==="number" && Number.isSafeInteger(daily) && daily>=0 && daily<=current.maxDailyProvider,"Daily provider limit exceeds the deployment ceiling.");
    db.prepare("INSERT INTO advisor_limits VALUES (1,?,?,1) ON CONFLICT(id) DO UPDATE SET perMinute=excluded.perMinute,dailyProvider=excluded.dailyProvider,revision=revision+1").run(minute,daily);
    audit(actor.email,"Set advisor limits to "+minute+" requests per minute and "+daily+" daily provider calls");
    return reply(advisorLimits());
  });
}
