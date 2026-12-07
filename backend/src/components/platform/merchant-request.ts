type MerchantAction = "login" | "register" | "verify-email" | "resend-verification" | "forgot-password" | "reset-password" | "logout" | "support" | "change-password" | "generate-api-key" | "generate-webhook" | "revoke-credential";

export async function merchantRequest(action: MerchantAction, fields: Record<string, unknown>) {
  const response = await fetch("/api/merchant/" + action, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(fields),
  });
  const result: { ok?: boolean; authenticated?: boolean; message?: string; error?: string; id?: string; secret?: string } = await response.json();
  if (!response.ok) throw new Error(result.error || "Please try again.");
  return result;
}
