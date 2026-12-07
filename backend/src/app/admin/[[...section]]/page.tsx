import { notFound, redirect } from "next/navigation";
import { getAdmin } from "@/lib/admin/auth";
import { getAdvisorConfig } from "@/lib/ai/provider";
import { getRateLimitConfig } from "@/lib/ai/security";
import { getMailTransportStatus } from "@/lib/mail/transport";
import { Operations } from "@/components/admin/Operations";
import { modules } from "@/components/admin/catalog";
export const dynamic = "force-dynamic";
export default async function AdminPage({params}: {params: Promise<{section?:string[]}>}) {
  const user = await getAdmin();
  if (!user) redirect("/admin/login");
  const path = (await params).section || [];
  const section = path[0] || "overview";
  if (path.length > 1 || !modules.some(item => item.id === section)) notFound();
  const advisor = getAdvisorConfig();
  const mail = getMailTransportStatus();
  return <Operations section={section} user={{email:user.email, role:user.role}} advisorMode={advisor.enabled ? advisor.mode : "paused"} advisorModel={advisor.model} mailTransport={mail.configured ? mail.transport : "unconfigured"} rate={getRateLimitConfig().maxRequests}/>;
}
