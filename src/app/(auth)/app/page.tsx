import type { Metadata } from "next";
import { BRAND } from "@/config/brand";
import { MerchantDashboardView } from "@/components/auth/MerchantDashboardView";

export const metadata: Metadata = {
  title: `Merchant Dashboard | ${BRAND.name}`,
  description: `${BRAND.name} merchant workspace, settlements, and API key permissions.`,
};

export default function MerchantDashboardPage() {
  return <MerchantDashboardView />;
}
