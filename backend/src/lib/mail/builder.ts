import type { BrandConfig } from "@/lib/brand";
import type { TransactionalTemplateId } from "./templates";
import { renderEmailBrandIdentityHtml } from "./brand-header";

export type EmailEventKey =
  | ""
  | "signup_verification"
  | "password_reset"
  | "password_changed"
  | "merchant_welcome"
  | "marketing_campaign";

export type TransactionalBindableEventKey =
  | "signup_verification"
  | "password_reset"
  | "password_changed"
  | "merchant_welcome";

export type EmailTemplateCategory = "transactional" | "marketing";

export interface EmailEventDescriptor {
  key: EmailEventKey;
  label: string;
  category: EmailTemplateCategory;
  description: string;
  bindableTransactional: boolean;
  requiredPlaceholders: readonly EmailPlaceholderKey[];
}

export const EMAIL_EVENTS: readonly EmailEventDescriptor[] = [
  {
    key: "signup_verification",
    label: "Signup verification & resend (OTP)",
    category: "transactional",
    description: "Sent on /register and /verify-email resend with a 6-digit single-use verification code.",
    bindableTransactional: true,
    requiredPlaceholders: ["otp_code", "otp_expiry_minutes", "verify_url"],
  },
  {
    key: "password_reset",
    label: "Password reset",
    category: "transactional",
    description: "Sent on /forgot-password with a first-party single-use reset link and expiry.",
    bindableTransactional: true,
    requiredPlaceholders: ["reset_url", "reset_expiry_minutes"],
  },
  {
    key: "password_changed",
    label: "Password changed confirmation",
    category: "transactional",
    description: "Security confirmation sent after password reset or in-portal password update.",
    bindableTransactional: true,
    requiredPlaceholders: [],
  },
  {
    key: "merchant_welcome",
    label: "Welcome (first verified /merchant access)",
    category: "transactional",
    description: "Sent exactly once on first authenticated access to /merchant; never blocks login.",
    bindableTransactional: true,
    requiredPlaceholders: [],
  },
  {
    key: "marketing_campaign",
    label: "Marketing campaign draft",
    category: "marketing",
    description: "Used by Marketing Campaign drafts in Contacts & campaigns; requires unsubscribe URL.",
    bindableTransactional: false,
    requiredPlaceholders: ["unsubscribe_url"],
  },
] as const;

export const TRANSACTIONAL_EVENT_KEYS: readonly TransactionalBindableEventKey[] = [
  "signup_verification",
  "password_reset",
  "password_changed",
  "merchant_welcome",
];

export type EmailPlaceholderKey =
  | "merchant_name"
  | "merchant_email"
  | "company_name"
  | "brand_name"
  | "support_email"
  | "support_phone"
  | "support_url"
  | "dashboard_url"
  | "otp_code"
  | "otp_expiry_minutes"
  | "verify_url"
  | "reset_url"
  | "reset_expiry_minutes"
  | "unsubscribe_url";

export interface EmailPlaceholderDescriptor {
  key: EmailPlaceholderKey;
  token: `{{${EmailPlaceholderKey}}}`;
  label: string;
  group: "Merchant" | "Brand & Support" | "Verification (OTP)" | "Password Reset" | "Campaign";
  description: string;
  allowedEvents: "all" | readonly EmailEventKey[];
  isLink?: boolean;
  sampleValue: string;
}

