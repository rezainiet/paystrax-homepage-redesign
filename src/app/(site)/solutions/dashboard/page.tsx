import type { Metadata } from "next";
import { SitePageShell } from "@/components/SitePageShell";

export const metadata: Metadata = {
  title: "Merchant workspace | PayStrax",
  description: "Follow your payment activity and access the tools enabled for your merchant account.",
};

const MAIN_HTML = "<main id=\"main-content\"><section class=\"page-hero\"><div class=\"container\"><nav class=\"breadcrumbs\" aria-label=\"Breadcrumb\"><a href=\"/\">Home</a><span>/</span><span>Merchant workspace</span></nav><div class=\"page-heading-grid\"><div><p class=\"eyebrow\">MERCHANT WORKSPACE</p><h1>Your payments, in perspective.</h1><p class=\"page-intro\">Follow your payment activity and access the tools enabled for your merchant account.</p><div class=\"button-row\"><a class=\"button primary\" href=\"/contact/\">Discuss your setup <span>↗</span></a><a class=\"button outline\" href=\"/contact/\">Talk to our team <span>→</span></a></div></div><img src=\"/design/hd/solutions-dashboard.webp\" alt=\"Illustration of Merchant workspace\" width=\"800\" height=\"520\"></div></div></section><section class=\"section\"><div class=\"container\"><p class=\"eyebrow\">THE DETAILS MATTER</p><h2>A clear starting point.</h2><div class=\"new-detail-grid\"><article><span class=\"step-index\">01</span><h3>Payment activity</h3><p>Review transactions and follow their current status in your merchant workspace.</p></article><article><span class=\"step-index\">02</span><h3>Your configuration</h3><p>Find the payment methods, currencies and settings enabled for your business.</p></article><article><span class=\"step-index\">03</span><h3>Connected operations</h3><p>Access your integration tools, support and payout workflows from one workspace.</p></article></div><p class=\"commercial-note\">Availability, eligibility and commercial terms are confirmed in your merchant proposal.</p></div></section><section class=\"closing\"><div class=\"container\"><div><p class=\"eyebrow\">YOUR NEXT CHAPTER</p><h2>Build on better<br><span>payment infrastructure.</span></h2></div><div class=\"button-row\"><a class=\"button primary\" href=\"/app/apply/\">Get started <span>↗</span></a><a class=\"button outline\" href=\"/contact/\">Talk to our team <span>→</span></a></div></div></section></main>";

export default function Page() {
  return <SitePageShell mainHtml={MAIN_HTML} />;
}
