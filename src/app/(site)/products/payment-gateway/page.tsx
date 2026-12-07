import type { Metadata } from "next";
import { SitePageShell } from "@/components/SitePageShell";

export const metadata: Metadata = {
  title: "Payment gateway | PayStrax",
  description: "Connect your storefront to your payment workflow, with a clear path from checkout to confirmation.",
};

const MAIN_HTML = "<main id=\"main-content\"><section class=\"page-hero\"><div class=\"container\"><nav class=\"breadcrumbs\" aria-label=\"Breadcrumb\"><a href=\"/\">Home</a><span>/</span><span>Payment gateway</span></nav><div class=\"page-heading-grid\"><div><p class=\"eyebrow\">PAYMENT GATEWAY</p><h1>A connected payment journey.</h1><p class=\"page-intro\">Connect your storefront to your payment workflow, with a clear path from checkout to confirmation.</p><div class=\"button-row\"><a class=\"button primary\" href=\"/contact/\">Discuss your setup <span>↗</span></a><a class=\"button outline\" href=\"/contact/\">Talk to our team <span>→</span></a></div></div><img src=\"/design/hd/products-payment-gateway.webp\" alt=\"Illustration of Payment gateway\" width=\"800\" height=\"520\"></div></div></section><section class=\"section\"><div class=\"container\"><p class=\"eyebrow\">THE DETAILS MATTER</p><h2>A clear starting point.</h2><div class=\"new-detail-grid\"><article><span class=\"step-index\">01</span><h3>Choose your integration</h3><p>Explore hosted checkout, payment links and the API with our integration team.</p></article><article><span class=\"step-index\">02</span><h3>Follow the payment</h3><p>Keep payment state, order status and provider notifications connected in your application.</p></article><article><span class=\"step-index\">03</span><h3>Prepare for production</h3><p>Test payment outcomes, customer returns and server notifications before launch.</p></article></div><p class=\"commercial-note\">Availability, eligibility and commercial terms are confirmed in your merchant proposal.</p></div></section><section class=\"closing\"><div class=\"container\"><div><p class=\"eyebrow\">YOUR NEXT CHAPTER</p><h2>Build on better<br><span>payment infrastructure.</span></h2></div><div class=\"button-row\"><a class=\"button primary\" href=\"/app/apply/\">Get started <span>↗</span></a><a class=\"button outline\" href=\"/contact/\">Talk to our team <span>→</span></a></div></div></section></main>";

export default function Page() {
  return <SitePageShell mainHtml={MAIN_HTML} />;
}
