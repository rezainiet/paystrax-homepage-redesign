import {endpoint} from "@/lib/admin/http";
export const runtime="nodejs";
export const dynamic="force-dynamic";
import {requireAdmin} from "@/lib/admin/auth";
import {adminState,updateBrand} from "@/lib/admin/store";
import {jsonBody,reply,requireOrigin} from "@/lib/admin/http";
export const GET=()=>endpoint(async()=>{await requireAdmin();return reply(adminState());});
export const POST=(req:Request)=>endpoint(async()=>{
  requireOrigin(req);
  const actor=await requireAdmin(true);
  return reply(updateBrand(actor,await jsonBody(req)));
});
