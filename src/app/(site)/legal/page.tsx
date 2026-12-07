import type { Metadata } from "next";
import { SitePageShell } from "@/components/SitePageShell";

export const metadata: Metadata = {
  title: "Legal & compliance | PayStrax",
  description: "Explore card payments, crypto, bank transfers, payment links and payment tools for complex commerce.",
};

const MAIN_HTML = "<main id=\"main-content\"><section class=\"page-hero light-section\"><div class=\"container\"><nav class=\"breadcrumbs\" aria-label=\"Breadcrumb\"><a href=\"/\">Home</a><span>/</span><span>Legal &amp; compliance</span></nav><div class=\"page-heading-grid\"><div><p class=\"eyebrow\">PayStrax</p><h1>Legal &amp; compliance</h1><p class=\"page-intro\">Company registration and merchant eligibility information.</p></div><img class=\"page-heading-art\" src=\"/design/hd/page-legal.webp\" alt=\"\" fetchpriority=\"high\"></div></div></section><section class=\"page-body\"><div class=\"container\"><article class=\"glass legal-copy\"><h2>Registered company</h2><p><strong>PAYSTRAX LTD</strong> is registered in England and Wales under company number <strong>11875619</strong>.</p><p>Registered office: London Bridge - More London, 3 More London, London, SE1 2RE, United Kingdom.</p><p>Share capital declared on 23 July 2026: <strong>£1,700,000</strong>.</p><p><a href=\"https://find-and-update.company-information.service.gov.uk/company/11875619\">View Companies House record</a> · <a href=\"https://find-and-update.company-information.service.gov.uk/company/11875619/filing-history\">View filing history</a></p><h2>Merchant eligibility</h2><p>Contact PayStrax to confirm eligibility, applicable requirements, and contractual terms for your business.</p><a class=\"button outline cyan\" href=\"/contact/\">Contact PayStrax</a></article></div></section></main>";

export default function Page() {
  return <SitePageShell mainHtml={MAIN_HTML} />;
}
