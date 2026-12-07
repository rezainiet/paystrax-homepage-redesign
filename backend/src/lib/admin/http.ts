import { createHash } from "node:crypto";
export class HttpError extends Error {
  constructor(public status:number,message:string){ super(message); }
}
export function ensure(value:unknown, message:string, status=400): asserts value {
  if (!value) throw new HttpError(status,message);
}
export const fail = (message:string):never => {throw new HttpError(400,message)};
export function valueText(value:unknown,max:number,optional=false):string {
  ensure(typeof value==="string" && value.trim().length<=max && (optional || value.trim().length>0) && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value),"Invalid or missing text field.");
  return value.trim();
}
export function webUrl(value:unknown,optional=false) {
  const raw=valueText(value,1000,optional);
  if (!raw && optional) return "";
  let url;
  try {url=new URL(raw)} catch {return fail("Enter a valid HTTPS address.")}
  ensure(url.protocol==="https:" && !url.username && !url.password,"Enter a valid HTTPS address.");
  return url.href;
}
export function requireOrigin(request:Request) {
  const origin=request.headers.get("origin");
  const configured=process.env.CIRCUSPAY_ORIGIN;
  const expected=configured ? new URL(configured).origin : new URL(request.url).origin;
  if (process.env.NODE_ENV==="production") ensure(configured && (expected.startsWith("https://") || isLocalPreview(expected)),"Configure an HTTPS origin before enabling mutations.",503);
  ensure(origin===expected,"Request origin could not be verified.",403);
}
export function isLocalPreview(origin:string) {
  return process.env.CIRCUSPAY_LOCAL_PREVIEW==="true" && ["localhost","127.0.0.1","[::1]"].includes(new URL(origin).hostname);
}
export function clientBucket(req:Request) {
  const ip=process.env.CIRCUSPAY_TRUST_PROXY==="true" ? req.headers.get("x-real-ip") || "shared" : "shared";
  return createHash("sha256").update(ip).digest("hex");
}
export async function bytes(request:Request,limit:number) {
  ensure(Number(request.headers.get("content-length") || 0)<=limit,"Request is too large.",413);
  const reader=request.body?.getReader();
  ensure(reader,"Request body is required.");
  const chunks:Uint8Array[]=[];
  let size=0;
  try {
    for (;;) {
      const {done,value}=await reader.read();
      if(done) break;
      size+=value.byteLength;
      if(size>limit){await reader.cancel();throw new HttpError(413,"Request is too large.");}
      chunks.push(value);
    }
  } finally {reader.releaseLock()}
  return Buffer.concat(chunks);
}
export async function jsonBody(request:Request,limit=64*1024) {
  ensure(request.headers.get("content-type")?.split(";")[0].trim()==="application/json","Expected JSON.",415);
  const data=await bytes(request,limit);
  let parsed;
  try {parsed=JSON.parse(data.toString("utf8"))}catch{return fail("Invalid JSON.")}
  ensure(parsed && typeof parsed==="object" && !Array.isArray(parsed),"Expected a JSON object.");
  return parsed as Record<string,unknown>;
}
export function reply(body:unknown,status=200) {
  return Response.json(body,{status,headers:{"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
}
export async function endpoint(work:()=>Promise<Response>|Response) {
  try {return await work()} catch(error) {
    if(error instanceof HttpError) return reply({error:error.message},error.status);
    console.error("Operations request failed",error instanceof Error ? error.name : "unknown");
    return reply({error:"The operations service is unavailable."},503);
  }
}