export const EMAIL_PLACEHOLDERS: readonly EmailPlaceholderDescriptor[] = [
  {
    key: "merchant_name",
    token: "{{merchant_name}}",
    label: "Merchant name",
    group: "Merchant",
    description: "Provided merchant contact or company display name.",
    allowedEvents: "all",
    sampleValue: "Alex Rivera",
  },
  {
    key: "merchant_email",
    token: "{{merchant_email}}",
    label: "Merchant email",
    group: "Merchant",
    description: "Verified or submitted work email address.",
    allowedEvents: "all",
    sampleValue: "alex.rivera@example.invalid",
  },
  {
    key: "company_name",
    token: "{{company_name}}",
    label: "Company name",
    group: "Merchant",
    description: "Merchant company or trading name.",
    allowedEvents: "all",
    sampleValue: "Northwind Commerce Ltd",
  },
  {
    key: "brand_name",
    token: "{{brand_name}}",
    label: "Brand name",
    group: "Brand & Support",
    description: "Published PayStrax brand name.",
    allowedEvents: "all",
    sampleValue: "PayStrax",
  },
  {
    key: "support_email",
    token: "{{support_email}}",
    label: "Support email",
    group: "Brand & Support",
    description: "Configured operations reply-to / support address.",
    allowedEvents: "all",
    sampleValue: "support@paystrax.invalid",
  },
  {
    key: "support_phone",
    token: "{{support_phone}}",
    label: "Support phone",
    group: "Brand & Support",
    description: "Published brand support phone number (if configured).",
    allowedEvents: "all",
    sampleValue: "+44 20 0000 0000",
  },
  {
    key: "support_url",
    token: "{{support_url}}",
    label: "Support URL",
    group: "Brand & Support",
    description: "Published first-party support or merchant review URL.",
    allowedEvents: "all",
    isLink: true,
    sampleValue: "https://preview.paystrax.example/merchant-review",
  },
  {
    key: "dashboard_url",
    token: "{{dashboard_url}}",
    label: "Dashboard URL",
    group: "Brand & Support",
    description: "First-party merchant portal URL (/merchant).",
    allowedEvents: "all",
    isLink: true,
    sampleValue: "https://preview.paystrax.example/merchant",
  },
  {
    key: "otp_code",
    token: "{{otp_code}}",
    label: "Verification code (OTP)",
    group: "Verification (OTP)",
    description: "Single-use 6-digit verification code (Signup verification only).",
    allowedEvents: ["signup_verification"],
    sampleValue: "482910",
  },
  {
    key: "otp_expiry_minutes",
    token: "{{otp_expiry_minutes}}",
    label: "OTP expiry",
    group: "Verification (OTP)",
    description: "Verification code validity window (Signup verification only).",
    allowedEvents: ["signup_verification"],
    sampleValue: "10 minutes",
  },
  {
    key: "verify_url",
    token: "{{verify_url}}",
    label: "Verify email URL",
    group: "Verification (OTP)",
    description: "First-party /verify-email link generated server-side (Signup verification only).",
    allowedEvents: ["signup_verification"],
    isLink: true,
    sampleValue: "https://preview.paystrax.example/verify-email?email=alex.rivera%40example.invalid",
  },
  {
    key: "reset_url",
    token: "{{reset_url}}",
    label: "Password reset URL",
    group: "Password Reset",
    description: "First-party single-use /reset-password link (Password reset only).",
    allowedEvents: ["password_reset"],
    isLink: true,
    sampleValue: "https://preview.paystrax.example/reset-password?token=PREVIEW_ONLY_TOKEN",
  },
  {
    key: "reset_expiry_minutes",
    token: "{{reset_expiry_minutes}}",
    label: "Reset link expiry",
    group: "Password Reset",
    description: "Password reset link validity window (Password reset only).",
    allowedEvents: ["password_reset"],
    sampleValue: "30 minutes",
  },
  {
    key: "unsubscribe_url",
    token: "{{unsubscribe_url}}",
    label: "Campaign unsubscribe URL",
    group: "Campaign",
    description: "First-party opaque-token /unsubscribe link (Marketing campaigns only).",
    allowedEvents: ["marketing_campaign"],
    isLink: true,
    sampleValue: "https://preview.paystrax.example/unsubscribe?token=PREVIEW_UNSUBSCRIBE_TOKEN",
  },
] as const;

const PLACEHOLDER_BY_KEY = new Map<string, EmailPlaceholderDescriptor>(
  EMAIL_PLACEHOLDERS.map((p) => [p.key, p])
);

export type EmailBlockType =
  | "logo"
  | "heading"
  | "text"
  | "image"
  | "button"
  | "spacer"
  | "footer";

export type ButtonUrlType =
  | "verify_url"
  | "reset_url"
  | "dashboard_url"
  | "support_url"
  | "unsubscribe_url"
  | "custom_https";

export type EmailBlock =
  | {
      id: string;
      type: "logo";
      align: "left" | "center";
      tagline: string;
    }
  | {
      id: string;
      type: "heading";
      level: "h1" | "h2" | "h3";
      text: string;
      align: "left" | "center";
    }
  | {
      id: string;
      type: "text";
      text: string;
      tone: "body" | "muted" | "callout";
      align: "left" | "center";
    }
  | {
      id: string;
      type: "image";
      src: string;
      alt: string;
      caption: string;
      width: "full" | "medium";
    }
  | {
      id: string;
      type: "button";
      label: string;
      urlType: ButtonUrlType;
      customUrl: string;
      style: "primary" | "secondary";
      align: "left" | "center";
    }
  | {
      id: string;
      type: "spacer";
      size: "sm" | "md" | "lg";
    }
  | {
      id: string;
      type: "footer";
      text: string;
      showSupportDetails: boolean;
      includeUnsubscribeLink: boolean;
    };

export interface EmailTemplateValidation {
  validForPublish: boolean;
  errors: string[];
  warnings: string[];
  usedPlaceholders: string[];
  disallowedPlaceholders: string[];
  unknownPlaceholders: string[];
  missingRequiredPlaceholders: string[];
}

export interface CompiledEmailOutput {
  subject: string;
  preheader: string;
  html: string;
  text: string;
  templateId: TransactionalTemplateId;
}

const TOKEN_RE = /\{\{\s*([a-zA-Z0-9_.-]{1,64})\s*\}\}/g;

export function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function cleanInlineText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, max);
}

function cleanMultilineText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/\r\n/g, "\n")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .trim()
    .slice(0, max);
}

