import type { Metadata } from "next";
import { SitePageShell } from "@/components/SitePageShell";

export const metadata: Metadata = {
  title: "Payments built for complex commerce | Paystrax",
  description: "Explore card payments, crypto, bank transfers, payment links and payment tools for complex commerce.",
};

const MAIN_HTML = "<main id=\"main-content\"><section class=\"page-hero light-section\"><div class=\"container\"><nav class=\"breadcrumbs\" aria-label=\"Breadcrumb\"><a href=\"/\">Home</a><span>/</span><span>Payments built for complex commerce</span></nav><div class=\"page-heading-grid\"><div><p class=\"eyebrow\">Paystrax</p><h1>Payments built for complex commerce</h1><p class=\"page-intro\">A payment platform focused on the businesses with more complex needs.</p><div class=\"button-row\"><a class=\"button primary\" href=\"https://circus-pay.com/app/login/\">Get Started <span>→</span></a><a class=\"button outline\" href=\"/contact/\">Contact Sales</a></div></div><img class=\"page-heading-art\" src=\"/design/hd/page-about.webp\" alt=\"\" fetchpriority=\"high\"></div></div></section><section class=\"page-body\"><div class=\"container\"><div class=\"detail-grid\"><div><h2>One connected payment experience.</h2><p>Paystrax is presented on its current website as a product of Paystrax [Legal entity pending], focused on payment solutions for complex and high-risk businesses.</p><p>Its product offering brings together payment methods, checkout tools, merchant features and integration options.</p><a class=\"button primary\" href=\"https://circus-pay.com/contact/?topic=expert\">Talk to an expert <span>↗</span></a></div><div class=\"glass about-art\"><img src=\"/design/hd/page-about.webp\" alt=\"Connected global payment illustration\"></div></div></div></section><section class=\"closing\"><div class=\"container\"><div><p class=\"eyebrow\">YOUR NEXT CHAPTER</p><h2>Build on better<br><span>payment infrastructure.</span></h2></div><div class=\"button-row\"><a class=\"button primary\" href=\"/app/login/\">Get started <span>↗</span></a><a class=\"button outline\" href=\"/contact/\">Talk to our team <span>→</span></a></div></div></section></main>";

export default function Page() {
  return <SitePageShell mainHtml={MAIN_HTML} />;
}
