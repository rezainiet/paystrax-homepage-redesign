import type { Metadata } from "next";
import { SitePageShell } from "@/components/SitePageShell";

export const metadata: Metadata = {
  title: "Invoicing | Paystrax",
  description: "A dedicated invoicing area is planned to bring billing information closer to your processing workspace.",
};

const MAIN_HTML = "<main id=\"main-content\"><section class=\"page-hero\"><div class=\"container\"><nav class=\"breadcrumbs\" aria-label=\"Breadcrumb\"><a href=\"/\">Home</a><span>/</span><span>Invoicing</span></nav><div class=\"page-heading-grid\"><div><p class=\"eyebrow\">INVOICING</p><span class=\"soon-badge\">Coming soon</span><h1>Billing for your dedicated setup.</h1><p class=\"page-intro\">A dedicated invoicing area is planned to bring billing information closer to your processing workspace.</p><div class=\"button-row\"><a class=\"button primary\" href=\"/contact/\">Discuss your setup <span>↗</span></a><a class=\"button outline\" href=\"/contact/\">Talk to our team <span>→</span></a></div></div><img src=\"/design/hd/infrastructure-invoicing.webp\" alt=\"Illustration of Invoicing\" width=\"800\" height=\"520\"></div></div></section><section class=\"section\"><div class=\"container\"><p class=\"eyebrow\">THE DETAILS MATTER</p><h2>A clear starting point.</h2><div class=\"new-detail-grid\"><article><span class=\"step-index\">01</span><h3>Coming soon</h3><p>Dedicated-processing invoicing is not yet available as a self-service feature.</p></article><article><span class=\"step-index\">02</span><h3>Current billing questions</h3><p>Contact the team for the fees and billing terms applicable to your merchant agreement.</p></article><article><span class=\"step-index\">03</span><h3>Plan your setup</h3><p>Discuss your dedicated processing requirements and operational needs.</p></article></div><p class=\"commercial-note\">Availability, eligibility and commercial terms are confirmed in your merchant proposal.</p></div></section><section class=\"closing\"><div class=\"container\"><div><p class=\"eyebrow\">YOUR NEXT CHAPTER</p><h2>Build on better<br><span>payment infrastructure.</span></h2></div><div class=\"button-row\"><a class=\"button primary\" href=\"/app/login/\">Get started <span>↗</span></a><a class=\"button outline\" href=\"/contact/\">Talk to our team <span>→</span></a></div></div></section></main>";

export default function Page() {
  return <SitePageShell mainHtml={MAIN_HTML} />;
}
