import type { Metadata } from "next";
import "./operations.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Payment operations", robots: { index: false, follow: false } };
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
