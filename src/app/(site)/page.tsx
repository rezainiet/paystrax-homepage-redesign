import type { Metadata } from "next";
import localFont from "next/font/local";
import {
  ArrowRight,
  Briefcase,
  Building2,
  Coins,
  Cpu,
  CreditCard,
  FileText,
  Gamepad2,
  HeartPulse,
  Leaf,
  Palette,
  Rocket,
  Server,
  Shield,
  ShieldCheck,
  Sliders,
  TrendingUp,
  UserCheck,
  Webhook,
} from "lucide-react";
import "@/styles/homepage.css";
import { BRAND } from "@/config/brand";
import { PreviewHeader } from "@/components/preview/PreviewHeader";
import { PreviewFooter } from "@/components/preview/PreviewFooter";
import { ApplyMerchantButton, HomepageApplyHost } from "@/components/HomepageApplyHost";
import {
  CRYPTO_LOGOS,
  ECOSYSTEM_PRODUCTS,
  INDUSTRIES,
  JOURNAL_STORIES,
  ONBOARDING_STEPS,
  PAYMENT_LOGOS,
  REGIONS,
} from "@/data/homepage";

const inter = localFont({
  src: "../../styles/preview/inter-var.woff2",
  weight: "100 900",
  variable: "--font-hp-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${BRAND.name} — Your payment infrastructure`,
  description:
    "Explore dedicated processing, payment integrations, Checkout Studio and a connected merchant experience.",
  openGraph: {
    title: `${BRAND.name} — Your payment infrastructure`,
    description:
      "Explore dedicated processing, payment integrations, Checkout Studio and a connected merchant experience.",
    type: "website",
    url: BRAND.canonicalUrl,
  },
};

const ECO_ICONS = [
  Building2,
  Webhook,
  Palette,
  Coins,
  ShieldCheck,
  Briefcase,
];

const ECO_IMAGES = [
  { src: "/design/paystracks/product-accounts-800.webp" },
  { src: "/design/paystracks/hero-dashboard-800.webp" },
  { src: "/design/paystracks/checkout-studio-800.webp" },
  { src: "/design/paystracks/product-crypto-800.webp" },
  { src: "/design/paystracks/product-kyc-800.webp" },
  { src: "/design/paystracks/product-company-800.webp" },
];

const INDUSTRY_ICONS = [Leaf, HeartPulse, Shield, Gamepad2, TrendingUp, Cpu];
const STEP_ICONS = [FileText, UserCheck, Sliders, Rocket];

export default function HomePage() {
  return (
    <div className={`hp-root ${inter.variable}`}>
      <a className="hp-skip" href="#main-content">
        Skip to content
      </a>
      <PreviewHeader prefix="ca" homeHref="/" showDescriptions={true} useApplyModal={true} />

      <main id="main-content">
        {/* 1. Hero (Original Paystrax Artwork + Anchored Callouts) */}
        <section className="hp-hero">
          <div className="hp-container">
            <div className="hp-hero-grid">
              <div>
                <p className="hp-eyebrow">
                  <span className="hp-dot" aria-hidden="true"></span>
                  PAYMENT INFRASTRUCTURE
                </p>
                <h1>
                  Every payment.
                  <br />
                  <span>Your infrastructure.</span>
                </h1>
                <p className="hp-lead">
                  Connect payment providers, shape your checkout and manage your
                  payments in one place.
                </p>
                <div className="hp-cta-row">
                  <ApplyMerchantButton className="hp-btn hp-btn-primary" label="Get started" />
                  <a className="hp-btn hp-btn-outline" href="/contact/">
                    Talk to our team
                  </a>
                </div>
                <div className="hp-hero-notes">
                  <span>Online &amp; in person</span>
                  <span>Built around your business</span>
                </div>
              </div>

              <div className="hp-hero-visual">
                <img
                  src="/design/paystracks/hero-dashboard-800.webp"
                  srcSet="/design/paystracks/hero-dashboard-480.webp 480w, /design/paystracks/hero-dashboard-800.webp 800w"
                  sizes="(max-width: 768px) 100vw, 600px"
                  width={800}
                  height={500}
                  alt={`Illustrative ${BRAND.name} dashboard with checkout card and dedicated routing`}
                  fetchPriority="high"
                  decoding="sync"
                />
                <div className="hp-hero-bar">
                  <a className="hp-hero-pill" href="/features/checkout/">
                    <div className="hp-hero-pill-icon" aria-hidden="true">
                      <CreditCard size={18} strokeWidth={1.75} />
                    </div>
                    <div className="hp-hero-pill-text">
                      <b>Your checkout</b>
                      <small>Your brand. Your experience.</small>
                    </div>
                  </a>
                  <a
                    className="hp-hero-pill"
                    href="/infrastructure/dedicated-processing/"
                  >
                    <div className="hp-hero-pill-icon" aria-hidden="true">
                      <Server size={18} strokeWidth={1.75} />
                    </div>
                    <div className="hp-hero-pill-text">
                      <b>Dedicated processing</b>
                      <small>A setup shaped around you.</small>
                    </div>
                  </a>
                </div>
              </div>
            </div>

            <div className="hp-trusted">
              <span className="hp-trusted-label">
                PAYMENT OPTIONS FOR YOUR CUSTOMERS
              </span>
              <div className="hp-logos">
                {PAYMENT_LOGOS.map((l) => (
                  <img
                    key={l.alt}
                    src={l.src}
                    alt={l.alt}
                    width={l.width}
                    height={l.height}
                  />
                ))}
                <span className="hp-word-badge">SEPA</span>
                <span className="hp-word-badge">blik</span>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Dedicated Processing (Original Infrastructure Artwork) */}
        <section className="hp-dark-band">
          <div className="hp-container hp-two-col">
            <div>
              <p className="hp-eyebrow">DEDICATED PROCESSING</p>
              <h2>
                A dedicated foundation
                <br />
                for your payments.
              </h2>
              <p>
                Bring your markets, payment methods and processing requirements
                into one considered infrastructure setup.
              </p>
              <a
                className="hp-btn hp-btn-primary"
                href="/infrastructure/dedicated-processing/"
              >
                <span>Explore dedicated processing</span>
                <ArrowRight size={16} aria-hidden="true" />
              </a>
              <div className="hp-roadmap-pills">
                <a href="/infrastructure/clusters/">
                  My clusters <span>Coming soon</span>
                </a>
                <a href="/infrastructure/invoicing/">
                  Invoicing <span>Coming soon</span>
                </a>
              </div>
            </div>
            <div className="hp-frame-dark">
              <img
                src="/design/paystracks/dedicated-processing-800.webp"
                srcSet="/design/paystracks/dedicated-processing-480.webp 480w, /design/paystracks/dedicated-processing-800.webp 800w"
                sizes="(max-width: 768px) 100vw, 560px"
                width={800}
                height={500}
                loading="lazy"
                decoding="async"
                alt="Illustration: checkout channels connect through a processing layer to dedicated server clusters"
              />
            </div>
          </div>
        </section>

        {/* 3. Ecosystem (3x2 Desktop -> Compact Horizontal Cards on Mobile) */}
        <section className="hp-section">
          <div className="hp-container">
            <div className="hp-section-head">
              <div>
                <p className="hp-eyebrow">THE {BRAND.name.toUpperCase()} ECOSYSTEM</p>
                <h2>
                  One platform.
                  <br />
                  The entire payment journey.
                </h2>
              </div>
              <a className="hp-text-link" href="/features/">
                Explore all products →
              </a>
            </div>
            <div className="hp-ecosystem-grid">
              {ECOSYSTEM_PRODUCTS.map((item, idx) => {
                const Icon = ECO_ICONS[idx] || Building2;
                const imgSrc = ECO_IMAGES[idx]?.src || item.img;
                return (
                  <a className="hp-eco-card" href={item.href} key={item.title}>
                    <div className="hp-eco-media">
                      <img
                        src={imgSrc}
                        width={800}
                        height={500}
                        loading="lazy"
                        decoding="async"
                        alt={item.alt}
                      />
                    </div>
                    <div className="hp-eco-body">
                      <span className="hp-tag">
                        <Icon size={13} strokeWidth={1.75} aria-hidden="true" />
                        <span>{item.tag}</span>
                      </span>
                      <h3>{item.title}</h3>
                      <p>{item.description}</p>
                      <span className="hp-eco-action">
                        Explore <ArrowRight size={14} aria-hidden="true" />
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. Crypto Card Issuing (Concept B Dark Presence + Original Artwork) */}
        <section className="hp-issuing-dark" id="crypto-card-issuing">
          <div className="hp-container hp-two-col">
            <div>
              <p className="hp-eyebrow">
                CRYPTO CARD ISSUING{" "}
                <span className="hp-issuing-soon">SOON</span>
              </p>
              <h2>
                Your crypto.
                <br />A new way to pay.
              </h2>
              <p className="hp-lead-inv">
                Meet the next chapter of {BRAND.name}: crypto-funded payment cards,
                designed to connect your digital assets with everyday spending.
              </p>
              <div className="hp-benefit-pills">
                <span>No KYC</span>
                <span>No spending cap</span>
                <span>Crypto-funded</span>
              </div>
              <a className="hp-btn hp-btn-primary" href="/contact/">
                <span>Ask about early access</span>
                <ArrowRight size={16} aria-hidden="true" />
              </a>
              <p className="hp-note-inv">
                Coming soon. Availability and programme terms will be confirmed
                at launch.
              </p>
            </div>
            <figure className="hp-figure-dark">
              <img
                src="/design/paystracks/crypto-card-800.webp"
                srcSet="/design/paystracks/crypto-card-480.webp 480w, /design/paystracks/crypto-card-800.webp 800w"
                sizes="(max-width: 768px) 100vw, 560px"
                width={800}
                height={500}
                loading="lazy"
                decoding="async"
                alt={`Concept ${BRAND.name} crypto payment card connected to a digital wallet with Bitcoin and Ethereum`}
              />
              <figcaption>Concept illustration · Coming soon</figcaption>
            </figure>
          </div>
        </section>

        {/* 5. Checkout Studio (Recognizable Blue Band + Original Mockup) */}
        <section className="hp-studio-band">
          <div className="hp-container hp-two-col">
            <div>
              <p className="hp-eyebrow">CHECKOUT STUDIO</p>
              <h2>
                Your checkout.
                <br />
                Your identity.
              </h2>
              <p>
                Give your customers a consistent experience, from your storefront
                to the final payment step. Explore branding, layouts and payment
                options.
              </p>
              <a className="hp-btn hp-btn-white" href="/features/checkout/">
                <span>Explore Checkout Studio</span>
                <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
            <img
              src="/design/paystracks/checkout-studio-800.webp"
              srcSet="/design/paystracks/checkout-studio-480.webp 480w, /design/paystracks/checkout-studio-800.webp 800w"
              sizes="(max-width: 768px) 100vw, 560px"
              width={800}
              height={500}
              loading="lazy"
              decoding="async"
              alt="Illustrative checkout theme editor and branded mobile checkout"
            />
          </div>
        </section>

        {/* 6. Tap to Pay (Separated Text-and-Photo + Original Photo Scene) */}
        <section className="hp-section">
          <div className="hp-container">
            <div className="hp-tap-card">
              <img
                src="/design/paystracks/tap-to-pay-800.webp"
                srcSet="/design/paystracks/tap-to-pay-480.webp 480w, /design/paystracks/tap-to-pay-800.webp 800w"
                sizes="(max-width: 768px) 100vw, 600px"
                width={800}
                height={500}
                loading="lazy"
                decoding="async"
                alt="A customer presenting a contactless card to a smartphone at a retail counter"
              />
              <div className="hp-tap-copy">
                <p className="hp-eyebrow">IN-PERSON PAYMENTS</p>
                <h2>
                  Tap to Pay.
                  <br />
                  Business, wherever you are.
                </h2>
                <p>
                  Explore phone-based contactless payments for your counter,
                  appointments and on-the-go sales.
                </p>
                <a className="hp-btn hp-btn-white" href="/solutions/tap-to-pay/">
                  <span>Explore Tap to Pay</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </a>
                <small>
                  Device and market compatibility confirmed with our team.
                </small>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Industries (Lucide Icons Distinguishing Each Category) */}
        <section className="hp-section hp-section-alt">
          <div className="hp-container">
            <div className="hp-section-head">
              <div>
                <p className="hp-eyebrow">YOUR BUSINESS, UNDERSTOOD</p>
                <h2>
                  Different industries.
                  <br />A considered approach.
                </h2>
              </div>
              <a className="hp-text-link" href="/industries/">
                All industries →
              </a>
            </div>
            <div className="hp-sector-grid">
              {INDUSTRIES.map((sector, idx) => {
                const Icon = INDUSTRY_ICONS[idx] || Building2;
                return (
                  <a
                    className="hp-sector-item"
                    href={sector.href}
                    key={sector.title}
                  >
                    <div className="hp-sector-icon" aria-hidden="true">
                      <Icon size={20} strokeWidth={1.75} />
                    </div>
                    <div>
                      <h3>{sector.title}</h3>
                      <span>{sector.note}</span>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </section>

        {/* 8. Coverage */}
        <section className="hp-section">
          <div className="hp-container hp-two-col">
            <div>
              <p className="hp-eyebrow">PAYMENT METHODS &amp; MARKETS</p>
              <h2>
                Local methods.
                <br />
                Global ambition.
              </h2>
              <p className="hp-lead" style={{ marginTop: 14, marginBottom: 22 }}>
                Plan your payment experience around the customers you serve.
                Confirm supported currencies, methods and settlement options for
                your account.
              </p>
              <a className="hp-text-link" href="/payment-methods/">
                Explore payment methods →
              </a>
            </div>
            <div className="hp-coverage-panel">
              <div className="hp-regions">
                {REGIONS.map((r) => (
                  <span key={r}>{r}</span>
                ))}
              </div>
              <div className="hp-logos">
                {PAYMENT_LOGOS.map((l) => (
                  <img
                    key={l.alt}
                    src={l.src}
                    alt={l.alt}
                    width={l.width}
                    height={l.height}
                    loading="lazy"
                  />
                ))}
                <span className="hp-word-badge">SEPA</span>
                <span className="hp-word-badge">blik</span>
              </div>
              <div className="hp-crypto-row">
                {CRYPTO_LOGOS.map((c) => (
                  <img
                    key={c.alt}
                    src={c.src}
                    alt={c.alt}
                    width={28}
                    height={28}
                    loading="lazy"
                  />
                ))}
                <span>Bank transfers &amp; local methods</span>
              </div>
            </div>
          </div>
        </section>

        {/* 9. Steps (Lucide Sequence Icons) */}
        <section className="hp-section hp-section-alt">
          <div className="hp-container">
            <p className="hp-eyebrow">A CLEAR PATH FORWARD</p>
            <h2 style={{ fontSize: "clamp(1.75rem, 3vw, 2.375rem)" }}>
              Get started in four simple steps.
            </h2>
            <div className="hp-steps">
              {ONBOARDING_STEPS.map((step, idx) => {
                const Icon = STEP_ICONS[idx] || FileText;
                return (
                  <div className="hp-step" key={step.index}>
                    <div className="hp-step-head">
                      <span className="hp-step-num">{step.index}</span>
                      <span className="hp-step-icon" aria-hidden="true">
                        <Icon size={17} strokeWidth={1.75} />
                      </span>
                    </div>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 10. Journal */}
        <section className="hp-section">
          <div className="hp-container">
            <div className="hp-section-head">
              <div>
                <p className="hp-eyebrow">INSIDE PAYMENTS</p>
                <h2>A clearer perspective.</h2>
              </div>
              <a className="hp-text-link" href="/blog/">
                Read the journal →
              </a>
            </div>
            <div className="hp-story-grid">
              {JOURNAL_STORIES.map((story) => (
                <a className="hp-story" href={story.href} key={story.href}>
                  <img
                    src={story.img}
                    width={800}
                    height={533}
                    loading="lazy"
                    decoding="async"
                    alt=""
                  />
                  <div className="hp-story-body">
                    <span className="hp-tag">{story.category}</span>
                    <h3>{story.title}</h3>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* 11. Closing CTA */}
        <section className="hp-closing">
          <div className="hp-container hp-closing-wrap">
            <div>
              <p className="hp-eyebrow">YOUR NEXT CHAPTER</p>
              <h2>
                Build on better
                <br />
                <span>payment infrastructure.</span>
              </h2>
            </div>
            <div className="hp-cta-row" style={{ marginBottom: 0 }}>
              <ApplyMerchantButton className="hp-btn hp-btn-primary" label="Get started" />
              <a className="hp-btn hp-btn-outline" href="/contact/">
                Talk to our team
              </a>
            </div>
          </div>
        </section>
      </main>

      <PreviewFooter prefix="ca" homeHref="/" />
      <HomepageApplyHost />
    </div>
  );
}
