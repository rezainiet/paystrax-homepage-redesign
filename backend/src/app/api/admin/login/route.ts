import {endpoint} from "@/lib/admin/http";
export const runtime="nodejs";
export const dynamic="force-dynamic";
import {login} from "@/lib/admin/auth";
export const POST=(req:Request)=>endpoint(()=>login(req));
