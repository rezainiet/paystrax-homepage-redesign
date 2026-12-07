import { notFound, redirect } from "next/navigation";
import { MerchantDashboard } from "@/components/platform/merchant-dashboard";
import { sections, type DashboardSection } from "@/components/platform/dashboard-sections";

export default async function DashboardPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (section === "overview") redirect("/dashboard");
  if (!Object.hasOwn(sections, section)) notFound();
  return <MerchantDashboard page={section as DashboardSection} />;
}
