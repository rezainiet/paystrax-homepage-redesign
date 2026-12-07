import { advisorLimits } from "./limits";
import { existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { DEFAULT_BRAND,type BrandConfig,type AdminActor } from "@/lib/brand";
import { atomic,audit,consume,database,databasePath } from "./database.mjs";
import { ensure, HttpError } from "./http";
import { validateBrand } from "./validation";

function readStoredBrand(value: unknown): BrandConfig {
  const config = JSON.parse(String(value)) as BrandConfig;
  // Older saved revisions can still be previewed or restored after the product rename.
  if (/^(?:circus\s*pay|pay\s*strax)$/i.test(config.name || "")) config.name = DEFAULT_BRAND.name;
  config.supportPhone ??= DEFAULT_BRAND.supportPhone;
  config.contactEmail ??= DEFAULT_BRAND.contactEmail;
  config.supportEmail ??= DEFAULT_BRAND.supportEmail;
  if (config.contactUrl === "https://t.me/circuspay") config.contactUrl = "";
  for (const field of ["tagline", "heroTitle", "heroDescription", "primaryCta", "secondaryCta",
    "seoTitle", "seoDescription", "emailFooter", "footer"] as const) {
    config[field] = config[field]?.replace(/\bCircusPay\b/gi, "PayStrax");
  }
  return config;
}

function state() {
  const db=database(), defaults=JSON.stringify(DEFAULT_BRAND);
  db.prepare("INSERT OR IGNORE INTO brand VALUES(1,?,?,0,'[]',NULL)").run(defaults,defaults);
  return db.prepare("SELECT * FROM brand WHERE id=1").get()!;
}

export function getPublishedBrand():BrandConfig {
  try {
    if(!existsSync(databasePath()))return DEFAULT_BRAND;
    const row=database().prepare("SELECT published FROM brand WHERE id=1").get();
    return row ? validateBrand(readStoredBrand(row.published)) : DEFAULT_BRAND;
  } catch {
    return DEFAULT_BRAND;
  }
}
export function adminState() {
  const db=database(), row=state();
  const draft:BrandConfig=readStoredBrand(row.draft), published:BrandConfig=readStoredBrand(row.published);
  return {draft,published,revision:Number(row.revision),lastEditor:row.lastEditor,editors:JSON.parse(String(row.editors)),
    versions:db.prepare("SELECT id,at,actor FROM versions ORDER BY id DESC").all(),
    assets:db.prepare("SELECT id,name,alt FROM assets ORDER BY rowid DESC").all().map(asset=>{
      const url="/api/brand/assets/"+asset.id;
      return {...asset,url,usage:Object.entries(published.assets).filter(([,v])=>v===url).map(([k])=>k),draftUsage:Object.entries(draft.assets).filter(([,v])=>v===url).map(([k])=>k)};
    }),
    audit:db.prepare("SELECT at,actor,action FROM audit ORDER BY id DESC LIMIT 120").all()
  };
}
export function updateBrand(actor:AdminActor,body:Record<string,unknown>) {
  ensure(actor.role!=="viewer","Editor permission is required.",403);
  return atomic(db=>{
    const row=state(), draft=readStoredBrand(row.draft);
    ensure(body.revision===row.revision,"The draft changed. Reload before continuing.",409);
    const editors:string[]=JSON.parse(String(row.editors));
    if(body.action==="publish"){
      ensure(actor.role==="publisher","Publisher permission is required.",403);
      ensure(body.confirmed===true,"Confirm publication.");
      ensure(editors.length>0 && row.draft!==row.published,"There are no unpublished changes.",409);
      ensure(!editors.includes(actor.email),"A publisher who did not edit this draft must review it.",403);
      validateBrand(draft);
      db.prepare("INSERT INTO versions(config,actor,at) VALUES(?,?,?)").run(row.draft,actor.email,new Date().toISOString());
      db.prepare("UPDATE brand SET published=draft,revision=revision+1,editors='[]',lastEditor=NULL WHERE id=1").run();
      audit(actor.email,"Published brand revision "+String(Number(row.revision)+1));
    } else {
      let next:BrandConfig;
      switch(body.action){
        case "save": next=validateBrand(body.config);break;
        case "defaults":next=structuredClone(DEFAULT_BRAND);break;
        case "restore":{
          ensure(Number.isSafeInteger(body.version),"Select a valid version.");
          const version=db.prepare("SELECT config FROM versions WHERE id=?").get(Number(body.version));
          ensure(version,"Version not found.",404);next=validateBrand(readStoredBrand(version.config));break;
        }
        default: throw new HttpError(400,"Unknown brand action.");
      }
      if(next.legalName!==draft.legalName) ensure(actor.role==="publisher","Publisher permission is required to change legal identity.",403);
      for(const url of Object.values(next.assets).filter(Boolean))ensure(db.prepare("SELECT 1 FROM assets WHERE id=?").get(url.split("/").pop()!),"Selected asset is missing.");
      const normalized=JSON.stringify(next);
      if(normalized!==row.draft) {
        const active=normalized!==row.published;
        db.prepare("UPDATE brand SET draft=?,revision=revision+1,editors=?,lastEditor=? WHERE id=1").run(normalized,JSON.stringify(active?Array.from(new Set([...editors,actor.email])):[]),active?actor.email:null);
        audit(actor.email,"Updated brand draft ("+body.action+")");
      }
    }
    return adminState();
  });
}

export function advisorStats() {
  const row=database().prepare("SELECT total,provider FROM advisor WHERE day=?").get(new Date().toISOString().slice(0,10));
  return {today:Number(row?.total || 0),providerRequests:Number(row?.provider || 0),dailyProviderCap:advisorLimits().dailyProvider};
}
export type AdvisorSlotResult =
  | { allowed: true; useProvider: boolean; fallbackReason?: "daily_quota" }
  | { allowed: false; reason: "rate_limited" };

export function reserveAdvisorSlot(client: string, wantsLive: boolean): AdvisorSlotResult {
  return atomic(db => {
    const key = createHash("sha256").update(client).digest("hex");
    if (!consume("advisor:" + key, advisorLimits().perMinute, 60_000)) {
      return { allowed: false, reason: "rate_limited" };
    }
    const day = new Date().toISOString().slice(0, 10);
    const stats = advisorStats();
    const providerCapped = wantsLive && stats.providerRequests >= stats.dailyProviderCap;
    const useProvider = wantsLive && !providerCapped;
    db.prepare(
      "INSERT INTO advisor VALUES (?,1,?) ON CONFLICT(day) DO UPDATE SET total=total+1,provider=provider+excluded.provider"
    ).run(day, Number(useProvider));
    return providerCapped
      ? { allowed: true, useProvider: false, fallbackReason: "daily_quota" }
      : { allowed: true, useProvider };
  });
}

export function reserveAdvisorRequest(client: string, live: boolean): boolean {
  const slot = reserveAdvisorSlot(client, live);
  return slot.allowed && (!live || slot.useProvider);
}
