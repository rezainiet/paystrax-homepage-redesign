import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { AdminActor, AdminRole } from "@/lib/brand";
import { atomic, audit, consume, database } from "./database.mjs";
import { clientBucket, ensure, isLocalPreview, jsonBody, reply, requireOrigin } from "./http";

const COOKIE="circuspay_admin";
const SESSION_MS=4*60*60*1000;
const digest=(value:string)=>createHash("sha256").update(value).digest("hex");

export async function getAdmin():Promise<AdminActor|null> {
  const token=(await cookies()).get(COOKIE)?.value;
  if(!token || !/^[a-f0-9]{64}$/.test(token))return null;
  const row=database().prepare("SELECT a.email,a.role FROM sessions s JOIN admins a USING(email) WHERE token=? AND expires>?").get(digest(token),Date.now());
  return row ? {email:String(row.email),role:row.role as AdminRole}:null;
}
export async function requireAdmin(write=false) {
  const actor=await getAdmin();
  ensure(actor,"Sign in to the operations workspace.",401);
  if(write)ensure(actor.role!=="viewer","Editor permission is required.",403);
  return actor;
}
export async function login(req:Request) {
  requireOrigin(req);
  const body=await jsonBody(req,2048);
  ensure(typeof body.email==="string" && body.email.length<=254 && typeof body.password==="string" && body.password.length<=256,"Invalid credentials.",401);
  const email=body.email.trim().toLowerCase();
  ensure(consume("login:ip:"+clientBucket(req),60,60000) && consume("login:account:"+digest(email),10,600000),"Too many sign-in attempts. Try again later.",429);
  const db=database();
  const row=db.prepare("SELECT salt,hash FROM admins WHERE email=?").get(email);
  const actual=await new Promise<Buffer>((resolve,reject)=>scrypt(body.password as string,String(row?.salt || "1a".repeat(16)),64,{N:65536,r:8,p:1,maxmem:128*1024*1024},(err,key)=>err?reject(err):resolve(key)));
  const expected=Buffer.from(String(row?.hash || "00".repeat(64)),"hex");
  const equal=expected.length===actual.length && timingSafeEqual(actual,expected);
  if(!equal || !row){audit("sign-in","Rejected administrator credentials");ensure(false,"Invalid credentials.",401);}
  const token=randomBytes(32).toString("hex");
  atomic(connection=>{
    ensure(connection.prepare("SELECT 1 FROM admins WHERE email=? AND hash=?").get(email,row.hash),"Account credentials have changed.",401);
    connection.prepare("DELETE FROM sessions WHERE expires<=?").run(Date.now());
    connection.prepare("INSERT INTO sessions VALUES(?,?,?)").run(digest(token),email,Date.now()+SESSION_MS);
    connection.prepare("DELETE FROM throttle WHERE bucket=?").run("login:account:"+digest(email));
    audit(email,"Signed in");
  });
  const origin=process.env.CIRCUSPAY_ORIGIN || new URL(req.url).origin;
  (await cookies()).set(COOKIE,token,{httpOnly:true,sameSite:"strict",secure:origin.startsWith("https:") || (process.env.NODE_ENV==="production" && !isLocalPreview(origin)),path:"/",maxAge:SESSION_MS/1000});
  return reply({ok:true});
}
export async function logout(req:Request) {
  requireOrigin(req);
  const jar=await cookies(), token=jar.get(COOKIE)?.value;
  const actor=await getAdmin();
  if(token)atomic(db=>{
    db.prepare("DELETE FROM sessions WHERE token=?").run(digest(token));
    if(actor)audit(actor.email,"Signed out");
  });
  jar.delete(COOKIE);
  return reply({ok:true});
}
