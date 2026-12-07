import {endpoint} from "@/lib/admin/http";
export const runtime="nodejs";
export const dynamic="force-dynamic";
import {upload,updateAsset} from "@/lib/admin/assets";
export const POST=(req:Request)=>endpoint(()=>upload(req));
export const PATCH=(req:Request)=>endpoint(()=>updateAsset(req));