export function isSafeHttpsUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 500) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function isSafeImageSrc(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true; // optional until filled
  if (trimmed.length > 500) return false;
  if (/^\/api\/brand\/assets\/[a-zA-Z0-9_-]{4,80}$/.test(trimmed)) return true;
  if (isSafeHttpsUrl(trimmed)) {
    const lower = trimmed.toLowerCase();
    if (lower.endsWith(".svg") || lower.includes(".svg?")) return false;
    return true;
  }
  return false;
}

export function normalizeEventKey(value: unknown): EmailEventKey {
  const raw = typeof value === "string" ? value.trim() : "";
  const allowed: readonly EmailEventKey[] = [
    "",
    "signup_verification",
    "password_reset",
    "password_changed",
    "merchant_welcome",
    "marketing_campaign",
  ];
  return (allowed as readonly string[]).includes(raw) ? (raw as EmailEventKey) : "";
}

export function categoryForEvent(eventKey: EmailEventKey, fallback: EmailTemplateCategory = "transactional"): EmailTemplateCategory {
  if (eventKey === "marketing_campaign") return "marketing";
  if (eventKey === "") return fallback;
  return "transactional";
}

export function sanitizeEmailBlocks(input: unknown): EmailBlock[] {
  if (!Array.isArray(input)) {
    throw new Error("Template blocks must be an array.");
  }
  if (input.length === 0) {
    throw new Error("Add at least one block to the email template.");
  }
  if (input.length > 30) {
    throw new Error("Email templates support up to 30 blocks.");
  }

  const seenIds = new Set<string>();
  return input.map((raw, index): EmailBlock => {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      throw new Error(`Block #${index + 1} is invalid.`);
    }
    const rec = raw as Record<string, unknown>;
    const rawId = cleanInlineText(rec.id, 48).replace(/[^a-zA-Z0-9_-]/g, "");
    let id = rawId || `blk-${index + 1}`;
    while (seenIds.has(id)) id = `${id}-${index + 1}`;
    seenIds.add(id);

    const type = String(rec.type || "");
    const align: "left" | "center" = rec.align === "center" ? "center" : "left";

    switch (type) {
      case "logo":
        return {
          id,
          type: "logo",
          align,
          tagline: cleanInlineText(rec.tagline, 80),
        };
      case "heading": {
        const level = rec.level === "h2" || rec.level === "h3" ? rec.level : "h1";
        return {
          id,
          type: "heading",
          level,
          text: cleanInlineText(rec.text, 220),
          align,
        };
      }
      case "text": {
        const tone = rec.tone === "muted" || rec.tone === "callout" ? rec.tone : "body";
        return {
          id,
          type: "text",
          text: cleanMultilineText(rec.text, 2400),
          tone,
          align,
        };
      }
      case "image": {
        const src = cleanInlineText(rec.src, 500);
        if (src && !isSafeImageSrc(src)) {
          throw new Error(
            `Image block #${index + 1} must use a valid HTTPS raster image URL or uploaded brand asset (/api/brand/assets/...).`
          );
        }
        return {
          id,
          type: "image",
          src,
          alt: cleanInlineText(rec.alt, 160),
          caption: cleanInlineText(rec.caption, 200),
          width: rec.width === "medium" ? "medium" : "full",
        };
      }
      case "button": {
        const allowedUrlTypes: readonly ButtonUrlType[] = [
          "verify_url",
          "reset_url",
          "dashboard_url",
          "support_url",
          "unsubscribe_url",
          "custom_https",
        ];
        const urlType = (allowedUrlTypes as readonly string[]).includes(String(rec.urlType))
          ? (rec.urlType as ButtonUrlType)
          : "dashboard_url";
        const customUrl = urlType === "custom_https" ? cleanInlineText(rec.customUrl, 500) : "";
        if (urlType === "custom_https" && customUrl && !isSafeHttpsUrl(customUrl)) {
          throw new Error(`Button block #${index + 1} custom link must start with https://.`);
        }
        return {
          id,
          type: "button",
          label: cleanInlineText(rec.label, 80) || "Continue",
          urlType,
          customUrl,
          style: rec.style === "secondary" ? "secondary" : "primary",
          align,
        };
      }
      case "spacer": {
        const size = rec.size === "sm" || rec.size === "lg" ? rec.size : "md";
        return { id, type: "spacer", size };
      }
      case "footer":
        return {
          id,
          type: "footer",
          text: cleanMultilineText(rec.text, 600),
          showSupportDetails: rec.showSupportDetails !== false,
          includeUnsubscribeLink: rec.includeUnsubscribeLink === true,
        };
      default:
        throw new Error(`Block #${index + 1} has an unsupported type.`);
    }
  });
}

function collectTokensFromString(text: string, out: Set<string>) {
  if (!text) return;
  for (const match of text.matchAll(TOKEN_RE)) {
    if (match[1]) out.add(match[1]);
  }
}

