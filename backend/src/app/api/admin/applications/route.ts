import {endpoint} from "@/lib/admin/http";
export const runtime="nodejs";
export const dynamic="force-dynamic";
import {applications,review} from "@/lib/admin/applications";
export const GET=()=>endpoint(applications);
export const POST=(req:Request)=>endpoint(()=>review(req));
