import type { Metadata } from "next";
import { BRAND } from "@/config/brand";
import { MerchantApplicationView } from "@/components/auth/MerchantApplicationView";

export const metadata: Metadata = {
  title: `Merchant application | ${BRAND.name}`,
  description: "Submit a merchant application and create a PayStrax account.",
};

export default function ApplyPage() {
  return <MerchantApplicationView />;
}
