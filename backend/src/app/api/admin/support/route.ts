import { requireAdmin } from "@/lib/admin/auth";
import { endpoint, ensure, jsonBody, reply, requireOrigin, valueText } from "@/lib/admin/http";
import { getSupportQueue, replyToTicket } from "@/lib/merchant/support";
export const dynamic="force-dynamic";

function inbox() {
  return {tickets:getSupportQueue().map(t => ({id:t.id,subject:t.subject,at:t.created,tenant:t.company,
    status:t.messages.at(-1)?.author==="Merchant"?"Awaiting reply":"Answered",
    messages:t.messages.map(m=>({at:m.created,text:m.body,actor:m.author}))}))};
}
export function GET() {return endpoint(async()=>{await requireAdmin();return reply(inbox());});}
export function POST(req:Request) {
  return endpoint(async()=>{
    requireOrigin(req);
    const actor=await requireAdmin(true);
    const data=await jsonBody(req,16384);
    const id=valueText(data.id,64),text=valueText(data.text,3000);
    ensure(getSupportQueue().some(t=>t.id===id),"Ticket unavailable.",404);
    replyToTicket(id,actor.email,text);
    return reply(inbox());
  });
}
