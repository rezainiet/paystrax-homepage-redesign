import { DEFAULT_BRAND, type BrandConfig } from "@/lib/brand";
import { ensure, valueText, webUrl } from "./http";

function record(data:unknown,keys:string[]) {
  ensure(data && typeof data==="object" && !Array.isArray(data),"Expected an object.");
  const rec=data as Record<string,unknown>;
  ensure(keys.length===Object.keys(rec).length && keys.every(k=>Object.hasOwn(rec,k)),"Unexpected or missing configuration fields.");
  return rec;
}
function list<T>(value:unknown,max:number,map:(entry:unknown)=>T):T[] {
  ensure(Array.isArray(value) && value.length<=max,"List exceeds its permitted size.");
  return value.map(map);
}
function option(value:unknown,options:string[]) {
  ensure(typeof value==="string" && options.includes(value),"Select an approved preset.");
  return value;
}
function brightness(hex:string) {
  const channels=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(n=>n<=0.04045?n/12.92:((n+0.055)/1.055)**2.4);
  return channels[0]*0.2126+channels[1]*0.7152+channels[2]*0.0722;
}
function contrast(a:string,b:string) {
  const values=[brightness(a),brightness(b)].sort((x,y)=>y-x);
  return (values[0]+0.05)/(values[1]+0.05);
}
export function validateBrand(input:unknown):BrandConfig {
  const data=record(input,Object.keys(DEFAULT_BRAND));
  const result=structuredClone(DEFAULT_BRAND);
  for(const field of ["name","legalName","tagline","heroTitle","heroDescription","primaryCta","secondaryCta","footer","seoTitle","seoDescription","emailFooter"] as const) {
    const max={name:60,legalName:180,tagline:100,heroTitle:140,heroDescription:500,primaryCta:50,secondaryCta:50,footer:600,seoTitle:130,seoDescription:320,emailFooter:600}[field];
    result[field]=valueText(data[field],max,field==="legalName" || field==="emailFooter");
  }
  const phone = valueText(data.supportPhone, 32, true);
  ensure(!phone || /^\+[1-9][\d ()-]+$/.test(phone), "Enter an international phone number beginning with + and a country code.");
  result.supportPhone = phone.replace(/[ ()-]/g, "");
  ensure(!result.supportPhone || /^\+[1-9]\d{7,14}$/.test(result.supportPhone), "Enter 8 to 15 digits including the country code.");
  result.contactUrl=webUrl(data.contactUrl, true);
  const contactEmail = valueText(data.contactEmail, 254, true).toLowerCase();
  ensure(!contactEmail || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail), "Enter a valid public contact email address.");
  result.contactEmail = contactEmail;
  const supportEmail = valueText(data.supportEmail, 254, true).toLowerCase();
  ensure(!supportEmail || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(supportEmail), "Enter a valid merchant support email address.");
  result.supportEmail = supportEmail;
  for(const field of ["primary","secondary","accent","background","surface","text","border"] as const){
    ensure(typeof data[field]==="string" && /^#[0-9a-f]{6}$/i.test(data[field]),"Enter a six-digit hex color.");
    result[field]=data[field].toUpperCase();
  }
  for(const background of [result.background,result.surface]){
    ensure(contrast(result.text,background)>=4.5 && contrast(result.primary,background)>=4.5 && contrast(result.accent,background)>=3,"Increase contrast between theme colors and the background.");
  }
  result.font=option(data.font,["Editorial","System"]);
  result.radius=option(data.radius,["Square","Soft","Round"]);
  result.buttons=option(data.buttons,["Solid","Outline"]);
  const assets=record(data.assets,Object.keys(result.assets));
  for(const k of Object.keys(result.assets) as (keyof BrandConfig["assets"])[]) {
    const value=assets[k];
    ensure(typeof value==="string" && (value==="" || /^\/api\/brand\/assets\/[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/.test(value)),"Choose an asset from the library.");
    result.assets[k]=value;
  }
  result.paymentMethods=list(data.paymentMethods,24,v=>valueText(v,60));
  result.faqs=list(data.faqs,24,v=>{const r=record(v,["q","a"]);return {q:valueText(r.q,180),a:valueText(r.a,1400)}});
  result.socialLinks=list(data.socialLinks,8,v=>{const r=record(v,["label","url"]);return {label:valueText(r.label,60),url:webUrl(r.url)}});
  result.sections=list(data.sections,7,v=>{
    const r=record(v,["id","title","description","visible"]);
    ensure(typeof r.visible==="boolean","Section visibility must be true or false.");
    return {id:option(r.id,DEFAULT_BRAND.sections.map(s=>s.id)),title:valueText(r.title,160),description:valueText(r.description,500,true),visible:r.visible};
  });
  ensure(new Set(result.sections.map(s=>s.id)).size===DEFAULT_BRAND.sections.length,"Include each homepage section once.");
  ensure(typeof data.advisorEnabled==="boolean","Select advisor availability.");
  result.advisorEnabled=data.advisorEnabled;
  result.suggestions=list(data.suggestions,10,v=>valueText(v,160));
  return result;
}
