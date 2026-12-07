import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Braces, ClipboardCheck, CreditCard, LayoutTemplate, Plus } from "lucide-react";
import { getPublishedBrand } from "@/lib/admin/store";
import { DEFAULT_BRAND } from "@/lib/brand";
import { MERCHANT_TELEGRAM } from "@/lib/merchant/support-channel";
import { HomepagePixel } from "@/components/landing/homepage-pixel";
import { Navigation } from "@/components/landing/navigation";
import { HeroSection } from "@/components/landing/hero-section";
import { MetricsSection } from "@/components/landing/metrics-section";
import { CtaSection } from "@/components/landing/cta-section";
import { FooterSection } from "@/components/landing/footer-section";
import { PaystraxAssistant } from "@/components/landing/paystrax-assistant";
import "./merchant-home.css";

const navigation = [
  { name: "Platform", href: "#features" },
  { name: "How it works", href: "#how-it-works" },
  { name: "Industries", href: "#industries" },
  { name: "FAQs", href: "#resources" },
];

const snapshot = [
  { value: "Merchant review", label: "Start with your business" },
  { value: "Payment options", label: "Discuss your requirements" },
  { value: "Verified dashboard", label: "After approval and email verification" },
];

const offerings = [
  { id: "merchant-review", title: "Merchant review", description: "Tell us what you sell, where your customers are, and how they need to pay.", icon: ClipboardCheck, theme: "violet", availability: "Accepting applications" },
  { id: "integrations", title: "Payment options", description: "Discuss cards, digital wallets, bank transfers and local payment methods during your review.", icon: CreditCard, theme: "coral", availability: "Discuss during review" },
  { id: "solutions", title: "Checkout Studio", description: "Try a sample checkout and explore how the payment page could look with your branding.", icon: LayoutTemplate, theme: "blue", availability: "Preview" },
  { id: "developers", title: "Sandbox developer tools", description: "Generate test API keys and webhook signing secrets in the verified merchant dashboard.", icon: Braces, theme: "green", availability: "Sandbox only" },
] as const;

const steps = [
  { title: "Submit your application", description: "Tell us about your business, customers and payment needs." },
  { title: "Wait for review", description: "Keep your reference while our team reviews your application." },
  { title: "Sign up after approval", description: "Create an account using the same work email as your application." },
  { title: "Verify your email", description: "Enter the six-digit code to open your merchant dashboard." },
];

const industries = [
  "Retail & E-commerce", "SaaS & Cloud Services", "Travel & Hospitality", "Forex & Prop Firms",
  "CBD & Vape", "Nutra & Supplements", "Gambling & Betting", "Crypto & Digital Products",
];

const questions = [
  { title: "Do I need an account to apply?", answer: "You can submit an application without an account. We’ll send a confirmation email with your reference. Sign up with the same email once your application is approved." },
  { title: "Can I take live payments after signing up?", answer: "Live payment processing and payouts are currently unavailable. The verified dashboard gives you access to support, account settings and sandbox developer tools." },
  { title: "Where can I upload KYC documents?", answer: "Online KYC submission is currently unavailable. Contact PayStrax support on Telegram for the next steps." },
  { title: "How much does processing cost?", answer: "Fees, reserves and settlement timing depend on your business and payment needs. Discuss these terms during the merchant review." },
];

export function generateMetadata(): Metadata {
  const brand = getPublishedBrand();
  const image = brand.assets.ogImage || "/opengraph-image";
  return {
    title: { absolute: brand.seoTitle },
    description: brand.seoDescription,
    alternates: { canonical: "/" },
    robots: { index: true, follow: true },
    icons: { icon: brand.assets.favicon || "/paystrax/icon.svg" },
    openGraph: { title: brand.seoTitle, description: brand.seoDescription, siteName: brand.name, images: [image] },
    twitter: { card: "summary_large_image", title: brand.seoTitle, description: brand.seoDescription, images: [image] },
  };
}

