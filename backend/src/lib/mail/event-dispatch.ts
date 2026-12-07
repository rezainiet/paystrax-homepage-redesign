import type { BrandConfig } from "@/lib/brand";
import { getPublishedBrand } from "@/lib/admin/store";
import {
  claimMerchantWelcomeOnce,
  completeMerchantWelcomeLog,
  getBoundPublishedTemplate,
} from "@/lib/admin/email-templates-store";
import {
  buildRuntimeCommonVariables,
  compileEmailTemplate,
  validateEmailTemplateDraft,
  type EmailPlaceholderKey,
  type TransactionalBindableEventKey,
} from "./builder";
import {
  renderMerchantWelcomeEmail,
  renderPasswordChangedEmail,
  renderPasswordResetEmail,
  renderVerificationOtpEmail,
  type RenderedEmail,
} from "./templates";
import { sendTransactionalEmail } from "./transport";

function tryCompileBoundTemplate(params: {
  eventKey: TransactionalBindableEventKey;
  brand: BrandConfig;
  origin?: string;
  variables: Partial<Record<EmailPlaceholderKey, string>>;
}): RenderedEmail | null {
  try {
    const bound = getBoundPublishedTemplate(params.eventKey);
    if (!bound) return null;
    const validation = validateEmailTemplateDraft({
      subject: bound.subject,
      preheader: bound.preheader,
      blocks: bound.blocks,
      eventKey: params.eventKey,
      category: "transactional",
    });
    if (!validation.validForPublish) return null;

    const compiled = compileEmailTemplate({
      brand: params.brand,
      subject: bound.subject,
      preheader: bound.preheader,
      blocks: bound.blocks,
      eventKey: params.eventKey,
      category: "transactional",
      variables: params.variables,
      origin: params.origin,
      previewMode: false,
    });
    return {
      templateId: compiled.templateId,
      subject: compiled.subject,
      html: compiled.html,
      text: compiled.text,
    };
  } catch {
    // Always fall back safely to built-in default auth templates
    return null;
  }
}

export function resolveSignupVerificationEmail(params: {
  brand: BrandConfig;
  email: string;
  company: string;
  code: string;
  expiresMinutes: number;
  verifyUrl: string;
  origin?: string;
}): RenderedEmail {
  const custom = tryCompileBoundTemplate({
    eventKey: "signup_verification",
    brand: params.brand,
    origin: params.origin,
    variables: {
      ...buildRuntimeCommonVariables({
        brand: params.brand,
        origin: params.origin,
        merchantName: params.company,
        merchantEmail: params.email,
        companyName: params.company,
      }),
      otp_code: params.code,
      otp_expiry_minutes: `${params.expiresMinutes} minutes`,
      verify_url: params.verifyUrl,
    },
  });
  return custom || renderVerificationOtpEmail(params);
}

export function resolvePasswordResetEmail(params: {
  brand: BrandConfig;
  email: string;
  company: string;
  resetUrl: string;
  expiresMinutes: number;
  origin?: string;
}): RenderedEmail {
  const custom = tryCompileBoundTemplate({
    eventKey: "password_reset",
    brand: params.brand,
    origin: params.origin,
    variables: {
      ...buildRuntimeCommonVariables({
        brand: params.brand,
        origin: params.origin,
        merchantName: params.company,
        merchantEmail: params.email,
        companyName: params.company,
      }),
      reset_url: params.resetUrl,
      reset_expiry_minutes: `${params.expiresMinutes} minutes`,
    },
  });
  return custom || renderPasswordResetEmail(params);
}

export function resolvePasswordChangedEmail(params: {
  brand: BrandConfig;
  email: string;
  company: string;
  changedAtIso: string;
  reason: "password_reset" | "password_change";
  origin?: string;
}): RenderedEmail {
  const custom = tryCompileBoundTemplate({
    eventKey: "password_changed",
    brand: params.brand,
    origin: params.origin,
    variables: buildRuntimeCommonVariables({
      brand: params.brand,
      origin: params.origin,
      merchantName: params.company,
      merchantEmail: params.email,
      companyName: params.company,
    }),
  });
  return custom || renderPasswordChangedEmail(params);
}

/**
 * Triggers the merchant welcome email EXACTLY ONCE on first verified /merchant access.
 * - Uses an atomic SQLite PRIMARY KEY claim (`merchant_welcome_log`) so refreshes or
 *   subsequent logins NEVER send duplicates.
 * - Strictly non-blocking: any mail transport failure is caught and recorded without
 *   interfering with merchant login or portal access.
 */
export async function triggerMerchantWelcomeOnceNonBlocking(params: {
  merchantId: string;
  email: string;
  company: string;
  origin?: string;
}): Promise<{ attempted: boolean; status: "skipped" | "sent" | "failed" }> {
  let claimed = false;
  try {
    const bound = getBoundPublishedTemplate("merchant_welcome");
    claimed = claimMerchantWelcomeOnce(params.merchantId, bound?.versionId || "default");
    if (!claimed) {
      return { attempted: false, status: "skipped" };
    }

    const brand = getPublishedBrand();
    const common = buildRuntimeCommonVariables({
      brand,
      origin: params.origin,
      merchantName: params.company,
      merchantEmail: params.email,
      companyName: params.company,
    });
    const dashboardUrl = common.dashboard_url || "https://pay-strax.com/dashboard";

    const custom = tryCompileBoundTemplate({
      eventKey: "merchant_welcome",
      brand,
      origin: params.origin,
      variables: common,
    });
    const rendered =
      custom ||
      renderMerchantWelcomeEmail({
        brand,
        company: params.company,
        dashboardUrl,
        origin: params.origin,
      });

    await sendTransactionalEmail({ to: params.email, rendered });
    completeMerchantWelcomeLog(params.merchantId, "sent");
    return { attempted: true, status: "sent" };
  } catch {
    if (claimed) {
      completeMerchantWelcomeLog(params.merchantId, "failed");
    }
    return { attempted: claimed, status: "failed" };
  }
}
