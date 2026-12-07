import { cookies } from "next/headers";
import { after } from "next/server";
import { createHash } from "node:crypto";
import { consume } from "@/lib/admin/database.mjs";
import {
  clientBucket,
  endpoint,
  ensure,
  isLocalPreview,
  jsonBody,
  reply,
  requireOrigin,
  valueText,
  webUrl,
} from "@/lib/admin/http";
import {
  MARKETING_CONSENT_COPY_VERSION,
  recordFirstPartyContact,
} from "@/lib/admin/contacts-store.mjs";
import { getPublishedBrand } from "@/lib/admin/store";
import {
  resolvePasswordChangedEmail,
  resolvePasswordResetEmail,
  resolveSignupVerificationEmail,
} from "@/lib/mail/event-dispatch";
import { sendTransactionalEmail } from "@/lib/mail/transport";
import {
  authenticateWithStatus,
  changeMerchantPassword,
  createTicket,
  registerMerchant,
  requestPasswordReset,
  resendVerificationOtp,
  resetPasswordWithToken,
  signOut,
  verifyEmailOtp,
} from "@/lib/merchant/store.mjs";
import { generateSandboxCredential, listSandboxCredentials, revokeSandboxCredential } from "@/lib/merchant/developer-store.mjs";
import { currentMerchant, merchantCookie } from "@/lib/merchant/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function resolveOrigin(req: Request): string {
  return process.env.CIRCUSPAY_ORIGIN || new URL(req.url).origin;
}

function cookieOptions(origin: string) {
  return {
    httpOnly: true,
    sameSite: "strict" as const,
    secure:
      origin.startsWith("https:") ||
      (process.env.NODE_ENV === "production" && !isLocalPreview(origin)),
    path: "/",
    maxAge: 28800,
  };
}

function emailBucket(email: string): string {
  return createHash("sha256").update(email).digest("hex");
}

function emailCooldownMs(): number {
  const configured = Number.parseInt(process.env.CIRCUSPAY_EMAIL_COOLDOWN_MS || "60000", 10);
  return Number.isSafeInteger(configured) && configured >= 1000 ? configured : 60_000;
}

export async function GET(_req: Request, { params }: { params: Promise<{ action: string }> }) {
  return endpoint(async () => {
    const { action } = await params;
    ensure(action === "me", "Unknown operation.", 404);
    const user = await currentMerchant();
    if (!user) return reply({ authenticated: false, merchant: null }, 401);
    const credentials = user.emailVerifiedAt ? listSandboxCredentials(user.id) : [];
    return reply({
      authenticated: true,
      merchant: {
        id: user.id,
        email: user.email,
        company: user.company,
        emailVerified: Boolean(user.emailVerifiedAt),
        businessVerified: Boolean(user.businessVerifiedAt),
        applicationStatus: user.applicationStatus || null,
        applicationReference: user.applicationReference || null,
        apiKeyCreationEnabled: Boolean(user.apiKeyCreationEnabled),
      },
      credentials,
    });
  });
}

