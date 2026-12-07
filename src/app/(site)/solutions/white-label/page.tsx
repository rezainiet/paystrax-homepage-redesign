import type { Metadata } from "next";
import "@/styles/white-label.css";
import { SitePageShell } from "@/components/SitePageShell";

export const metadata: Metadata = {
  title: "White Label PSP | PayStrax",
  description: "Coming soon. A white-label payments platform for eligible high-risk merchants, with branded checkout and merchant operations.",
};

const MAIN_HTML = "<main id=\"main-content\">\n  <section class=\"page-hero light-section\">\n    <div class=\"container\">\n      <nav class=\"breadcrumbs\" aria-label=\"Breadcrumb\"><a href=\"/\">Home</a><span>/</span><a href=\"/solutions/\">Solutions</a><span>/</span><span>White Label</span></nav>\n      <div class=\"page-heading-grid\">\n        <div>\n          <span class=\"wl-status\">Coming soon</span>\n          <h1>Launch your own high-risk PSP</h1>\n          <p class=\"page-intro\">Set up a branded payments platform for eligible high-risk merchants. Your brand on the checkout and merchant portal, with PayStrax infrastructure behind it.</p>\n          <p class=\"wl-note\"><strong>Target setup time: two hours</strong> once prerequisites are in place. Live processing is subject to merchant onboarding, underwriting and payment partner approval.</p>\n          <div class=\"button-row\"><a class=\"button primary\" href=\"/contact/\">Talk to us <span aria-hidden=\"true\">→</span></a></div>\n        </div>\n        <img class=\"page-heading-art\" src=\"/design/white-label-psp-daylight.webp\" width=\"1500\" height=\"1000\" fetchpriority=\"high\" alt=\"\">\n      </div>\n    </div>\n  </section>\n  <section class=\"page-body\">\n    <div class=\"container\">\n      <h2>What’s planned</h2>\n      <div class=\"wl-features\">\n        <article class=\"glass\"><h3>Branded checkout</h3><p>Give merchants a checkout and portal that reflect your brand.</p></article>\n        <article class=\"glass\"><h3>Payment routing</h3><p>Connect approved payment partners and configure routing for your merchant portfolio.</p></article>\n        <article class=\"glass\"><h3>Merchant operations</h3><p>Manage onboarding, payment activity, disputes and reporting from one workspace.</p></article>\n      </div>\n    </div>\n  </section>\n</main>";

export default function Page() {
  return <SitePageShell mainHtml={MAIN_HTML} />;
}
