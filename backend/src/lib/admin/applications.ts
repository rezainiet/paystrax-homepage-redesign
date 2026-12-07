import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { after } from "next/server";
import { atomic, audit, consume, database } from "./database.mjs";
import {
  MARKETING_CONSENT_COPY_VERSION,
  recordFirstPartyContactTx,
} from "./contacts-store.mjs";
import { requireAdmin } from "./auth";
import { clientBucket,ensure,isLocalPreview,jsonBody,reply,requireOrigin,valueText,webUrl } from "./http";
import { advisorStats, getPublishedBrand } from "./store";
import { renderApplicationReceivedEmail } from "@/lib/mail/templates";
import { resolveSignupVerificationEmail } from "@/lib/mail/event-dispatch";
import { sendTransactionalEmail } from "@/lib/mail/transport";
import { merchantCookie } from "@/lib/merchant/server";
import {
  createMerchantAccountTx,
  merchantDatabase,
  preparePasswordHash,
  verifyAndIssueSessionForRetry,
} from "@/lib/merchant/store.mjs";

export async function receive(req:Request) {
  requireOrigin(req);
  ensure(consume("intake:"+clientBucket(req),15,600000),"Submission limit reached. Try again later.",429);
  const body=await jsonBody(req,8192),company=valueText(body.company,160),email=valueText(body.email,254).toLowerCase();
  ensure(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),"Enter a valid business email.");
  const website=webUrl(body.website,true),industry=valueText(body.industry,120);
  ensure(Array.isArray(body.regions) && body.regions.length>0 && body.regions.length<=8,"Select service regions.");
  const regions=body.regions.map(s=>valueText(s,60));
  const notes=valueText(body.notes||"",1500,true);
  const whatsappInput = valueText(body.whatsapp ?? "", 40, true);
  const whatsapp = whatsappInput.replace(/[\s().-]/g, "");
  ensure(!whatsappInput || /^\+[1-9]\d{6,14}$/.test(whatsapp), "Enter a WhatsApp number with its international country code, starting with +.");
  const telegramInput = valueText(body.telegram ?? "", 40, true);
  const telegram = telegramInput.startsWith("+")
    ? telegramInput.replace(/[\s().-]/g, "")
    : telegramInput && "@" + telegramInput.replace(/^@/, "");
  ensure(!telegram || /^(?:\+[1-9]\d{6,14}|@[a-z][a-z0-9_]{2,31})$/i.test(telegram), "Enter a Telegram username or an international Telegram number starting with +.");
  ensure(telegram || whatsapp, "Enter a Telegram contact or WhatsApp number so we can reach you.");
  const id=valueText(body.requestId,36);
  ensure(/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id),"Provide a valid submission reference.");
  const marketingOptIn = body.marketingOptIn === true;
  const consentCopyVersion = marketingOptIn
    ? valueText(body.consentCopyVersion || MARKETING_CONSENT_COPY_VERSION, 80)
    : "";
  const hasPassword = body.password !== undefined;
  let password = "";
  let preparedCreds: { salt: string; hash: string } | null = null;
  if (hasPassword) {
    ensure(
      typeof body.password === "string" && body.password.length >= 14 && body.password.length <= 256,
      "Password must be between 14 and 256 characters."
    );
    password = body.password;
    preparedCreds = await preparePasswordHash(password);
  }
  const payload=JSON.stringify({
    company, email, website, industry, regions, notes,
    ...(whatsapp ? { whatsapp } : {}),
    ...(telegram ? { telegram } : {}),
  });
  merchantDatabase();
  const outcome=atomic(db=>{
    const existing=db.prepare("SELECT reference,payload FROM applications WHERE requestId=?").get(id);
    if(existing){
      ensure(existing.payload===payload,"This submission reference has already been used.",409);
      return { reference: String(existing.reference), idempotentRetry: true, account: null as ReturnType<typeof createMerchantAccountTx> | null };
    }
    let applicationStatus = "Received";
    if (preparedCreds) {
      const existingAccount = db.prepare("SELECT 1 FROM merchant_users WHERE email = ?").get(email);
      ensure(!existingAccount, "An account with this email already exists. Sign in or reset your password.", 409);
      const previous = db.prepare(`
        SELECT status, lower(trim(json_extract(payload, '$.company'))) AS legalName
        FROM applications WHERE lower(trim(json_extract(payload, '$.email'))) = ?
        ORDER BY at DESC LIMIT 1
      `).get(email);
      if (previous?.status === "Approved" && previous.legalName === company.toLowerCase()) {
        applicationStatus = "Approved";
      }
    }
    const ref="CP-"+randomUUID();
    const now=new Date().toISOString();
    db.prepare("INSERT INTO applications VALUES (?,?,?,?,?)").run(ref,id,payload,applicationStatus,now);
    db.prepare("INSERT INTO application_receipt_mail VALUES (?, 'queued')").run(ref);
    recordFirstPartyContactTx(db, {
      email,
      company,
      website,
      industry,
      regions,
      source: "application",
      purpose: "underwriting_inquiry",
      sourceRecordId: ref,
      occurredAt: now,
      marketingOptIn,
      consentCopyVersion,
      actor: "intake",
    });
    let account: ReturnType<typeof createMerchantAccountTx> | null = null;
    if (preparedCreds) {
      account = createMerchantAccountTx(db, {
        email,
        company,
        salt: preparedCreds.salt,
        hash: preparedCreds.hash,
      });
      ensure(account.status === "issued", "An account with this email already exists. Sign in or reset your password.", 409);
      recordFirstPartyContactTx(db, {
        email: account.email,
        company: account.company,
        source: "signup",
        purpose: "portal_account",
        sourceRecordId: account.userId,
        occurredAt: now,
        marketingOptIn,
        consentCopyVersion,
        actor: "merchant-signup",
      });
    }
    audit("intake","Received application "+ref);
    return { reference: ref, idempotentRetry: false, account, applicationStatus };
  });
  const origin = process.env.CIRCUSPAY_ORIGIN || new URL(req.url).origin;
  const setMerchantSessionCookie = async (sessionToken: string) => {
    const jar = await cookies();
    jar.set(merchantCookie, sessionToken, {
      httpOnly: true,
      sameSite: "strict",
      secure: origin.startsWith("https:") || (process.env.NODE_ENV === "production" && !isLocalPreview(origin)),
      path: "/",
      maxAge: 28800,
    });
  };
  if (outcome.idempotentRetry && hasPassword) {
    const retryAuth = await verifyAndIssueSessionForRetry(email, password);
    ensure(retryAuth.ok && retryAuth.token, "An account with this email already exists. Sign in or reset your password.", 409);
    await setMerchantSessionCookie(retryAuth.token);
    return reply({ reference: outcome.reference, authenticated: true, redirectTo: "/verify-email" }, 200);
  }
  const reference = outcome.reference;
  const account = outcome.account;
  if (account?.status === "issued") {
    await setMerchantSessionCookie(account.sessionToken);
  }
  after(async () => {
    const db = database();
    const claim = db.prepare("UPDATE application_receipt_mail SET status = 'sending' WHERE reference = ? AND status = 'queued'").run(reference);
    if (claim.changes) {
      let status = "sent";
      try {
        const rendered = renderApplicationReceivedEmail({
          brand: getPublishedBrand(), company, industry, regions, reference, origin,
          hasTelegram: Boolean(telegram), accountCreated: account?.status === "issued",
          applicationStatus: outcome.applicationStatus || "Received",
        });
        await sendTransactionalEmail({ to: email, rendered });
      } catch {
        status = "failed";
        console.error("Merchant application receipt email failed for " + reference);
      }
      db.prepare("UPDATE application_receipt_mail SET status = ? WHERE reference = ?").run(status, reference);
    }
    if (account?.status === "issued") {
      try {
        const verifyUrl = `${origin}/verify-email?email=${encodeURIComponent(account.email)}`;
        const rendered = resolveSignupVerificationEmail({
          brand: getPublishedBrand(),
          email: account.email,
          company: account.company,
          code: account.code,
          expiresMinutes: account.expiresMinutes,
          verifyUrl,
          origin,
        });
        await sendTransactionalEmail({ to: account.email, rendered });
      } catch {
        console.error("Merchant signup verification email delivery failed for " + reference);
      }
    }
  });
  if (account?.status === "issued") {
    return reply({ reference, authenticated: true, redirectTo: "/verify-email" }, 201);
  }
  return reply({reference},201);
}
export async function applications() {
  await requireAdmin();
  const rows = database().prepare(`
    SELECT a.reference, a.payload, a.status, a.at, m.status AS receiptStatus
    FROM applications a LEFT JOIN application_receipt_mail m ON a.reference = m.reference
    ORDER BY a.at DESC LIMIT 500
  `).all();
  return reply({applications:rows.map(({payload,...row})=>({...JSON.parse(String(payload)),...row})),usage:advisorStats()});
}
export async function review(req:Request) {
  requireOrigin(req);
  const actor=await requireAdmin(true);
  const {reference,status,previousStatus}=await jsonBody(req);
  ensure(typeof reference==="string" && typeof status==="string" && ["Received","In review","Approved","Closed"].includes(status) && typeof previousStatus==="string","Select a review state.");
  if (status === "Approved" || previousStatus === "Approved") {
    ensure(actor.role === "publisher", "Only a publisher can grant or withdraw signup approval.", 403);
  }
  atomic(db=>{
    ensure(db.prepare("UPDATE applications SET status=? WHERE reference=? AND status=?").run(status,reference,previousStatus).changes,"Application changed or could not be found.",409);
    audit(actor.email,"Application "+reference+" marked "+status);
  });
  return reply({ok:true});
}

export function applicationReceipt(reference: string) {
  if (!/^CP-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(reference)) return null;
  return database().prepare("SELECT reference FROM applications WHERE reference = ?").get(reference)
    ? reference
    : null;
}
