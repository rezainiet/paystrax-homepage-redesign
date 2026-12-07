import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedBrand } from "@/lib/admin/store";
import { HomepagePreview } from "./preview";
import "./preview.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Homepage preview",
  robots: { index: false, follow: false },
};

export default function PaynexusPreviewPage() {
  if (process.env.CIRCUSPAY_ENABLE_HOMEPAGE_PREVIEW !== "true") notFound();

  return <HomepagePreview brand={getPublishedBrand()} />;
}