export async function POST(req: Request, { params }: { params: Promise<{ action: string }> }) {
  return endpoint(async () => {
    requireOrigin(req);
    const { action } = await params;
    const data = await jsonBody(req, 16384);
    const jar = await cookies();
    const origin = resolveOrigin(req);
    const ipHash = clientBucket(req);

    if (action === "login") {
      const email = valueText(data.email, 254).toLowerCase();
      ensure(typeof data.password === "string" && data.password.length <= 256, "Invalid credentials.", 401);
      const bucket = emailBucket(email);
      ensure(
        consume("merchant-signin-total", 60, 60_000) && consume("merchant-signin-" + bucket, 10, 600_000),
        "Too many attempts. Try again later.",
        429
      );
      const auth = await authenticateWithStatus(email, data.password);
      ensure(auth.ok, "Email or password is incorrect.", 401);
      jar.set(merchantCookie, auth.token, cookieOptions(origin));
      return reply({ ok: true });
    }

    if (action === "logout") {
      signOut(jar.get(merchantCookie)?.value);
      jar.delete(merchantCookie);
      return reply({ ok: true });
    }

    if (action === "register") {
      const email = valueText(data.email, 254).toLowerCase();
      const company = valueText(data.company, 120);
      ensure(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), "Enter a valid work email address.");
      ensure(
        typeof data.password === "string" && data.password.length >= 14 && data.password.length <= 256,
        "Password must be between 14 and 256 characters."
      );
      const bucket = emailBucket(email);
      ensure(
        consume("merchant-register-ip:" + ipHash, 15, 600_000) &&
          consume("merchant-register-acct:" + bucket, 5, 600_000),
        "Too many registration attempts. Please try again later.",
        429
      );

      const marketingOptIn = data.marketingOptIn === true;
      const consentCopyVersion = marketingOptIn
        ? valueText(data.consentCopyVersion || MARKETING_CONSENT_COPY_VERSION, 80)
        : "";
      const outcome = await registerMerchant(email, company, data.password);
      ensure(outcome.status !== "approval-required", "Use the email from an approved merchant application to sign up.", 403);
      if (outcome.status === "issued") {
        jar.set(merchantCookie, outcome.sessionToken, cookieOptions(origin));
        recordFirstPartyContact({
          email: outcome.email,
          company: outcome.company,
          source: "signup",
          purpose: "portal_account",
          sourceRecordId: outcome.userId,
          marketingOptIn,
          consentCopyVersion,
          actor: "merchant-signup",
        });
        const brand = getPublishedBrand();
        const verifyUrl = `${origin}/verify-email?email=${encodeURIComponent(outcome.email)}`;
        const rendered = resolveSignupVerificationEmail({
          brand,
          email: outcome.email,
          company: outcome.company,
          code: outcome.code,
          expiresMinutes: outcome.expiresMinutes,
          verifyUrl,
          origin,
        });
        after(async () => {
          try {
            await sendTransactionalEmail({ to: outcome.email, rendered });
          } catch {
            console.error("Merchant signup verification email delivery failed.");
          }
        });
      }
      return reply({
        ok: true,
        authenticated: outcome.status === "issued",
        message: "If you already have an account, sign in or reset your password.",
      });
    }

    if (action === "resend-verification") {
      const email = valueText(data.email, 254).toLowerCase();
      ensure(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), "Enter a valid work email address.");
      const bucket = emailBucket(email);
      const cooldown = emailCooldownMs();
      ensure(
        consume("merchant-resend-ip:" + ipHash, 20, 600_000) &&
          consume("merchant-resend-acct:" + bucket, 5, 600_000),
        "Too many code requests. Please try again later.",
        429
      );
      ensure(
        consume("merchant-resend-cool:" + bucket, 1, cooldown),
        "Please wait before requesting another verification code.",
        429
      );

      const outcome = resendVerificationOtp(email, cooldown);
      if (outcome.status === "issued") {
        const brand = getPublishedBrand();
        const verifyUrl = `${origin}/verify-email?email=${encodeURIComponent(outcome.email)}`;
        const rendered = resolveSignupVerificationEmail({
          brand,
          email: outcome.email,
          company: outcome.company,
          code: outcome.code,
          expiresMinutes: outcome.expiresMinutes,
          verifyUrl,
          origin,
        });
        await sendTransactionalEmail({ to: outcome.email, rendered });
      }
      return reply({
        ok: true,
        message:
          "If an unverified account exists for that email address, a new 6-digit verification code has been sent.",
      });
    }

    if (action === "verify-email") {
      const email = valueText(data.email, 254).toLowerCase();
      const code = valueText(data.code, 16).replace(/\s+/g, "");
      ensure(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), "Enter a valid work email address.");
      ensure(/^\d{6}$/.test(code), "Enter the 6-digit verification code.");
      const user = await currentMerchant();
      ensure(user?.email === email, "Sign in to the account you want to verify.", 403);
      const bucket = emailBucket(email);
      ensure(
        consume("merchant-verify-ip:" + ipHash, 30, 600_000) &&
          consume("merchant-verify-acct:" + bucket, 10, 600_000),
        "Too many verification attempts. Please request a new code later.",
        429
      );

      const result = verifyEmailOtp(email, code);
      if (!result.ok) {
        const message =
          result.reason === "expired"
            ? "This verification code has expired. Request a new code."
            : result.reason === "locked"
              ? "Too many incorrect attempts for this code. Request a new code."
              : "The verification code is invalid or no longer active.";
        return reply({ error: message }, 400);
      }
      return reply({
        ok: true,
        message: "Email verified.",
      });
    }

    if (action === "forgot-password") {
      const email = valueText(data.email, 254).toLowerCase();
      ensure(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), "Enter a valid work email address.");
      const bucket = emailBucket(email);
      ensure(
        consume("merchant-forgot-ip:" + ipHash, 20, 600_000) &&
          consume("merchant-forgot-acct:" + bucket, 5, 600_000),
        "Too many reset requests. Please try again later.",
        429
      );

      const outcome = requestPasswordReset(email, emailCooldownMs());
      if (outcome.status === "issued") {
        const brand = getPublishedBrand();
        const resetUrl = `${origin}/reset-password?token=${encodeURIComponent(outcome.token)}`;
        const rendered = resolvePasswordResetEmail({
          brand,
          email: outcome.email,
          company: outcome.company,
          resetUrl,
          expiresMinutes: outcome.expiresMinutes,
          origin,
        });
        await sendTransactionalEmail({ to: outcome.email, rendered });
      }
      // Strictly neutral response: identical status and wording whether account exists or not
      return reply({
        ok: true,
        message:
          "If an account exists for that email address, we have sent password reset instructions.",
      });
    }

    if (action === "reset-password") {
      const token = valueText(data.token, 128);
      ensure(
        typeof data.password === "string" && data.password.length >= 14 && data.password.length <= 256,
        "New password must be between 14 and 256 characters."
      );
      ensure(
        consume("merchant-reset-ip:" + ipHash, 20, 600_000),
        "Too many password reset attempts. Please try again later.",
        429
      );

      const result = await resetPasswordWithToken(token, data.password);
      if (!result.ok) {
        return reply(
          {
            error:
              "This password reset link is invalid, expired, or has already been used. Request a new reset link.",
          },
          400
        );
      }

      // Clear any browser session cookie alongside server-side revocation
      jar.delete(merchantCookie);

      const brand = getPublishedBrand();
      const rendered = resolvePasswordChangedEmail({
        brand,
        email: result.email,
        company: result.company,
        changedAtIso: result.changedAt,
        reason: "password_reset",
        origin,
      });
      await sendTransactionalEmail({ to: result.email, rendered });

      return reply({
        ok: true,
        message:
          "Your password has been updated and active sessions were signed out. You can now sign in with your new password.",
      });
    }

    if (action === "change-password") {
      const user = await currentMerchant();
      ensure(user, "Sign in again to change your password.", 401);
      ensure(user.emailVerifiedAt, "Verify your email to change your password.", 403);
      ensure(
        typeof data.currentPassword === "string" && data.currentPassword.length <= 256,
        "Enter your current password."
      );
      ensure(
        typeof data.newPassword === "string" && data.newPassword.length >= 14 && data.newPassword.length <= 256,
        "New password must be between 14 and 256 characters."
      );
      ensure(data.currentPassword !== data.newPassword, "Choose a password that differs from your current password.");
      ensure(
        consume("merchant-chgpw:" + user.id, 10, 3_600_000),
        "Too many password change attempts. Try again later.",
        429
      );

      const result = await changeMerchantPassword(user.id, data.currentPassword, data.newPassword);
      ensure(result.ok, "Current password is incorrect.", 401);

      jar.set(merchantCookie, result.newSessionToken, cookieOptions(origin));

      const brand = getPublishedBrand();
      const rendered = resolvePasswordChangedEmail({
        brand,
        email: result.email,
        company: result.company,
        changedAtIso: result.changedAt,
        reason: "password_change",
        origin,
      });
      await sendTransactionalEmail({ to: result.email, rendered });

      return reply({
        ok: true,
        message:
          "Your password has been changed, prior sessions were signed out, and a confirmation email was sent.",
      });
    }

    if (action === "generate-api-key" || action === "generate-webhook" || action === "revoke-credential") {
      const user = await currentMerchant();
      ensure(user, "Sign in to manage developer credentials.", 401);
      ensure(user.emailVerifiedAt, "Verify your email to manage developer credentials.", 403);
      if (action === "generate-api-key") {
        ensure(
          user.apiKeyCreationEnabled === true,
          "API key creation is disabled for your account. Contact an administrator to request access.",
          403
        );
      }
      ensure(consume("merchant-developer:" + user.id, 20, 60_000), "Wait a minute and try again.", 429);
      if (action === "revoke-credential") {
        ensure(revokeSandboxCredential(user.id, valueText(data.id, 50)), "Credential not found.", 404);
        return reply({ok:true});
      }
      const label = valueText(data.label, 80);
      const kind = action === "generate-api-key" ? "api" : "webhook";
      const endpointUrl = kind === "webhook" ? webUrl(data.endpoint) : null;
      if (endpointUrl) {
        const url = new URL(endpointUrl);
        ensure(!url.search && !url.hash, "Use an endpoint without query strings or fragments.");
      }
      const created = generateSandboxCredential(user.id, kind, label, endpointUrl);
      ensure(created.status !== "limit", "Revoke a credential before creating another.", 409);
      ensure(created.status === "created", "Use a different label.", 409);
      return reply({ok:true, id:created.id, secret:created.secret}, 201);
    }

    ensure(action === "support", "Unknown operation.", 404);
    const user = await currentMerchant();
    ensure(user, "Sign in again to send a request.", 401);
    ensure(user.emailVerifiedAt, "Verify your email to send a support request.", 403);
    const subject = valueText(data.subject, 120),
      message = valueText(data.message, 3000);
    ensure(consume("support-" + user.id, 12, 3_600_000), "Request limit reached. Try again later.", 429);
    const ticketId = createTicket(user.id, subject, message);
    recordFirstPartyContact({
      email: user.email,
      company: user.company,
      source: "support",
      purpose: "merchant_support",
      sourceRecordId: ticketId,
      marketingOptIn: null,
      actor: "merchant-support",
    });
    return reply({ id: ticketId }, 201);
  });
}
