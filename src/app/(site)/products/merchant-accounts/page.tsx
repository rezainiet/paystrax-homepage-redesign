import type { Metadata } from "next";
import { SitePageShell } from "@/components/SitePageShell";

export const metadata: Metadata = {
  title: "Merchant accounts | Paystrax",
  description: "Discuss an account configuration that matches your business model, markets and payment requirements.",
};

const MAIN_HTML = "<main id=\"main-content\"><section class=\"page-hero\"><div class=\"container\"><nav class=\"breadcrumbs\" aria-label=\"Breadcrumb\"><a href=\"/\">Home</a><span>/</span><span>Merchant accounts</span></nav><div class=\"page-heading-grid\"><div><p class=\"eyebrow\">MERCHANT ACCOUNTS</p><h1>Your business. Your payment setup.</h1><p class=\"page-intro\">Discuss an account configuration that matches your business model, markets and payment requirements.</p><div class=\"button-row\"><a class=\"button primary\" href=\"/contact/\">Discuss your setup <span>↗</span></a><a class=\"button outline\" href=\"/contact/\">Talk to our team <span>→</span></a></div></div><img src=\"/design/hd/products-merchant-accounts.webp\" alt=\"Illustration of Merchant accounts\" width=\"800\" height=\"520\"></div></div></section><section class=\"section\"><div class=\"container\"><p class=\"eyebrow\">THE DETAILS MATTER</p><h2>A clear starting point.</h2><div class=\"new-detail-grid\"><article><span class=\"step-index\">01</span><h3>Business profile</h3><p>Start with your activity, customer locations and expected transaction volumes.</p></article><article><span class=\"step-index\">02</span><h3>Payment requirements</h3><p>Review methods, currencies, settlement options and the documents needed for onboarding.</p></article><article><span class=\"step-index\">03</span><h3>Your written proposal</h3><p>Confirm processing fees, reserves, limits and settlement conditions before activation.</p></article></div><p class=\"commercial-note\">Availability, eligibility and commercial terms are confirmed in your merchant proposal.</p></div></section><section class=\"closing\"><div class=\"container\"><div><p class=\"eyebrow\">YOUR NEXT CHAPTER</p><h2>Build on better<br><span>payment infrastructure.</span></h2></div><div class=\"button-row\"><a class=\"button primary\" href=\"/app/login/\">Get started <span>↗</span></a><a class=\"button outline\" href=\"/contact/\">Talk to our team <span>→</span></a></div></div></section></main>";

export default function Page() {
  return <SitePageShell mainHtml={MAIN_HTML} />;
}
