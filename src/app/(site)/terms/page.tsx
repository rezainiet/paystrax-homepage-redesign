import type { Metadata } from "next";
import { SitePageShell } from "@/components/SitePageShell";

export const metadata: Metadata = {
  title: "Terms of service | Paystrax",
  description: "Explore card payments, crypto, bank transfers, payment links and payment tools for complex commerce.",
};

const MAIN_HTML = "<main id=\"main-content\"><section class=\"page-hero light-section\"><div class=\"container\"><nav class=\"breadcrumbs\" aria-label=\"Breadcrumb\"><a href=\"/\">Home</a><span>/</span><span>Terms of service</span></nav><div class=\"page-heading-grid\"><div><p class=\"eyebrow\">Paystrax</p><h1>Terms of service</h1><p class=\"page-intro\">Use the authoritative Paystrax terms and your written merchant agreement.</p></div><img class=\"page-heading-art\" src=\"/design/hd/page-terms.webp\" alt=\"\" fetchpriority=\"high\"></div></div></section><section class=\"page-body\"><div class=\"container\"><article class=\"glass legal-copy\"><h2>Read the current terms</h2><p>This website does not replace the authoritative legal documents or the merchant agreement issued by Paystrax. Please read the current document on the official website before using its services.</p><a class=\"button outline cyan\" href=\"https://circus-pay.com/terms/\">Open official terms ↗</a><h3>About this website</h3><p>This is a frontend implementation of the supplied Paystrax visual reference. The checkout and risk panels are illustrations. The enquiry form runs in your browser and does not submit your data to a server. No analytics, advertising cookies or payment SDKs are installed in this build.</p><h3>Product information</h3><p>Product descriptions are based on the Paystrax homepage reviewed on 10 October 2026. Availability and commercial terms must be confirmed with the team. No regulatory authorisation or certification is asserted by this website.</p></article></div></section></main>";

export default function Page() {
  return <SitePageShell mainHtml={MAIN_HTML} />;
}
