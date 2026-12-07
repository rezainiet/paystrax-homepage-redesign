import type { Metadata } from "next";
import { SitePageShell } from "@/components/SitePageShell";

export const metadata: Metadata = {
  title: "Privacy information | PayStrax",
  description: "Explore card payments, crypto, bank transfers, payment links and payment tools for complex commerce.",
};

const MAIN_HTML = "<main id=\"main-content\"><section class=\"page-hero light-section\"><div class=\"container\"><nav class=\"breadcrumbs\" aria-label=\"Breadcrumb\"><a href=\"/\">Home</a><span>/</span><span>Privacy information</span></nav><div class=\"page-heading-grid\"><div><p class=\"eyebrow\">PayStrax</p><h1>Privacy information</h1><p class=\"page-intro\">How PayStrax uses your information.</p></div><img class=\"page-heading-art\" src=\"/design/hd/page-privacy.webp\" alt=\"\" fetchpriority=\"high\"></div></div></section><section class=\"page-body\"><div class=\"container\"><article class=\"glass legal-copy\"><h2>Merchant applications</h2><p>PayStrax uses the business and contact details you submit to review your application, verify your work email, and follow up about onboarding.</p><h2>Marketing cookies</h2><p>If you allow marketing cookies, PayStrax uses Meta Pixel on public marketing pages to measure visits from ads. You can change your choice using Cookie settings in the footer.</p><h2>Privacy questions</h2><p>Contact PayStrax for questions about your information or to request current privacy documentation.</p><a class=\"button outline cyan\" href=\"/contact/\">Contact PayStrax</a></article></div></section></main>";

export default function Page() {
  return <SitePageShell mainHtml={MAIN_HTML} />;
}
