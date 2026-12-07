const configuredApiUrl = process.env.NEXT_PUBLIC_PAYSTRAX_API_URL?.trim() || "";

export const AUTH_CONFIG = {
  apiBaseUrl: configuredApiUrl.replace(/\/+$/, ""),
  routes: {
    login: "/api/merchant/login",
    application: "/api/applications",
    verifyEmail: "/api/merchant/verify-email",
    resendVerification: "/api/merchant/resend-verification",
    forgotPassword: "/api/merchant/forgot-password",
    resetPassword: "/api/merchant/reset-password",
    changePassword: "/api/merchant/change-password",
    logout: "/api/merchant/logout",
    me: "/api/merchant/me",
    generateApiKey: "/api/merchant/generate-api-key",
    revokeCredential: "/api/merchant/revoke-credential",
  },
  dashboardPath: "/dashboard",
  verifyEmailPath: "/verify-email",
  loginPath: "/app/login/",
  applyPath: "/app/apply/",
} as const;

export function isBackendConfigured(): boolean {
  return configuredApiUrl.length > 0;
}

/**
 * Resolve `next` against `currentOrigin` and allow only `/dashboard` or its subroutes.
 * Any external, protocol-relative, invalid, or non-dashboard path falls back to `/dashboard`.
 */
export function resolveReturnDestination(
  rawNext: string | null | undefined,
  currentOrigin: string,
  defaultPath: string = AUTH_CONFIG.dashboardPath
): string {
  if (!rawNext || !currentOrigin) return defaultPath;
  try {
    const parsed = new URL(rawNext, currentOrigin);
    if (parsed.origin !== currentOrigin) return defaultPath;
    if (
      parsed.pathname === "/dashboard" ||
      parsed.pathname.startsWith("/dashboard/")
    ) {
      return `${parsed.pathname}${parsed.search}${parsed.hash}`;
    }
    return defaultPath;
  } catch {
    return defaultPath;
  }
}

export interface MerchantSession {
  id: string;
  email: string;
  company: string;
  emailVerified: boolean;
  /**
   * Default MUST be false until explicitly granted by an authorized admin.
   */
  apiKeyCreationEnabled: boolean;
}

export interface ApiKeySummary {
  id: string;
  kind: "api" | "webhook";
  label: string;
  endpoint?: string | null;
  suffix: string;
  created: string;
}
