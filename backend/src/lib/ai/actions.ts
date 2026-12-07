import type { BrandConfig } from "@/lib/brand";
import type { AdvisorLanguage } from "./security";

/**
 * Strictly allowlisted server-resolved action IDs.
 * The AI model may NEVER emit arbitrary URLs; only typed action IDs from this
 * allowlist are resolved server-side into verified internal routes or published
 * brand contact destinations. Clicking an action navigates only on explicit user click.
 */
export const ALLOWED_ADVISOR_ACTION_IDS = [
  "contact_support",
  "open_register",
  "open_login",
  "open_verify_email",
  "open_forgot_password",
  "open_merchant_review",
  "open_privacy",
  "open_inquiry_drawer",
] as const;

export type AdvisorActionId = (typeof ALLOWED_ADVISOR_ACTION_IDS)[number];

export interface ResolvedAdvisorAction {
  id: AdvisorActionId;
  label: string;
  kind: "route" | "external" | "tel" | "drawer";
  href?: string;
  emphasis: "primary" | "secondary";
}

export function isAllowedActionId(value: unknown): value is AdvisorActionId {
  return (
    typeof value === "string" &&
    (ALLOWED_ADVISOR_ACTION_IDS as readonly string[]).includes(value)
  );
}

export function resolveAdvisorActions(params: {
  actionIds: readonly AdvisorActionId[];
  brand: BrandConfig;
  language: AdvisorLanguage;
  onHomePage?: boolean;
}): ResolvedAdvisorAction[] {
  const { actionIds, brand, language, onHomePage = true } = params;
  const bn = language === "bn";
  const unique = Array.from(new Set(actionIds.filter(isAllowedActionId))).slice(0, 3);
  const resolved: ResolvedAdvisorAction[] = [];

  const phone = /^\+[1-9]\d{7,14}$/.test(brand.supportPhone) ? brand.supportPhone : "";
  const contactUrl = /^https:\/\//i.test(brand.contactUrl) ? brand.contactUrl : "";

  for (let i = 0; i < unique.length; i++) {
    const id = unique[i];
    const emphasis: "primary" | "secondary" = i === 0 ? "primary" : "secondary";

    switch (id) {
      case "contact_support": {
        if (phone) {
          resolved.push({
            id,
            label: bn ? `সাপোর্টে কল করুন (${phone})` : `Call support (${phone})`,
            kind: "tel",
            href: `tel:${phone}`,
            emphasis,
          });
        } else if (contactUrl) {
          resolved.push({
            id,
            label: bn ? "সহায়তায় যোগাযোগ" : "Contact support",
            kind: "external",
            href: contactUrl,
            emphasis,
          });
        } else {
          resolved.push({
            id,
            label: bn ? "মার্চেন্ট সাইন-ইন / সহায়তা" : "Merchant support sign-in",
            kind: "route",
            href: "/login",
            emphasis,
          });
        }
        break;
      }
      case "open_register":
        resolved.push({
          id,
          label: bn ? "অ্যাকাউন্ট সাইন-আপ" : "Sign up",
          kind: "route",
          href: "/register",
          emphasis,
        });
        break;
      case "open_login":
        resolved.push({
          id,
          label: bn ? "মার্চেন্ট লগইন" : "Log in",
          kind: "route",
          href: "/login",
          emphasis,
        });
        break;
      case "open_verify_email":
        resolved.push({
          id,
          label: bn ? "কোড যাচাই / রিসেন্ড" : "Verify / resend code",
          kind: "route",
          href: "/verify-email",
          emphasis,
        });
        break;
      case "open_forgot_password":
        resolved.push({
          id,
          label: bn ? "পাসওয়ার্ড রিসেট" : "Reset password",
          kind: "route",
          href: "/forgot-password",
          emphasis,
        });
        break;
      case "open_merchant_review":
        resolved.push({
          id,
          label: bn ? "মার্চেন্ট রিভিউ গাইড" : "Merchant review guide",
          kind: "route",
          href: "/merchant-review",
          emphasis,
        });
        break;
      case "open_privacy":
        resolved.push({
          id,
          label: bn ? "তথ্য নিরাপত্তা ও প্রাইভেসি" : "Information handling",
          kind: "route",
          href: "/privacy",
          emphasis,
        });
        break;
      case "open_inquiry_drawer":
        if (onHomePage) {
          resolved.push({
            id,
            label: bn ? "মার্চেন্ট রিভিউ আবেদন" : "Request merchant review",
            kind: "drawer",
            emphasis,
          });
        } else {
          resolved.push({
            id: "open_merchant_review",
            label: bn ? "মার্চেন্ট রিভিউ গাইড" : "Merchant review guide",
            kind: "route",
            href: "/merchant-review",
            emphasis,
          });
        }
        break;
    }
  }

  return resolved;
}