export function extractTemplatePlaceholders(params: {
  subject: string;
  preheader: string;
  blocks: EmailBlock[];
}): string[] {
  const found = new Set<string>();
  collectTokensFromString(params.subject, found);
  collectTokensFromString(params.preheader, found);

  for (const block of params.blocks) {
    switch (block.type) {
      case "logo":
        collectTokensFromString(block.tagline, found);
        break;
      case "heading":
        collectTokensFromString(block.text, found);
        break;
      case "text":
        collectTokensFromString(block.text, found);
        break;
      case "image":
        collectTokensFromString(block.alt, found);
        collectTokensFromString(block.caption, found);
        break;
      case "button":
        collectTokensFromString(block.label, found);
        if (block.urlType !== "custom_https") {
          found.add(block.urlType);
        }
        break;
      case "footer":
        collectTokensFromString(block.text, found);
        if (block.includeUnsubscribeLink) {
          found.add("unsubscribe_url");
        }
        break;
      case "spacer":
        break;
    }
  }
  return Array.from(found);
}

export function isPlaceholderAllowedForEvent(
  placeholderKey: string,
  eventKey: EmailEventKey,
  category: EmailTemplateCategory
): boolean {
  const desc = PLACEHOLDER_BY_KEY.get(placeholderKey);
  if (!desc) return false;
  if (desc.allowedEvents === "all") return true;
  if (!eventKey) {
    // Unassigned templates may NEVER use OTP or reset security variables; marketing unassigned may preview unsubscribe_url
    if (placeholderKey === "unsubscribe_url" && category === "marketing") return true;
    return false;
  }
  return desc.allowedEvents.includes(eventKey);
}

export function validateEmailTemplateDraft(params: {
  subject: string;
  preheader: string;
  blocks: EmailBlock[];
  eventKey: EmailEventKey;
  category: EmailTemplateCategory;
}): EmailTemplateValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  const subject = params.subject.trim();
  const preheader = params.preheader.trim();

  if (!subject) errors.push("Subject line is required.");
  if (subject.length > 160) errors.push("Subject line must be 160 characters or fewer.");
  if (preheader.length > 200) errors.push("Preheader must be 200 characters or fewer.");
  if (!params.blocks.length) errors.push("Add at least one content block.");

  const usedPlaceholders = extractTemplatePlaceholders({
    subject,
    preheader,
    blocks: params.blocks,
  });

  const unknownPlaceholders: string[] = [];
  const disallowedPlaceholders: string[] = [];

  for (const key of usedPlaceholders) {
    const desc = PLACEHOLDER_BY_KEY.get(key);
    if (!desc) {
      unknownPlaceholders.push(key);
      errors.push(`Unknown placeholder "{{${key}}}". Use only allowlisted placeholders from the palette.`);
      continue;
    }
    if (!isPlaceholderAllowedForEvent(key, params.eventKey, params.category)) {
      disallowedPlaceholders.push(key);
      const targetLabel = params.eventKey || "unassigned template";
      errors.push(
        `Placeholder "{{${key}}}" is not allowed for ${targetLabel} (restricted to ${
          Array.isArray(desc.allowedEvents) ? desc.allowedEvents.join(", ") : "all"
        }).`
      );
    }
  }

  for (const [idx, block] of params.blocks.entries()) {
    if (block.type === "button" && block.urlType === "custom_https" && !isSafeHttpsUrl(block.customUrl)) {
      errors.push(`Button block #${idx + 1} requires a valid https:// URL.`);
    }
    if (block.type === "image" && block.src && !isSafeImageSrc(block.src)) {
      errors.push(`Image block #${idx + 1} must use a safe HTTPS image URL or brand asset.`);
    }
    if (block.type === "image" && block.src && !block.alt.trim()) {
      warnings.push(`Image block #${idx + 1} should include descriptive alt text.`);
    }
  }

  const eventMeta = EMAIL_EVENTS.find((e) => e.key === params.eventKey);
  const missingRequiredPlaceholders: string[] = [];
  if (eventMeta) {
    for (const reqKey of eventMeta.requiredPlaceholders) {
      if (!usedPlaceholders.includes(reqKey)) {
        missingRequiredPlaceholders.push(reqKey);
        errors.push(
          `Publishing for "${eventMeta.label}" requires placeholder "{{${reqKey}}}".`
        );
      }
    }
  }

  if (params.category === "marketing" && !usedPlaceholders.includes("unsubscribe_url")) {
    if (!missingRequiredPlaceholders.includes("unsubscribe_url")) {
      missingRequiredPlaceholders.push("unsubscribe_url");
      errors.push('Marketing templates require "{{unsubscribe_url}}" or a Footer block with the unsubscribe link enabled.');
    }
  }

  if (!params.blocks.some((b) => b.type === "footer")) {
    warnings.push("Consider including a Footer block with brand support details.");
  }

  return {
    validForPublish: errors.length === 0,
    errors,
    warnings,
    usedPlaceholders,
    disallowedPlaceholders,
    unknownPlaceholders,
    missingRequiredPlaceholders,
  };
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

function resolveSupportEmail(): string {
  const replyTo = (process.env.CIRCUSPAY_MAIL_REPLY_TO || "").trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(replyTo)) return replyTo;
  return "support@paystrax.invalid";
}

