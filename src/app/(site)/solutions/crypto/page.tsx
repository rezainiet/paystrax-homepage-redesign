import type { Metadata } from "next";
import { SitePageShell } from "@/components/SitePageShell";

export const metadata: Metadata = {
  title: "Crypto Payments | Paystrax",
  description: "Explore card payments, crypto, bank transfers, payment links and payment tools for complex commerce.",
};

const MAIN_HTML = "<main id=\"main-content\"><section class=\"page-hero light-section\"><div class=\"container\"><nav class=\"breadcrumbs\" aria-label=\"Breadcrumb\"><a href=\"/\">Home</a><span>/</span><a href=\"/solutions/\">Payment solutions</a><span>/</span><span>Crypto Payments</span></nav><div class=\"page-heading-grid detail-heading\"><div><p class=\"eyebrow\">solutions</p><h1>Crypto Payments</h1><p class=\"page-intro\">Explore crypto pay-ins and payouts as part of your payment setup.</p><div class=\"button-row\"><a class=\"button primary\" href=\"https://circus-pay.com/app/login/\">Get Started <span>→</span></a><a class=\"button outline\" href=\"/contact/\">Contact Sales</a></div></div></div></div></section><section class=\"page-body\"><div class=\"container\"><div class=\"detail-grid\"><div class=\"glass detail-art\"><img src=\"/design/hd/product-crypto.webp\" alt=\"\"><p>Designed around your payment workflow.</p></div><div><p class=\"eyebrow\">Explore the possibilities</p><h2>Crypto Payments, connected.</h2><ul class=\"check-list\"><li>BTC, ETH and USDT options</li><li>Crypto pay-ins and payouts</li><li>Availability and settlement terms agreed during onboarding</li></ul><p class=\"muted\">Availability, limits and settlement conditions are confirmed in your merchant agreement.</p><a class=\"button primary\" href=\"https://circus-pay.com/contact/?topic=expert\">Talk to an expert <span>↗</span></a></div></div></div></section><section class=\"closing\"><div class=\"container\"><div><p class=\"eyebrow\">YOUR NEXT CHAPTER</p><h2>Build on better<br><span>payment infrastructure.</span></h2></div><div class=\"button-row\"><a class=\"button primary\" href=\"/app/login/\">Get started <span>↗</span></a><a class=\"button outline\" href=\"/contact/\">Talk to our team <span>→</span></a></div></div></section></main>";

export default function Page() {
  return <SitePageShell mainHtml={MAIN_HTML} />;
}
