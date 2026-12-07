import type { Metadata } from "next";
import { SitePageShell } from "@/components/SitePageShell";

export const metadata: Metadata = {
  title: "Terms of service | PayStrax",
  description: "Explore card payments, crypto, bank transfers, payment links and payment tools for complex commerce.",
};

const MAIN_HTML = "<main id=\"main-content\"><section class=\"page-hero light-section\"><div class=\"container\"><nav class=\"breadcrumbs\" aria-label=\"Breadcrumb\"><a href=\"/\">Home</a><span>/</span><span>Terms of service</span></nav><div class=\"page-heading-grid\"><div><p class=\"eyebrow\">PayStrax</p><h1>Terms of service</h1><p class=\"page-intro\">Request the current merchant terms from PayStrax.</p></div><img class=\"page-heading-art\" src=\"/design/hd/page-terms.webp\" alt=\"\" fetchpriority=\"high\"></div></div></section><section class=\"page-body\"><div class=\"container\"><article class=\"glass legal-copy\"><h2>Merchant terms</h2><p>Contact the PayStrax team for the current terms that apply to your business and payment setup. Review your written merchant agreement before using the service.</p><a class=\"button outline cyan\" href=\"/contact/\">Request merchant terms</a></article></div></section></main>";

export default function Page() {
  return <SitePageShell mainHtml={MAIN_HTML} />;
}
