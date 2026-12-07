import {endpoint} from "@/lib/admin/http";
export const runtime="nodejs";
export const dynamic="force-dynamic";
import {receive} from "@/lib/admin/applications";
export const POST=(req:Request)=>endpoint(()=>receive(req));
