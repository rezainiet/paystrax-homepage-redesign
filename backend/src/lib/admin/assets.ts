import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { atomic, audit, consume, database } from "./database.mjs";
import { requireAdmin,getAdmin } from "./auth";
import { bytes,ensure,HttpError,jsonBody,reply,requireOrigin,valueText } from "./http";
import { getPublishedBrand } from "./store";

const limit=3*1024*1024;
function validateGeometrySvg(input:Buffer) {
  const source=input.toString("utf8").trim();
  ensure(source.length<=160000 && /^<svg[\s>]/.test(source) && source.endsWith("</svg>"),"Use a basic geometric SVG.");
  const tags=source.match(/<[^<>]+>/g) || [];
  ensure(tags.length<=1500 && source.replace(/<[^<>]+>/g,"").trim()==="","Only vector geometry is supported.");
  const allowedTags=new Set(["svg","g","path","rect","circle","ellipse","line","polyline","polygon"]);
  for(const tag of tags){
    const name=tag.match(/^<\/?([a-z]+)/)?.[1];
    ensure(name && allowedTags.has(name),"SVG contains an unsupported element.");
    const attrs=tag.slice(tag.startsWith("</")?name.length+2:name.length+1).replace(/\/?\s*>$/,"");
    const remainder=attrs.replace(/\s+([\w-]+)\s*=\s*(["'])(.*?)\2/g,(_,key:string,quote:string,v:string)=>{
      if(key==="xmlns") ensure(v==="http://www.w3.org/2000/svg","Invalid SVG namespace.");
      else if(["fill","stroke","stroke-linecap","stroke-linejoin","fill-rule","clip-rule"].includes(key))ensure(/^(?:#[a-f\d]{3,8}|none|black|white|currentColor|round|square|butt|miter|bevel|evenodd|nonzero)$/i.test(v),"Unsupported SVG paint.");
      else {
        ensure(["width","height","viewBox","x","y","x1","x2","y1","y2","rx","ry","cx","cy","r","d","points","stroke-width","opacity","fill-opacity","stroke-opacity","transform"].includes(key),"Unsupported SVG attribute.");
        ensure(/^[a-zA-Z\d .,+()%\-]*$/.test(v) && !/url/i.test(v),"Invalid geometric value.");
      }
      return "";
    });
    ensure(!remainder.trim(),"Malformed SVG attributes.");
  }
}
export async function upload(req:Request) {
  requireOrigin(req);
  const actor=await requireAdmin(true);
  ensure(consume("upload:"+actor.email,12,60000),"Upload limit reached.",429);
  const type=req.headers.get("content-type")||"";
  ensure(type.startsWith("multipart/form-data;"),"Use a multipart upload.",415);
  const raw=await bytes(req,limit+16384);
  let form:FormData;
  try{form=await new Response(new Uint8Array(raw),{headers:{"Content-Type":type}}).formData()}catch{throw new HttpError(400,"Invalid upload form.")}
  const file=form.get("file"),alt=valueText(form.get("alt"),180);
  ensure(file instanceof File && file.size>0 && file.size<=limit,"Select an image up to 3 MiB.");
  const input=Buffer.from(await file.arrayBuffer());
  const formats:Record<string,string>={"image/svg+xml":"svg","image/jpeg":"jpeg","image/png":"png","image/webp":"webp","image/gif":"gif"};
  ensure(Object.hasOwn(formats,file.type),"Use PNG, JPEG, WebP, GIF or a geometric SVG.");
  // Select a known decoder only after checking the actual file signature.
  const prefix = input.toString("ascii", 0, 12);
  switch (file.type) {
    case "image/svg+xml":
      validateGeometrySvg(input);
      break;
    case "image/jpeg":
      ensure(input.subarray(0, 3).equals(Buffer.from([255, 216, 255])), "Invalid JPEG signature.");
      break;
    case "image/png":
      ensure(input.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex")), "Invalid PNG signature.");
      break;
    case "image/gif":
      ensure(prefix.startsWith("GIF87a") || prefix.startsWith("GIF89a"), "Invalid GIF signature.");
      break;
    case "image/webp":
      ensure(prefix.startsWith("RIFF") && prefix.slice(8) === "WEBP", "Invalid WebP signature.");
      break;
  }
  let data:Buffer;
  try {
    const image=sharp(input,{animated:true,limitInputPixels:12_000_000,failOn:"warning"});
    const info=await image.metadata();
    ensure(info.format===formats[file.type] && info.width && info.height && info.width*info.height<=12_000_000 && (info.pages || 1)<=80,"Unsupported image dimensions or format.");

    data=await image.rotate().resize({width:2000,height:2000,fit:"inside",withoutEnlargement:true}).webp({quality:85,effort:3}).toBuffer();
  } catch {throw new HttpError(400,"The image could not be safely decoded.")}
  const id=randomUUID(), name=file.name.split(/[\\/]/).pop()!.replace(/[^a-z0-9_. -]/gi,"_").slice(0,100) || "Brand asset";
  atomic(db=>{
    const total=Number(db.prepare("SELECT COALESCE(SUM(length(data)),0) AS size FROM assets").get()!.size);
    ensure(total+data.length<=256*1024*1024,"Asset library storage limit reached.",409);
    db.prepare("INSERT INTO assets VALUES (?,?,?,?,?)").run(id,name,alt,"image/webp",data);
    audit(actor.email,"Uploaded asset "+id);
  });
  return reply({id,name,alt,url:"/api/brand/assets/"+id},201);
}
export async function updateAsset(req:Request) {
  requireOrigin(req);
  const actor=await requireAdmin(true),body=await jsonBody(req),id=valueText(body.id,40),alt=valueText(body.alt,180);
  atomic(db=>{
    ensure(db.prepare("UPDATE assets SET alt=? WHERE id=?").run(alt,id).changes,"Asset not found.",404);
    audit(actor.email,"Updated asset description "+id);
  });
  return reply({ok:true});
}
export async function readAsset(id:string) {
  ensure(/^[a-f0-9-]{36}$/.test(id),"Asset not found.",404);
  const visible=Object.values(getPublishedBrand().assets).includes("/api/brand/assets/"+id);
  if(!visible)ensure(await getAdmin(),"Asset not found.",404);
  const row=database().prepare("SELECT mime,data FROM assets WHERE id=?").get(id);
  ensure(row,"Asset not found.",404);
  return new Response(new Uint8Array(row.data as Uint8Array),{headers:{"Content-Type":"image/webp","Cache-Control":"private, no-store","Content-Security-Policy":"default-src 'none'; sandbox","X-Content-Type-Options":"nosniff"}});
}