export function buildFakePreviewVariables(brand: BrandConfig): Record<EmailPlaceholderKey, string> {
  const supportPhone = /^\+[1-9]\d{7,14}$/.test(brand.supportPhone)
    ? brand.supportPhone
    : "+44 20 0000 0000";
  const supportUrl = /^https:\/\//i.test(brand.contactUrl)
    ? brand.contactUrl
    : "https://preview.paystrax.example/merchant-review";
  return {
    merchant_name: "Alex Rivera",
    merchant_email: "alex.rivera@example.invalid",
    company_name: "Northwind Commerce Ltd",
    brand_name: brand.name || "PayStrax",
    support_email: "support@paystrax.invalid",
    support_phone: supportPhone,
    support_url: supportUrl,
    dashboard_url: "https://preview.paystrax.example/dashboard",
    otp_code: "482910",
    otp_expiry_minutes: "10 minutes",
    verify_url: "https://preview.paystrax.example/verify-email?email=alex.rivera%40example.invalid",
    reset_url: "https://preview.paystrax.example/reset-password?token=PREVIEW_ONLY_TOKEN",
    reset_expiry_minutes: "30 minutes",
    unsubscribe_url: "https://preview.paystrax.example/unsubscribe?token=PREVIEW_UNSUBSCRIBE_TOKEN",
  };
}

export function buildRuntimeCommonVariables(params: {
  brand: BrandConfig;
  origin?: string;
  merchantName?: string;
  merchantEmail?: string;
  companyName?: string;
}): Partial<Record<EmailPlaceholderKey, string>> {
  const baseOrigin = safeOrigin(params.origin);
  const supportPhone = /^\+[1-9]\d{7,14}$/.test(params.brand.supportPhone)
    ? params.brand.supportPhone
    : "";
  const supportUrl = /^https:\/\//i.test(params.brand.contactUrl)
    ? params.brand.contactUrl
    : `${baseOrigin}/merchant-review`;
  return {
    merchant_name: (params.merchantName || params.companyName || "Merchant").trim(),
    merchant_email: (params.merchantEmail || "").trim().toLowerCase(),
    company_name: (params.companyName || "Merchant").trim(),
    brand_name: params.brand.name || "PayStrax",
    support_email: resolveSupportEmail(),
    support_phone: supportPhone || "Available via support portal",
    support_url: supportUrl,
    dashboard_url: `${baseOrigin}/dashboard`,
  };
}

function substitutePlain(
  template: string,
  values: Partial<Record<EmailPlaceholderKey, string>>,
  eventKey: EmailEventKey,
  category: EmailTemplateCategory
): string {
  return template.replace(TOKEN_RE, (_full, rawKey: string) => {
    if (!isPlaceholderAllowedForEvent(rawKey, eventKey, category)) {
      return "";
    }
    const val = values[rawKey as EmailPlaceholderKey];
    return typeof val === "string" ? val : "";
  });
}

function substituteEscapedHtml(
  template: string,
  values: Partial<Record<EmailPlaceholderKey, string>>,
  eventKey: EmailEventKey,
  category: EmailTemplateCategory,
  preserveLineBreaks = false
): string {
  const replaced = substitutePlain(template, values, eventKey, category);
  const escaped = escapeHtml(replaced);
  return preserveLineBreaks ? escaped.replace(/\n/g, "<br />") : escaped;
}

function resolveButtonHref(
  block: Extract<EmailBlock, { type: "button" }>,
  values: Partial<Record<EmailPlaceholderKey, string>>,
  eventKey: EmailEventKey,
  category: EmailTemplateCategory
): string {
  if (block.urlType === "custom_https") {
    return isSafeHttpsUrl(block.customUrl) ? block.customUrl : "";
  }
  if (!isPlaceholderAllowedForEvent(block.urlType, eventKey, category)) {
    return "";
  }
  const resolved = values[block.urlType] || "";
  try {
    const parsed = new URL(resolved);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    // invalid url blocked
  }
  return "";
}

function eventToTemplateId(eventKey: EmailEventKey, previewMode: boolean): TransactionalTemplateId {
  if (previewMode) return "template_preview";
  switch (eventKey) {
    case "signup_verification":
      return "email_verification_otp";
    case "password_reset":
      return "password_reset";
    case "password_changed":
      return "password_changed";
    case "merchant_welcome":
      return "merchant_welcome";
    default:
      return "template_preview";
  }
}