export default function HomePage() {
  const brand = getPublishedBrand();
  const schema = { "@context": "https://schema.org", "@type": "Organization", name: brand.name, legalName: brand.legalName, description: brand.seoDescription };

  return (
    <main className="paystrax merchant-home">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <Navigation loginUrl="/login" navLinks={navigation} showGetStarted name={brand.name} logo={brand.assets.primaryLogo} />
      <HeroSection content={{
        publishedTitle: brand.heroTitle === DEFAULT_BRAND.heroTitle ? undefined : brand.heroTitle,
        description: brand.heroDescription === DEFAULT_BRAND.heroDescription
          ? "Tell PayStrax how you sell and where your customers are. We’ll review your business and help you understand your payment options."
          : brand.heroDescription,
        contactUrl: MERCHANT_TELEGRAM,
      }} />
      <MetricsSection metrics={snapshot} />

      <section className="mh-wrap mh-section" id="features" aria-labelledby="platform-title">
        <header className="mh-section-header">
          <div>
            <p className="mh-kicker"><span />What we do</p>
            <h2 id="platform-title">Plan your payments.<br /><em>Explore the tools.</em></h2>
          </div>
          <p>Start with a merchant application. After approval and email verification, explore the dashboard and test developer tools.</p>
        </header>
        <div className="mh-offerings">
          {offerings.map(({ id, title, description, icon: Icon, theme, availability }) => (
            <article key={id} id={id} className={`mh-offer mh-${theme}`}>
              <div className="mh-offer-icon"><Icon size={24} strokeWidth={1.7} aria-hidden="true" /></div>
              <h3>{title}</h3>
              <p>{description}</p>
              <span className="mh-offer-state">{availability}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="mh-wrap mh-section mh-story" id="infrastructure" aria-labelledby="why-title">
        <figure className="mh-story-art">
          <Image
            src="/paystrax/homepage/merchant-review.webp"
            alt="Two small-business colleagues reviewing orders at a colorful packing counter"
            width={1200}
            height={900}
            sizes="(max-width: 820px) 94vw, (max-width: 1250px) 45vw, 560px"
          />
        </figure>
        <div>
          <p className="mh-kicker"><span />Why it matters</p>
          <h2 id="why-title">Your customers shape <span className="mh-underlined">your payment needs.</span></h2>
          <p className="mh-section-copy">Where you sell and how customers prefer to pay affect which methods fit your business. Start the review with those details, so the team can discuss options and requirements with you.</p>
          <Link href="/merchant-review" className="mh-text-link">See what we review <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>
      </section>

      <section className="mh-flow" id="how-it-works" aria-labelledby="flow-title">
        <div className="mh-wrap mh-section">
          <header className="mh-section-header">
            <div>
              <p className="mh-kicker"><span />How it works</p>
              <h2 id="flow-title">From application<br /> to <em>dashboard.</em></h2>
            </div>
            <p>You can apply as a guest. Use your application reference if you need to get in touch.</p>
          </header>
          <ol className="mh-steps">
            {steps.map(({ title, description }, index) => (
              <li key={title}>
                <span className="mh-step-number" aria-hidden="true">{index + 1}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mh-wrap mh-section mh-industries" id="industries" aria-labelledby="industry-title">
        <div>
          <p className="mh-kicker"><span />Industries</p>
          <h2 id="industry-title">Tell us what <em>you sell.</em></h2>
          <p className="mh-section-copy">Choose your industry and target regions when you apply. Eligibility and payment options depend on your business review.</p>
        </div>
        <div id="markets">
          <ul className="mh-industry-list" aria-label="Examples of industries listed in the application">
            {industries.map(industry => <li key={industry}>{industry}</li>)}
          </ul>
          <Link href="/merchant-review" className="mh-text-link">Read the merchant review guide <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
      </section>

      <section className="mh-faq" id="resources" aria-labelledby="faq-title">
        <div className="mh-wrap mh-section mh-faq-inner">
          <div>
            <p className="mh-kicker"><span />Before you apply</p>
            <h2 id="faq-title">Common questions.</h2>
          </div>
          <div className="mh-questions">
            {questions.map(({ title, answer }) => (
              <details key={title}>
                <summary>{title}<Plus size={20} strokeWidth={1.7} aria-hidden="true" /></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <CtaSection contactUrl={MERCHANT_TELEGRAM} />
      <FooterSection name={brand.name} />
      {brand.advisorEnabled && <PaystraxAssistant />}
      {process.env.NODE_ENV === "production" && process.env.CIRCUSPAY_ENABLE_META_PIXEL === "true" && <HomepagePixel />}
    </main>
  );
}
