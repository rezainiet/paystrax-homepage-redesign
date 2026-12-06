import type { Metadata } from "next";
import { SitePageShell } from "@/components/SitePageShell";

export const metadata: Metadata = {
  title: "KYC management | Paystrax",
  description: "Bring your business information and supporting documents into a structured onboarding conversation.",
};

const MAIN_HTML = "<main id=\"main-content\"><section class=\"page-hero\"><div class=\"container\"><nav class=\"breadcrumbs\" aria-label=\"Breadcrumb\"><a href=\"/\">Home</a><span>/</span><span>KYC management</span></nav><div class=\"page-heading-grid\"><div><p class=\"eyebrow\">KYC MANAGEMENT</p><h1>A clearer path to onboarding.</h1><p class=\"page-intro\">Bring your business information and supporting documents into a structured onboarding conversation.</p><div class=\"button-row\"><a class=\"button primary\" href=\"/contact/\">Discuss your setup <span>↗</span></a><a class=\"button outline\" href=\"/contact/\">Talk to our team <span>→</span></a></div></div><img src=\"/design/hd/products-kyc-management.webp\" alt=\"Illustration of KYC management\" width=\"800\" height=\"520\"></div></div></section><section class=\"section\"><div class=\"container\"><p class=\"eyebrow\">THE DETAILS MATTER</p><h2>A clear starting point.</h2><div class=\"new-detail-grid\"><article><span class=\"step-index\">01</span><h3>Business information</h3><p>Prepare your company details, activity description and ownership information.</p></article><article><span class=\"step-index\">02</span><h3>Document review</h3><p>The team confirms the identity and supporting documents required for your setup.</p></article><article><span class=\"step-index\">03</span><h3>Keep information current</h3><p>Maintain accurate business records and respond to requests through your merchant workspace.</p></article></div><p class=\"commercial-note\">Availability, eligibility and commercial terms are confirmed in your merchant proposal.</p></div></section><section class=\"closing\"><div class=\"container\"><div><p class=\"eyebrow\">YOUR NEXT CHAPTER</p><h2>Build on better<br><span>payment infrastructure.</span></h2></div><div class=\"button-row\"><a class=\"button primary\" href=\"/app/login/\">Get started <span>↗</span></a><a class=\"button outline\" href=\"/contact/\">Talk to our team <span>→</span></a></div></div></section></main>";

export default function Page() {
  return <SitePageShell mainHtml={MAIN_HTML} />;
}