export function compileEmailTemplate(params: {
  brand: BrandConfig;
  subject: string;
  preheader: string;
  blocks: EmailBlock[];
  eventKey: EmailEventKey;
  category: EmailTemplateCategory;
  variables: Partial<Record<EmailPlaceholderKey, string>>;
  origin?: string;
  previewMode?: boolean;
}): CompiledEmailOutput {
  const { brand, blocks, eventKey, category, variables, origin, previewMode = false } = params;
  const baseOrigin = safeOrigin(origin);
  const subject = substitutePlain(params.subject, variables, eventKey, category).trim() || `${brand.name} notification`;
  const preheader = substitutePlain(params.preheader, variables, eventKey, category).trim();

  const htmlRows: string[] = [];
  const textLines: string[] = [];

  for (const block of blocks) {
    switch (block.type) {
      case "logo": {
        const logoSrc = brand.assets.emailLogo
          ? `${baseOrigin}${brand.assets.emailLogo}`
          : brand.assets.primaryLogo
            ? `${baseOrigin}${brand.assets.primaryLogo}`
            : "";
        const taglineHtml = block.tagline
          ? substituteEscapedHtml(block.tagline, variables, eventKey, category)
          : "";
        const taglineText = block.tagline
          ? substitutePlain(block.tagline, variables, eventKey, category)
          : "";
        htmlRows.push(`
          <tr>
            <td align="${block.align}" style="background-color:${brand.primary};padding:20px 28px;color:${brand.background};">
              ${renderEmailBrandIdentityHtml({ brand, logoSrc, align: block.align })}
              ${
                taglineHtml
                  ? `<div style="margin-top:8px;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#d6d3c9;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;">${taglineHtml}</div>`
                  : ""
              }
            </td>
          </tr>`);
        textLines.push(`${brand.name}${taglineText ? ` — ${taglineText}` : ""}`, "");
        break;
      }

      case "heading": {
        const sizeMap = { h1: "24px", h2: "19px", h3: "16px" } as const;
        const headingHtml = substituteEscapedHtml(block.text, variables, eventKey, category);
        const headingText = substitutePlain(block.text, variables, eventKey, category);
        htmlRows.push(`
          <tr>
            <td align="${block.align}" style="padding:22px 28px 8px 28px;">
              <${block.level} style="margin:0;font-size:${sizeMap[block.level]};line-height:1.25;letter-spacing:-0.02em;color:${brand.text};font-weight:700;">
                ${headingHtml}
              </${block.level}>
            </td>
          </tr>`);
        if (headingText) textLines.push(headingText, "");
        break;
      }

      case "text": {
        const bodyHtml = substituteEscapedHtml(block.text, variables, eventKey, category, true);
        const bodyText = substitutePlain(block.text, variables, eventKey, category);
        if (block.tone === "callout") {
          htmlRows.push(`
            <tr>
              <td align="${block.align}" style="padding:10px 28px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td align="${block.align}" style="padding:16px 18px;background-color:${brand.background};border:1px solid ${brand.border};border-radius:8px;font-size:16px;line-height:1.55;font-weight:600;color:${brand.primary};font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;">
                      ${bodyHtml}
                    </td>
                  </tr>
                </table>
              </td>
            </tr>`);
        } else {
          const color = block.tone === "muted" ? "#5b5851" : brand.text;
          const fontSize = block.tone === "muted" ? "13px" : "15px";
          htmlRows.push(`
            <tr>
              <td align="${block.align}" style="padding:8px 28px;font-size:${fontSize};line-height:1.6;color:${color};">
                ${bodyHtml}
              </td>
            </tr>`);
        }
        if (bodyText) textLines.push(bodyText, "");
        break;
      }

      case "image": {
        if (!block.src) break;
        const resolvedSrc = block.src.startsWith("/") ? `${baseOrigin}${block.src}` : block.src;
        const altHtml = substituteEscapedHtml(block.alt || brand.name, variables, eventKey, category);
        const captionHtml = block.caption
          ? substituteEscapedHtml(block.caption, variables, eventKey, category)
          : "";
        const maxW = block.width === "medium" ? "360px" : "100%";
        htmlRows.push(`
          <tr>
            <td align="center" style="padding:12px 28px;">
              <img src="${escapeHtml(resolvedSrc)}" alt="${altHtml}" style="display:block;width:100%;max-width:${maxW};height:auto;border:1px solid ${brand.border};border-radius:6px;" />
              ${
                captionHtml
                  ? `<p style="margin:6px 0 0 0;font-size:12px;color:#5b5851;line-height:1.45;">${captionHtml}</p>`
                  : ""
              }
            </td>
          </tr>`);
        if (block.caption) {
          textLines.push(substitutePlain(block.caption, variables, eventKey, category), "");
        }
        break;
      }

      case "button": {
        const href = resolveButtonHref(block, variables, eventKey, category);
        const labelHtml = substituteEscapedHtml(block.label, variables, eventKey, category);
        const labelText = substitutePlain(block.label, variables, eventKey, category);
        const bg = block.style === "secondary" ? brand.background : brand.primary;
        const fg = block.style === "secondary" ? brand.text : brand.background;
        const border = block.style === "secondary" ? `1px solid ${brand.border}` : "0";
        if (href) {
          htmlRows.push(`
            <tr>
              <td align="${block.align}" style="padding:14px 28px;">
                <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td style="border-radius:6px;background-color:${bg};border:${border};">
                      <a href="${escapeHtml(href)}" style="display:inline-block;padding:12px 22px;font-size:14px;font-weight:600;color:${fg};text-decoration:none;">
                        ${labelHtml}
                      </a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>`);
          textLines.push(`${labelText}: ${href}`, "");
        }
        break;
      }

      case "spacer": {
        const px = block.size === "sm" ? 10 : block.size === "lg" ? 30 : 20;
        htmlRows.push(`<tr><td style="height:${px}px;line-height:${px}px;font-size:1px;">&nbsp;</td></tr>`);
        break;
      }

      case "footer": {
        const footerBody = block.text
          ? substituteEscapedHtml(block.text, variables, eventKey, category, true)
          : escapeHtml(brand.emailFooter || brand.footer);
        const footerPlain = block.text
          ? substitutePlain(block.text, variables, eventKey, category)
          : brand.emailFooter || brand.footer;
        const supportBits: string[] = [];
        const supportTextBits: string[] = [];
        if (block.showSupportDetails) {
          if (variables.support_phone && !/available via/i.test(variables.support_phone)) {
            supportBits.push(escapeHtml(variables.support_phone));
            supportTextBits.push(variables.support_phone);
          }
          if (variables.support_url) {
            supportBits.push(
              `<a href="${escapeHtml(variables.support_url)}" style="color:${brand.secondary};text-decoration:underline;">Support</a>`
            );
            supportTextBits.push(`Support: ${variables.support_url}`);
          }
        }
        const unsubUrl =
          block.includeUnsubscribeLink &&
          isPlaceholderAllowedForEvent("unsubscribe_url", eventKey, category)
            ? variables.unsubscribe_url || ""
            : "";

        htmlRows.push(`
          <tr>
            <td style="padding:18px 28px 22px 28px;border-top:1px solid ${brand.border};background-color:${brand.background};font-size:12px;line-height:1.55;color:#55534b;">
              <p style="margin:0 0 6px 0;"><strong>${escapeHtml(brand.name)}</strong>${brand.legalName ? ` — ${escapeHtml(brand.legalName)}` : ""}</p>
              <p style="margin:0 0 8px 0;">${footerBody}</p>
              ${supportBits.length ? `<p style="margin:0 0 6px 0;">Need help? ${supportBits.join(" &middot; ")}</p>` : ""}
              ${
                unsubUrl
                  ? `<p style="margin:6px 0 0 0;"><a href="${escapeHtml(unsubUrl)}" style="color:${brand.secondary};text-decoration:underline;">Unsubscribe from marketing emails</a></p>`
                  : ""
              }
            </td>
          </tr>`);
        textLines.push("---", footerPlain);
        if (supportTextBits.length) textLines.push(supportTextBits.join(" | "));
        if (unsubUrl) textLines.push(`Unsubscribe: ${unsubUrl}`);
        break;
      }
    }
  }

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:${brand.background};color:${brand.text};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${brand.background};padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background-color:${brand.surface};border:1px solid ${brand.border};border-radius:10px;overflow:hidden;">
          ${htmlRows.join("\n")}
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return {
    templateId: eventToTemplateId(eventKey, previewMode),
    subject,
    preheader,
    html,
    text: textLines.join("\n").replace(/\n{3,}/g, "\n\n").trim(),
  };
}

