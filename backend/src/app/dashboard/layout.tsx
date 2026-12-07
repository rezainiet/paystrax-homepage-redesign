import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { currentMerchant } from "@/lib/merchant/server";
import { getPublishedBrand } from "@/lib/admin/store";
import { DashboardShell } from "@/components/platform/dashboard-shell";
import "./dashboard.css";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await currentMerchant();
  if (!user) return children;
  if (!user.emailVerifiedAt) redirect("/verify-email");
  const brand = getPublishedBrand();
  const merchant = {
    company: user.company,
    email: user.email,
    emailVerified: Boolean(user.emailVerifiedAt),
    businessVerified: Boolean(user.businessVerifiedAt),
    applicationStatus: user.applicationStatus || null,
    applicationReference: user.applicationReference || null,
    apiKeyCreationEnabled: Boolean(user.apiKeyCreationEnabled),
    telegramUrl: brand.contactUrl || "",
    supportEmail: brand.supportEmail || "",
  };

  return <DashboardShell key={user.id} merchant={merchant} advisorEnabled={getPublishedBrand().advisorEnabled}>
    {children}
  </DashboardShell>;
}
