import type { Metadata } from "next";
import { SitePageShell } from "@/components/SitePageShell";

export const metadata: Metadata = {
  title: "My clusters | Paystrax",
  description: "A dedicated area for viewing and managing your processing clusters is planned for the merchant workspace.",
};

const MAIN_HTML = "<main id=\"main-content\"><section class=\"page-hero\"><div class=\"container\"><nav class=\"breadcrumbs\" aria-label=\"Breadcrumb\"><a href=\"/\">Home</a><span>/</span><span>My clusters</span></nav><div class=\"page-heading-grid\"><div><p class=\"eyebrow\">MY CLUSTERS</p><span class=\"soon-badge\">Coming soon</span><h1>Your infrastructure, in focus.</h1><p class=\"page-intro\">A dedicated area for viewing and managing your processing clusters is planned for the merchant workspace.</p><div class=\"button-row\"><a class=\"button primary\" href=\"/contact/\">Discuss your setup <span>↗</span></a><a class=\"button outline\" href=\"/contact/\">Talk to our team <span>→</span></a></div></div><img src=\"/design/hd/infrastructure-clusters.webp\" alt=\"Illustration of My clusters\" width=\"800\" height=\"520\"></div></div></section><section class=\"section\"><div class=\"container\"><p class=\"eyebrow\">THE DETAILS MATTER</p><h2>A clear starting point.</h2><div class=\"new-detail-grid\"><article><span class=\"step-index\">01</span><h3>Coming soon</h3><p>My clusters is not yet available as a self-service feature.</p></article><article><span class=\"step-index\">02</span><h3>Discuss your requirements</h3><p>Tell us how you organise your business, markets and payment flows.</p></article><article><span class=\"step-index\">03</span><h3>Get help today</h3><p>For an existing configuration, contact the team through your merchant workspace.</p></article></div><p class=\"commercial-note\">Availability, eligibility and commercial terms are confirmed in your merchant proposal.</p></div></section><section class=\"closing\"><div class=\"container\"><div><p class=\"eyebrow\">YOUR NEXT CHAPTER</p><h2>Build on better<br><span>payment infrastructure.</span></h2></div><div class=\"button-row\"><a class=\"button primary\" href=\"/app/login/\">Get started <span>↗</span></a><a class=\"button outline\" href=\"/contact/\">Talk to our team <span>→</span></a></div></div></section></main>";

export default function Page() {
  return <SitePageShell mainHtml={MAIN_HTML} />;
}