export function buildStarterTemplate(eventKey: EmailEventKey): {
  subject: string;
  preheader: string;
  category: EmailTemplateCategory;
  blocks: EmailBlock[];
} {
  switch (eventKey) {
    case "signup_verification":
      return {
        category: "transactional",
        subject: "{{brand_name}} verification code: {{otp_code}}",
        preheader: "Use code {{otp_code}} within {{otp_expiry_minutes}} to verify your work email.",
        blocks: [
          { id: "blk-logo", type: "logo", align: "left", tagline: "Merchant Security" },
          { id: "blk-head", type: "heading", level: "h1", text: "Confirm your work email", align: "left" },
          {
            id: "blk-intro",
            type: "text",
            text: "Hello {{company_name}},\n\nEnter the 6-digit single-use verification code below to confirm {{merchant_email}} for your {{brand_name}} merchant portal.",
            tone: "body",
            align: "left",
          },
          { id: "blk-code", type: "text", text: "Verification code: {{otp_code}}", tone: "callout", align: "center" },
          {
            id: "blk-exp",
            type: "text",
            text: "This code expires in {{otp_expiry_minutes}} and can be used once. Never share verification codes with anyone.",
            tone: "muted",
            align: "left",
          },
          {
            id: "blk-cta",
            type: "button",
            label: "Open verification page",
            urlType: "verify_url",
            customUrl: "",
            style: "primary",
            align: "left",
          },
          { id: "blk-sp", type: "spacer", size: "sm" },
          {
            id: "blk-foot",
            type: "footer",
            text: "If you did not request a {{brand_name}} account, you can safely ignore this email.",
            showSupportDetails: true,
            includeUnsubscribeLink: false,
          },
        ],
      };

    case "password_reset":
      return {
        category: "transactional",
        subject: "Reset your {{brand_name}} merchant password",
        preheader: "Single-use password reset link valid for {{reset_expiry_minutes}}.",
        blocks: [
          { id: "blk-logo", type: "logo", align: "left", tagline: "Password Recovery" },
          { id: "blk-head", type: "heading", level: "h1", text: "Reset your merchant password", align: "left" },
          {
            id: "blk-intro",
            type: "text",
            text: "Hello {{company_name}},\n\nUse the button below to choose a new password for {{merchant_email}}. This link is single-use and expires in {{reset_expiry_minutes}}.",
            tone: "body",
            align: "left",
          },
          {
            id: "blk-cta",
            type: "button",
            label: "Reset password",
            urlType: "reset_url",
            customUrl: "",
            style: "primary",
            align: "left",
          },
          {
            id: "blk-note",
            type: "text",
            text: "Direct link: {{reset_url}}\n\nCompleting a reset immediately signs out all active merchant sessions.",
            tone: "muted",
            align: "left",
          },
          {
            id: "blk-foot",
            type: "footer",
            text: "If you did not request a password reset, no changes have been made to your account.",
            showSupportDetails: true,
            includeUnsubscribeLink: false,
          },
        ],
      };

    case "password_changed":
      return {
        category: "transactional",
        subject: "Your {{brand_name}} password was updated",
        preheader: "Security confirmation for {{company_name}}.",
        blocks: [
          { id: "blk-logo", type: "logo", align: "left", tagline: "Security Confirmation" },
          { id: "blk-head", type: "heading", level: "h1", text: "Your password was changed", align: "left" },
          {
            id: "blk-intro",
            type: "text",
            text: "Hello {{company_name}},\n\nThe password for {{merchant_email}} was updated and prior active sessions were signed out.",
            tone: "body",
            align: "left",
          },
          {
            id: "blk-cta",
            type: "button",
            label: "Open merchant portal",
            urlType: "dashboard_url",
            customUrl: "",
            style: "primary",
            align: "left",
          },
          {
            id: "blk-foot",
            type: "footer",
            text: "Did not authorize this change? Contact {{brand_name}} operations immediately.",
            showSupportDetails: true,
            includeUnsubscribeLink: false,
          },
        ],
      };

    case "merchant_welcome":
      return {
        category: "transactional",
        subject: "Welcome to {{brand_name}}, {{company_name}}",
        preheader: "Your verified merchant portal account is ready.",
        blocks: [
          { id: "blk-logo", type: "logo", align: "left", tagline: "Merchant Portal" },
          { id: "blk-head", type: "heading", level: "h1", text: "Welcome to {{brand_name}}", align: "left" },
          {
            id: "blk-intro",
            type: "text",
            text: "Hello {{merchant_name}},\n\nYour work email ({{merchant_email}}) is verified and your {{company_name}} portal account is active. You can contact merchant operations and manage password security from your account.",
            tone: "body",
            align: "left",
          },
          {
            id: "blk-cta",
            type: "button",
            label: "Go to merchant portal",
            urlType: "dashboard_url",
            customUrl: "",
            style: "primary",
            align: "left",
          },
          {
            id: "blk-foot",
            type: "footer",
            text: "Live payment processing, settlements, and payouts remain unavailable until underwriting approval and provider onboarding.",
            showSupportDetails: true,
            includeUnsubscribeLink: false,
          },
        ],
      };

    case "marketing_campaign":
      return {
        category: "marketing",
        subject: "{{brand_name}} merchant update for {{company_name}}",
        preheader: "Verified product and onboarding updates from {{brand_name}}.",
        blocks: [
          { id: "blk-logo", type: "logo", align: "left", tagline: "Product Update" },
          { id: "blk-head", type: "heading", level: "h1", text: "Latest updates from {{brand_name}}", align: "left" },
          {
            id: "blk-intro",
            type: "text",
            text: "Hello {{company_name}},\n\nHere is your optional product and compliance update for explicitly opted-in merchants.",
            tone: "body",
            align: "left",
          },
          {
            id: "blk-cta",
            type: "button",
            label: "Visit merchant portal",
            urlType: "dashboard_url",
            customUrl: "",
            style: "primary",
            align: "left",
          },
          { id: "blk-sp", type: "spacer", size: "sm" },
          {
            id: "blk-foot",
            type: "footer",
            text: "You are receiving this email because you explicitly opted in to {{brand_name}} marketing updates.",
            showSupportDetails: true,
            includeUnsubscribeLink: true,
          },
        ],
      };

    default:
      return {
        category: "transactional",
        subject: "{{brand_name}} update",
        preheader: "Draft email template (event unassigned).",
        blocks: [
          { id: "blk-logo", type: "logo", align: "left", tagline: "PayStrax" },
          { id: "blk-head", type: "heading", level: "h1", text: "Hello {{company_name}}", align: "left" },
          {
            id: "blk-intro",
            type: "text",
            text: "Draft content for {{merchant_name}}. Assign a send event before publishing.",
            tone: "body",
            align: "left",
          },
          {
            id: "blk-foot",
            type: "footer",
            text: "Sent by {{brand_name}}.",
            showSupportDetails: true,
            includeUnsubscribeLink: false,
          },
        ],
      };
  }
}
