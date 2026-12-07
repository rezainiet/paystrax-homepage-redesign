/**
 * Dedicated marketing campaign delivery transport — strictly isolated from
 * transactional auth mail (`src/lib/mail/transport.ts`).
 *
 * Never reads `CIRCUSPAY_MAIL_TRANSPORT`, `CIRCUSPAY_MAIL_FROM`, or transactional
 * OTP provider keys. Delivery is disabled by default (dry-run only) unless
 * explicitly enabled AND configured with a dedicated approved marketing sender.
 */

export type MarketingTransportMode = "dry_run_only" | "approved_marketing_provider";

export interface MarketingTransportStatus {
  mode: MarketingTransportMode;
  sendEnabled: boolean;
  configured: boolean;
  provider: string;
  fromConfigured: boolean;
  reason: string;
}

const APPROVED_MARKETING_PROVIDERS = new Set(["marketing_postmark", "marketing_sendgrid", "marketing_ses"]);

export function getMarketingTransportStatus(): MarketingTransportStatus {
  const sendEnabled = process.env.CIRCUSPAY_MARKETING_SEND_ENABLED === "true";
  const provider = (process.env.CIRCUSPAY_MARKETING_MAIL_TRANSPORT || "").trim().toLowerCase();
  const fromConfigured = Boolean(process.env.CIRCUSPAY_MARKETING_MAIL_FROM?.trim());
  const hasDedicatedKey = Boolean(process.env.CIRCUSPAY_MARKETING_API_KEY?.trim());
  const providerApproved = APPROVED_MARKETING_PROVIDERS.has(provider);

  const configured = sendEnabled && providerApproved && fromConfigured && hasDedicatedKey;

  if (!sendEnabled) {
    return {
      mode: "dry_run_only",
      sendEnabled: false,
      configured: false,
      provider: provider || "none",
      fromConfigured,
      reason:
        "External campaign delivery is disabled by default (CIRCUSPAY_MARKETING_SEND_ENABLED is not true). Dry-run mode only; isolated from transactional auth mail.",
    };
  }

  if (!providerApproved || !fromConfigured || !hasDedicatedKey) {
    return {
      mode: "dry_run_only",
      sendEnabled: true,
      configured: false,
      provider: provider || "none",
      fromConfigured,
      reason:
        "No approved dedicated marketing transport and sender are configured (requires CIRCUSPAY_MARKETING_MAIL_TRANSPORT, CIRCUSPAY_MARKETING_MAIL_FROM, and CIRCUSPAY_MARKETING_API_KEY). Dry-run mode only.",
    };
  }

  return {
    mode: "approved_marketing_provider",
    sendEnabled: true,
    configured: true,
    provider,
    fromConfigured: true,
    reason:
      "Dedicated marketing transport environment variables are present, but live campaign dispatch remains blocked until explicitly wired and approved for staging.",
  };
}
