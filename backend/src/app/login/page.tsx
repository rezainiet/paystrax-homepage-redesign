import { redirect } from "next/navigation";
import { AuthPage } from "@/components/platform/auth-page";
import { merchantDestination } from "@/lib/merchant/destination";
import { currentMerchant } from "@/lib/merchant/server";

export const metadata = { title: "Merchant sign-in" };

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const destination = merchantDestination((await searchParams).next);
  const merchant = await currentMerchant();
  if (merchant) redirect(merchant.emailVerifiedAt ? destination : destination.startsWith("/verify-email?") ? destination : "/verify-email");
  if (process.env.CIRCUSPAY_UNIFIED_LOGIN !== "false") {
    redirect("/app/login/?" + new URLSearchParams({ next: destination }));
  }
  return <AuthPage flow="login" destination={destination} />;
}
