import {endpoint} from "@/lib/admin/http";
export const runtime="nodejs";
export const dynamic="force-dynamic";
import {createHash} from "node:crypto";
import {getPublishedBrand} from "@/lib/admin/store";
export const GET=(req:Request)=>endpoint(()=>{
  const config=getPublishedBrand(), body=JSON.stringify(config);
  const etag='"'+createHash("sha256").update(body).digest("hex")+'"';
  const headers={"ETag":etag,"Cache-Control":"public, no-cache, must-revalidate","Content-Type":"application/json","X-Content-Type-Options":"nosniff"};
  if(req.headers.get("if-none-match")===etag)return new Response(null,{status:304,headers});
  return new Response(body,{headers});
});
