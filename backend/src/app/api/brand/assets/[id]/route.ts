import {endpoint} from "@/lib/admin/http";
export const runtime="nodejs";
export const dynamic="force-dynamic";
import {readAsset} from "@/lib/admin/assets";
export const GET=(_req:Request,ctx:{params:Promise<{id:string}>})=>endpoint(async()=>readAsset((await ctx.params).id));
