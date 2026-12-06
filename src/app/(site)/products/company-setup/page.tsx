import type { Metadata } from "next";
import { SitePageShell } from "@/components/SitePageShell";

export const metadata: Metadata = {
  title: "Company setup | Paystrax",
  description: "Discuss your company formation requirements alongside your commercial and payment plans.",
};

const MAIN_HTML = "<main id=\"main-content\"><section class=\"page-hero\"><div class=\"container\"><nav class=\"breadcrumbs\" aria-label=\"Breadcrumb\"><a href=\"/\">Home</a><span>/</span><span>Company setup</span></nav><div class=\"page-heading-grid\"><div><p class=\"eyebrow\">COMPANY SETUP</p><h1>Start with the right foundations.</h1><p class=\"page-intro\">Discuss your company formation requirements alongside your commercial and payment plans.</p><div class=\"button-row\"><a class=\"button primary\" href=\"/contact/\">Discuss your setup <span>↗</span></a><a class=\"button outline\" href=\"/contact/\">Talk to our team <span>→</span></a></div></div><img src=\"/design/hd/products-company-setup.webp\" alt=\"Illustration of Company setup\" width=\"800\" height=\"520\"></div></div></section><section class=\"section\"><div class=\"container\"><p class=\"eyebrow\">THE DETAILS MATTER</p><h2>A clear starting point.</h2><div class=\"new-detail-grid\"><article><span class=\"step-index\">01</span><h3>Define the scope</h3><p>Explain your activity, operational locations and intended company structure.</p></article><article><span class=\"step-index\">02</span><h3>Review requirements</h3><p>Confirm the formation steps, documents, service scope and fees with the team.</p></article><article><span class=\"step-index\">03</span><h3>Plan the next steps</h3><p>Coordinate business setup and payment onboarding. Formation does not guarantee processing approval.</p></article></div><p class=\"commercial-note\">Availability, eligibility and commercial terms are confirmed in your merchant proposal.</p></div></section><section class=\"closing\"><div class=\"container\"><div><p class=\"eyebrow\">YOUR NEXT CHAPTER</p><h2>Build on better<br><span>payment infrastructure.</span></h2></div><div class=\"button-row\"><a class=\"button primary\" href=\"/app/login/\">Get started <span>↗</span></a><a class=\"button outline\" href=\"/contact/\">Talk to our team <span>→</span></a></div></div></section></main>";

export default function Page() {
  return <SitePageShell mainHtml={MAIN_HTML} />;
}
