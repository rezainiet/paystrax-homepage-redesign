import type { Metadata } from "next";
import { SitePageShell } from "@/components/SitePageShell";

export const metadata: Metadata = {
  title: "Forex & Prop Firms | Paystrax",
  description: "Explore card payments, crypto, bank transfers, payment links and payment tools for complex commerce.",
};

const MAIN_HTML = "<main id=\"main-content\"><section class=\"page-hero light-section\"><div class=\"container\"><nav class=\"breadcrumbs\" aria-label=\"Breadcrumb\"><a href=\"/\">Home</a><span>/</span><a href=\"/industries/\">Built for complex industries</a><span>/</span><span>Forex &amp; Prop Firms</span></nav><div class=\"page-heading-grid detail-heading\"><div><p class=\"eyebrow\">Industry solutions</p><h1>Forex &amp; Prop Firms</h1><p class=\"page-intro\">Discuss payment requirements for eligible financial trading businesses.</p><div class=\"button-row\"><a class=\"button primary\" href=\"https://circus-pay.com/app/login/\">Get Started <span>→</span></a><a class=\"button outline\" href=\"/contact/\">Contact Sales</a></div></div></div></div></section><section class=\"page-body\"><div class=\"container\"><div class=\"detail-grid\"><div class=\"glass detail-art\"><img class=\"industry-detail\" src=\"/design/forex.webp\" alt=\"\"></div><div><p class=\"eyebrow\">Your industry. Your setup.</p><h2>Payments shaped around your business.</h2><p>Tell us what you sell, where you operate and how your customers pay. Our team can assess the payment options suitable for your business.</p><ul class=\"check-list\"><li>Discuss your acceptance requirements</li><li>Choose an appropriate integration</li><li>Confirm onboarding and settlement terms</li></ul><p class=\"muted\">Eligibility depends on your business activity, applicable licensing and underwriting.</p><a class=\"button primary\" href=\"https://circus-pay.com/contact/?topic=expert\">Talk to an expert <span>↗</span></a></div></div></div></section><section class=\"closing\"><div class=\"container\"><div><p class=\"eyebrow\">YOUR NEXT CHAPTER</p><h2>Build on better<br><span>payment infrastructure.</span></h2></div><div class=\"button-row\"><a class=\"button primary\" href=\"/app/login/\">Get started <span>↗</span></a><a class=\"button outline\" href=\"/contact/\">Talk to our team <span>→</span></a></div></div></section></main>";

export default function Page() {
  return <SitePageShell mainHtml={MAIN_HTML} />;
}
