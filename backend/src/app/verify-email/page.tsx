import { redirect } from "next/navigation";
import { AuthPage } from "@/components/platform/auth-page";
import { verificationPath } from "@/lib/merchant/destination";
import { currentMerchant } from "@/lib/merchant/server";

export const metadata = { title: "Verify email" };

export default async function VerifyEmail({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const queryEmail = (await searchParams).email;
  const user = await currentMerchant();
  const email = typeof queryEmail === "string" && queryEmail.length <= 254 ? queryEmail.trim().toLowerCase() : "";
  if (!user) {
    const query = new URLSearchParams({ next: email ? verificationPath(email) : "/dashboard" });
    redirect("/login?" + query);
  }
  if (email && email !== user.email) return <AuthPage flow="verify-email" accountMismatch />;
  if (user.emailVerifiedAt) redirect("/dashboard");
  return <AuthPage flow="verify-email" email={user.email} />;
}
