import { after } from "next/server";
import { redirect } from "next/navigation";
import { currentMerchant } from "@/lib/merchant/server";
import { getPublishedBrand } from "@/lib/admin/store";
import { listSandboxCredentials } from "@/lib/merchant/developer-store.mjs";
import { listTickets } from "@/lib/merchant/store.mjs";
import { triggerMerchantWelcomeOnceNonBlocking } from "@/lib/mail/event-dispatch";
import { DashboardContent } from "./dashboard-content";
import type { DashboardSection } from "./dashboard-sections";

export async function MerchantDashboard({ page }: { page: DashboardSection }) {
  const user = await currentMerchant();
  if (!user) {
    const next = page === "overview" ? "/dashboard" : "/dashboard/" + page;
    redirect("/app/login/?" + new URLSearchParams({ next }));
  }
  if (!user.emailVerifiedAt) redirect("/verify-email");
  const brand = getPublishedBrand();
  const merchant = {
    email: user.email,
    company: user.company,
    emailVerified: Boolean(user.emailVerifiedAt),
    businessVerified: Boolean(user.businessVerifiedAt),
    applicationStatus: user.applicationStatus || null,
    applicationReference: user.applicationReference || null,
    apiKeyCreationEnabled: Boolean(user.apiKeyCreationEnabled),
    telegramUrl: brand.contactUrl || "",
    supportEmail: brand.supportEmail || "",
  };
  if (merchant.emailVerified && page === "overview") {
    after(async () => {
      await triggerMerchantWelcomeOnceNonBlocking({
        merchantId: user.id, email: user.email, company: user.company, origin: process.env.CIRCUSPAY_ORIGIN,
      });
    });
  }
  const tickets = merchant.emailVerified && page === "support" ? listTickets(user.id) : [];

  const credentials = merchant.emailVerified && (page === "developers" || page === "overview") ? listSandboxCredentials(user.id) : [];
  return <DashboardContent key={page} page={page} merchant={merchant} tickets={tickets} credentials={credentials} />;
}
