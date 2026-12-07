import type { BrandConfig } from "@/lib/brand";
import { MERCHANT_TELEGRAM } from "@/lib/merchant/support-channel";
import { renderEmailBrandIdentityHtml } from "./brand-header";

export type TransactionalTemplateId =
  | "email_verification_otp"
  | "password_reset"
  | "password_changed"
  | "merchant_welcome"
  | "merchant_application_received"
  | "template_preview";

export interface RenderedEmail {
  templateId: TransactionalTemplateId;
  subject: string;
  html: string;
  text: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeOrigin(origin?: string): string {
  const candidate = (origin || process.env.CIRCUSPAY_ORIGIN || "https://pay-strax.com").trim();
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.origin;
    }
  } catch {
    // fallback below
  }
  return "https://pay-strax.com";
}

function wrapEmailLayout(params: {
  brand: BrandConfig;
  title: string;
  preheader: string;
  eyebrow: string;
  heading: string;
  bodyHtml: string;
  origin?: string;
  applicationReceipt?: boolean;
}): string {
  const { brand, title, preheader, eyebrow, heading, bodyHtml, origin, applicationReceipt } = params;
  const brandName = escapeHtml(brand.name);
  const legalLine = brand.legalName ? `${escapeHtml(brand.legalName)} · ` : "";
  const footerNote = escapeHtml(brand.emailFooter || brand.footer);
  const supportPhone = /^\+[1-9]\d{7,14}$/.test(brand.supportPhone) ? brand.supportPhone : "";
  const contactUrl = /^https:\/\//i.test(brand.contactUrl) ? brand.contactUrl : "";
  const baseOrigin = safeOrigin(origin);
  const logoSrc = brand.assets.emailLogo
    ? `${baseOrigin}${brand.assets.emailLogo}`
    : "";

  const contactBits: string[] = [];
  if (applicationReceipt) {
    contactBits.push(`<a href="${MERCHANT_TELEGRAM}" style="color:${brand.secondary};text-decoration:underline;">Contact support on Telegram</a>`);
  } else if (supportPhone) {
    contactBits.push(
      `<a href="tel:${escapeHtml(supportPhone)}" style="color:${brand.secondary};text-decoration:underline;">${escapeHtml(supportPhone)}</a>`
    );
  }
  if (contactUrl && !applicationReceipt) {
    contactBits.push(
      `<a href="${escapeHtml(contactUrl)}" style="color:${brand.secondary};text-decoration:underline;">Support desk</a>`
    );
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:${brand.background};color:${brand.text};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${brand.background};padding:28px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background-color:${brand.surface};border:1px solid ${brand.border};border-radius:10px;overflow:hidden;">
          <tr>
            <td style="background-color:${brand.primary};padding:20px 28px;color:${brand.background};">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="vertical-align:middle;">
                    ${renderEmailBrandIdentityHtml({ brand, logoSrc, align: "left" })}
                  </td>
                  <td align="right" style="vertical-align:middle;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#d6d3c9;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;">
                    ${applicationReceipt ? "Merchant applications" : "Merchant Security"}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 28px 24px 28px;">
              <p style="margin:0 0 8px 0;font-size:11px;font-weight:700;letter-spacing:0.09em;text-transform:uppercase;color:${brand.accent};font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;">
                ${escapeHtml(eyebrow)}
              </p>
              <h1 style="margin:0 0 16px 0;font-size:${applicationReceipt ? "32px" : "24px"};line-height:1.25;letter-spacing:-0.025em;color:${brand.text};${applicationReceipt ? "font-family:Georgia,'Times New Roman',serif;font-weight:400;" : "font-weight:700;"}">
                ${escapeHtml(heading)}
              </h1>
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:18px 28px 22px 28px;border-top:1px solid ${brand.border};background-color:${brand.background};font-size:12px;line-height:1.55;color:#55534b;">
              <p style="margin:0 0 6px 0;"><strong>${brandName}</strong>${legalLine ? ` — ${legalLine.slice(0, -3)}` : ""}</p>
              <p style="margin:0 0 8px 0;">${footerNote}</p>
              ${contactBits.length ? `<p style="margin:0;">Need assistance? ${contactBits.join(" &middot; ")}</p>` : ""}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function renderApplicationReceivedEmail(params: {
  brand: BrandConfig;
  company: string;
  industry: string;
  regions: string[];
  reference: string;
  origin: string;
  hasTelegram: boolean;
  accountCreated: boolean;
  applicationStatus: string;
}): RenderedEmail {
  const { company, industry, regions, reference, origin } = params;
  const brand = {
    ...params.brand,
    primary: "#0B0C0E", background: "#FAF9F6", surface: "#FFFFFF",
    text: "#0B0C0E", secondary: "#4C4B47", accent: "#5C5B55", border: "#E4E2DA",
  };
  const subject = `Merchant application submitted | ${brand.name}`;
  const preheader = params.applicationStatus === "Approved"
    ? "Your existing application approval is now linked to this account."
    : "Your application was received and is awaiting review.";
  const followUp = params.hasTelegram
    ? "We’ll reply on Telegram within 8 hours and by email within 48 hours."
    : "We’ll reply by email within 48 hours.";
  const nextStep = params.accountCreated
    ? "Verify your work email to open your merchant dashboard and track your application while our team reviews it."
    : "Our team will review your application. Once it is approved, you can sign up using the same work email. Verify your email to open your merchant dashboard.";
  const confirmationUrl = `${safeOrigin(origin)}/application-submitted/${encodeURIComponent(reference)}`;
  const details = [
    ["Application reference", reference],
    ["Business name", company],
    ["Primary industry", industry],
    ["Target regions", regions.join(", ")],
    ["Status at submission", params.applicationStatus],
  ];
  const rows = details.map(([label, value]) => `<tr>
    <th scope="row" style="border-bottom:1px solid ${brand.border};padding:9px 10px;text-align:left;vertical-align:top;font-size:13px;color:${brand.secondary};">${escapeHtml(label)}</th>
    <td style="border-bottom:1px solid ${brand.border};padding:9px 10px;text-align:left;vertical-align:top;font-size:13px;overflow-wrap:anywhere;word-break:break-word;">${escapeHtml(value)}</td>
  </tr>`).join("");
  const bodyHtml = `
    <p style="margin:0 0 18px;font-size:15px;line-height:1.6;">${preheader} Keep your application reference if you contact us.</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;background-color:${brand.background};border:1px solid ${brand.border};border-radius:8px;">${rows}</table>
    <p style="margin:0 0 18px;font-size:15px;line-height:1.6;">${followUp}</p>
    <p style="margin:0 0 18px;font-size:15px;line-height:1.6;">${nextStep}</p>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
      <tr><td style="border-radius:22px;background-color:${brand.primary};">
        <a href="${escapeHtml(confirmationUrl)}" style="display:inline-block;padding:12px 20px;font-size:14px;font-weight:600;color:${brand.background};text-decoration:none;">View confirmation</a>
      </td></tr>
    </table>`;
  const html = wrapEmailLayout({
    brand, title: subject, preheader, eyebrow: "Merchant application",
    heading: "Application submitted", bodyHtml, origin, applicationReceipt: true,
  });
  const text = [
    subject, "", preheader, "Keep your application reference if you contact us.", "",
    ...details.map(([label, value]) => `${label}: ${value}`), "", followUp, "", nextStep, "",
    `View confirmation: ${confirmationUrl}`, `Telegram support: ${MERCHANT_TELEGRAM}`,
    "", brand.emailFooter || brand.footer,
  ].join("\n");
  return { templateId: "merchant_application_received", subject, html, text };
}

export function renderVerificationOtpEmail(params: {
  brand: BrandConfig;
  company: string;
  code: string;
  expiresMinutes: number;
  verifyUrl: string;
  origin?: string;
}): RenderedEmail {
  const { brand, company, code, expiresMinutes, verifyUrl, origin } = params;
  const spacedCode = code.split("").join(" ");
  const subject = `${brand.name} verification code: ${code}`;
  const preheader = `Use verification code ${code} within ${expiresMinutes} minutes to confirm your merchant email.`;

  const bodyHtml = `
    <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:${brand.text};">
      Hello ${escapeHtml(company)},
    </p>
    <p style="margin:0 0 18px 0;font-size:15px;line-height:1.6;color:#3d3b36;">
      Enter the single-use verification code below to confirm your work email address for your ${escapeHtml(brand.name)} merchant portal account.
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 18px 0;">
      <tr>
        <td align="center" style="padding:18px 16px;background-color:${brand.background};border:1px solid ${brand.border};border-radius:8px;">
          <span style="display:inline-block;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:30px;font-weight:700;letter-spacing:0.22em;color:${brand.primary};">
            ${escapeHtml(spacedCode)}
          </span>
        </td>
      </tr>
    </table>
    <p style="margin:0 0 18px 0;font-size:14px;line-height:1.55;color:#4a4842;">
      This code is single-use and expires in <strong>${expiresMinutes} minutes</strong>. Never share verification codes with anyone.
    </p>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 18px 0;">
      <tr>
        <td style="border-radius:6px;background-color:${brand.primary};">
          <a href="${escapeHtml(verifyUrl)}" style="display:inline-block;padding:12px 20px;font-size:14px;font-weight:600;color:${brand.background};text-decoration:none;">
            Open verification page
          </a>
        </td>
      </tr>
    </table>
    <p style="margin:0;font-size:13px;line-height:1.55;color:#5b5851;">
      If you did not request a ${escapeHtml(brand.name)} account, you can safely ignore this email—no account will be activated without this code.
    </p>
  `;

  const html = wrapEmailLayout({
    brand,
    title: subject,
    preheader,
    eyebrow: "Email verification",
    heading: "Confirm your work email address",
    bodyHtml,
    origin,
  });

  const text = [
    `${brand.name} — Email Verification`,
    "",
    `Hello ${company},`,
    "",
    `Your single-use verification code is: ${code}`,
    "",
    `This code expires in ${expiresMinutes} minutes. Enter it at:`,
    verifyUrl,
    "",
    "Never share verification codes with anyone. If you did not request this account, you can safely ignore this email.",
    "",
    brand.emailFooter || brand.footer,
  ].join("\n");

  return { templateId: "email_verification_otp", subject, html, text };
}

export function renderPasswordResetEmail(params: {
  brand: BrandConfig;
  company: string;
  resetUrl: string;
  expiresMinutes: number;
  origin?: string;
}): RenderedEmail {
  const { brand, company, resetUrl, expiresMinutes, origin } = params;
  const subject = `Reset your ${brand.name} merchant password`;
  const preheader = `Single-use password reset link valid for ${expiresMinutes} minutes.`;

  const bodyHtml = `
    <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:${brand.text};">
      Hello ${escapeHtml(company)},
    </p>
    <p style="margin:0 0 18px 0;font-size:15px;line-height:1.6;color:#3d3b36;">
      We received a request to reset the password for your ${escapeHtml(brand.name)} merchant portal account. Use the button below to choose a new password.
    </p>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 18px 0;">
      <tr>
        <td style="border-radius:6px;background-color:${brand.primary};">
          <a href="${escapeHtml(resetUrl)}" style="display:inline-block;padding:12px 22px;font-size:14px;font-weight:600;color:${brand.background};text-decoration:none;">
            Reset password
          </a>
        </td>
      </tr>
    </table>
    <p style="margin:0 0 14px 0;font-size:14px;line-height:1.55;color:#4a4842;">
      This reset link can be used <strong>once</strong> and expires in <strong>${expiresMinutes} minutes</strong>. Completing a reset immediately signs out all active merchant sessions.
    </p>
    <p style="margin:0 0 16px 0;font-size:12.5px;line-height:1.55;color:#5b5851;word-break:break-all;">
      If the button does not work, copy and paste this address into your browser:<br />
      <a href="${escapeHtml(resetUrl)}" style="color:${brand.secondary};text-decoration:underline;">${escapeHtml(resetUrl)}</a>
    </p>
    <p style="margin:0;font-size:13px;line-height:1.55;color:#5b5851;">
      If you did not request a password reset, no changes have been made to your account and you can safely ignore this email.
    </p>
  `;

  const html = wrapEmailLayout({
    brand,
    title: subject,
    preheader,
    eyebrow: "Password reset",
    heading: "Reset your merchant password",
    bodyHtml,
    origin,
  });

  const text = [
    `${brand.name} — Password Reset`,
    "",
    `Hello ${company},`,
    "",
    `Use this single-use link to reset your ${brand.name} merchant password (valid for ${expiresMinutes} minutes):`,
    resetUrl,
    "",
    "Completing a password reset signs out all active merchant sessions.",
    "If you did not request a password reset, you can safely ignore this email.",
    "",
    brand.emailFooter || brand.footer,
  ].join("\n");

  return { templateId: "password_reset", subject, html, text };
}

export function renderPasswordChangedEmail(params: {
  brand: BrandConfig;
  company: string;
  changedAtIso: string;
  reason: "password_reset" | "password_change";
  origin?: string;
}): RenderedEmail {
  const { brand, company, changedAtIso, reason, origin } = params;
  const subject = `Your ${brand.name} merchant password was changed`;
  const preheader = `Security confirmation: your merchant portal password was updated on ${changedAtIso}.`;
  const supportPhone = /^\+[1-9]\d{7,14}$/.test(brand.supportPhone) ? brand.supportPhone : "";
  const contactUrl = /^https:\/\//i.test(brand.contactUrl) ? brand.contactUrl : "";
  const loginUrl = `${safeOrigin(origin)}/login`;

  const actionSummary =
    reason === "password_reset"
      ? "Your password was updated via a password reset link, and all previous active sessions were signed out."
      : "Your password was updated from your merchant account settings, and all other active sessions were signed out.";

  const bodyHtml = `
    <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:${brand.text};">
      Hello ${escapeHtml(company)},
    </p>
    <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#3d3b36;">
      ${escapeHtml(actionSummary)}
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 18px 0;background-color:${brand.background};border:1px solid ${brand.border};border-radius:8px;">
      <tr>
        <td style="padding:14px 16px;font-size:13.5px;line-height:1.6;color:${brand.text};">
          <strong>Time (UTC):</strong> <span style="font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;">${escapeHtml(changedAtIso)}</span><br />
          <strong>Sessions:</strong> Prior active sessions revoked
        </td>
      </tr>
    </table>
    <p style="margin:0 0 16px 0;font-size:14px;line-height:1.55;color:#4a4842;">
      If you made this change, no further action is needed. You can sign in at <a href="${escapeHtml(loginUrl)}" style="color:${brand.secondary};text-decoration:underline;">${escapeHtml(loginUrl)}</a>.
    </p>
    <p style="margin:0;font-size:13.5px;line-height:1.55;color:${brand.accent};font-weight:600;">
      Did not authorize this change? Contact merchant operations immediately${
        supportPhone ? ` at ${escapeHtml(supportPhone)}` : ""
      }${contactUrl ? ` or via ${escapeHtml(contactUrl)}` : ""}.
    </p>
  `;

  const html = wrapEmailLayout({
    brand,
    title: subject,
    preheader,
    eyebrow: "Security confirmation",
    heading: "Your password was changed",
    bodyHtml,
    origin,
  });

  const text = [
    `${brand.name} — Password Change Confirmation`,
    "",
    `Hello ${company},`,
    "",
    actionSummary,
    `Time (UTC): ${changedAtIso}`,
    "Sessions: Prior active sessions revoked.",
    "",
    `Sign in: ${loginUrl}`,
    "",
    `If you did not make this change, contact merchant operations immediately${supportPhone ? ` at ${supportPhone}` : ""}${contactUrl ? ` (${contactUrl})` : ""}.`,
    "",
    brand.emailFooter || brand.footer,
  ].join("\n");

  return { templateId: "password_changed", subject, html, text };
}

export function renderMerchantWelcomeEmail(params: {
  brand: BrandConfig;
  company: string;
  dashboardUrl: string;
  origin?: string;
}): RenderedEmail {
  const { brand, company, dashboardUrl, origin } = params;
  const subject = `Welcome to your ${brand.name} merchant portal`;
  const preheader = `Your work email is verified and your ${brand.name} merchant account is ready.`;

  const bodyHtml = `
    <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:${brand.text};">
      Hello ${escapeHtml(company)},
    </p>
    <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#3d3b36;">
      Welcome to ${escapeHtml(brand.name)}. Your work email address has been verified and your merchant portal account is active.
    </p>
    <p style="margin:0 0 18px 0;font-size:14px;line-height:1.6;color:#4a4842;">
      Inside your portal you can message merchant operations directly and manage account security. Live payment acceptance, settlements, and payouts remain unavailable until underwriting is approved and a processing provider is connected.
    </p>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 18px 0;">
      <tr>
        <td style="border-radius:6px;background-color:${brand.primary};">
          <a href="${escapeHtml(dashboardUrl)}" style="display:inline-block;padding:12px 22px;font-size:14px;font-weight:600;color:${brand.background};text-decoration:none;">
            Open merchant portal
          </a>
        </td>
      </tr>
    </table>
    <p style="margin:0;font-size:13px;line-height:1.55;color:#5b5851;">
      Keep your account credentials private. ${escapeHtml(brand.name)} staff will never ask for your password or verification codes.
    </p>
  `;

  const html = wrapEmailLayout({
    brand,
    title: subject,
    preheader,
    eyebrow: "Merchant onboarding",
    heading: `Welcome to ${brand.name}`,
    bodyHtml,
    origin,
  });

  const text = [
    `${brand.name} — Welcome`,
    "",
    `Hello ${company},`,
    "",
    `Welcome to ${brand.name}. Your work email is verified and your merchant portal account is active.`,
    "",
    "Inside your portal you can message merchant operations and manage account security. Live payment acceptance, settlements, and payouts remain unavailable until underwriting is approved and a provider is connected.",
    "",
    `Open merchant portal: ${dashboardUrl}`,
    "",
    brand.emailFooter || brand.footer,
  ].join("\n");

  return { templateId: "merchant_welcome", subject, html, text };
}
