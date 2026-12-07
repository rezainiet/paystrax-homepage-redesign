import { redirect } from "next/navigation";
import { currentMerchant } from "@/lib/merchant/server";

export const metadata = { title: "Create merchant account" };

export default async function Register() {
  const merchant = await currentMerchant();
  if (merchant) redirect(merchant.emailVerifiedAt ? "/dashboard" : "/verify-email");
  redirect("/app/apply/");
}
