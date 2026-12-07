const sections = new Set(["payments", "accounts", "methods", "payouts", "checkout", "verification", "analytics", "developers", "settings", "support"]);

export function merchantDestination(value: string | string[] | undefined): string {
  if (typeof value !== "string") return "/dashboard";
  if (/^\/dashboard\/[a-z]+$/.test(value) && sections.has(value.slice(11))) return value;
  if (value.startsWith("/verify-email?") && !/[\\\r\n]/.test(value)) return value;
  return "/dashboard";
}

export function verificationPath(email: string) {
  return "/verify-email?" + new URLSearchParams({ email });
}
