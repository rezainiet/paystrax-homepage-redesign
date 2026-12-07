import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/admin/auth";
import { adminState } from "@/lib/admin/store";
import { CircusPayHomepage } from "@/components/marketing/CircusPayHomepage";

export const dynamic = "force-dynamic";
export default async function BrandPreview() {
  if (!await getAdmin()) redirect("/admin/login");
  return <CircusPayHomepage brand={adminState().draft} preview />;
}
