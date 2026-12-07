import { endpoint } from "@/lib/admin/http";
import { getLimits,saveLimits } from "@/lib/admin/limits";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const GET=()=>endpoint(getLimits);
export const POST=(request:Request)=>endpoint(()=>saveLimits(request));
