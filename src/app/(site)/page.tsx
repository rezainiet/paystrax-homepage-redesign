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
import { ApplyMerchantLink, LegacyApplyRedirect } from "@/components/HomepageApplyHost";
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
  title: `${BRAND.name} — High-risk payment acceptance`,
  description:
    "PayStrax helps eligible high-risk businesses accept payments with processing, checkout, and payment methods shaped around their needs.",
  openGraph: {
    title: `${BRAND.name} — High-risk payment acceptance`,
    description:
      "PayStrax helps eligible high-risk businesses accept payments with processing, checkout, and payment methods shaped around their needs.",
    type: "website",
    url: BRAND.canonicalUrl,
  },
};

const ECO_ICONS = [Building2, Webhook, Palette, Coins, ShieldCheck, Briefcase];

function homepageArtwork(name: string, sizes = "(max-width: 767px) 94vw, 650px") {
  const base = "/design/paystracks/" + name;
  return {
    src: base + "-960.webp",
    srcSet: [480, 960, 1440].map((width) => base + "-" + width + ".webp " + width + "w").join(", "),
    sizes,
  };
}

const ECO_IMAGES = [
  { src: "/design/paystracks/product-accounts-800.webp" },
  homepageArtwork("hero-commerce-clear", "(max-width: 640px) 100px, 420px"),
  homepageArtwork("checkout-studio-clear", "(max-width: 640px) 100px, 420px"),
  homepageArtwork("crypto-card-clear", "(max-width: 640px) 100px, 420px"),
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
      <PreviewHeader prefix="ca" homeHref="/" showDescriptions={true} />

      <main id="main-content">
        {/* 1. Hero (Original PayStrax Artwork + Anchored Callouts) */}
        <section className="hp-hero">
          <div className="hp-container">
            <div className="hp-hero-grid">
              <div className="hp-hero-copy">
                <p className="hp-eyebrow">
                  <span className="hp-dot" aria-hidden="true"></span>
                  HIGH-RISK PAYMENT ACCEPTANCE
                </p>
                <h1>
                  We accept
                  <br />
                  <span>high-risk transactions.</span>
                </h1>
                <p className="hp-lead">
                  PayStrax helps eligible high-risk businesses accept payments with a setup shaped
                  around their business model, markets, and processing needs.
                </p>
                <div className="hp-cta-row">
                  <ApplyMerchantLink
                    className="hp-btn hp-btn-primary"
                    label="Apply as a merchant"
                  />
                  <a className="hp-text-link" href="/industries/">
                    Explore industries <ArrowRight size={14} aria-hidden="true" />
                  </a>
                </div>
                <div className="hp-hero-notes">
                  <span>Eligible businesses</span>
                  <span>Underwriting applies</span>
                </div>
              </div>

              <div className="hp-hero-visual">
                <img
                  {...homepageArtwork("hero-commerce-clear")}
                  width={1536}
                  height={1024}
                  alt={`Illustration showing a ${BRAND.name} checkout connected to payment routing`}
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
                  <a className="hp-hero-pill" href="/infrastructure/dedicated-processing/">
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
              <span className="hp-trusted-label">PAYMENT OPTIONS FOR YOUR CUSTOMERS</span>
              <div className="hp-logos hp-logos-marquee">
                <div className="hp-logos-track">
                  {["original", "duplicate"].map((copy) => (
                    <div
                      key={copy}
                      className="hp-logos-group"
                      aria-hidden={copy === "duplicate" || undefined}
                    >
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
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Dedicated Processing (Original Infrastructure Artwork) */}
        <section className="hp-dark-band">
          <div className="hp-container hp-two-col">
            <div>
              <p className="hp-eyebrow">BUILT FOR COMPLEX RISK PROFILES</p>
              <h2>
                Payment acceptance for
                <br />
                businesses others overlook.
              </h2>
              <p>
                We work with eligible high-risk merchants to shape a processing setup around their
                business model, operating markets, and transaction profile.
              </p>
              <a className="hp-btn hp-btn-primary" href="/infrastructure/dedicated-processing/">
                <span>Discuss your processing setup</span>
                <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
            <div className="hp-frame-dark">
              <img
                {...homepageArtwork("dedicated-processing-clear")}
                width={1536}
                height={1024}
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
                const image = ECO_IMAGES[idx] || { src: item.img };
                return (
                  <a className="hp-eco-card" href={item.href} key={item.title}>
                    <div className="hp-eco-media">
                      <img
                        {...image}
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

        {/* 4. High-risk payment acceptance */}
        <section className="hp-issuing-dark" aria-labelledby="risk-acceptance-title">
          <div className="hp-container hp-two-col">
            <div>
              <p className="hp-eyebrow">A PAYMENT SETUP SHAPED AROUND YOUR RISK</p>
              <h2 id="risk-acceptance-title">Complex payments need a considered setup.</h2>
              <p className="hp-lead-inv">
                We review each eligible business on its own merits, including its model, transaction
                mix, operating markets, and processing needs.
              </p>
              <div className="hp-benefit-pills">
                <span>Business-model review</span>
                <span>Tailored processing</span>
                <span>Multiple payment methods</span>
              </div>
              <a className="hp-btn hp-btn-primary" href="/contact/">
                <span>Talk through your business</span>
                <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
            <figure className="hp-figure-dark">
              <img
                {...homepageArtwork("high-risk-operations")}
                width={1536}
                height={1024}
                loading="lazy"
                decoding="async"
                alt="Illustration of a payment operations dashboard with transaction monitoring and identity checks"
              />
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
                Give your customers a consistent experience, from your storefront to the final
                payment step. Explore branding, layouts and payment options.
              </p>
              <a className="hp-btn hp-btn-white" href="/features/checkout/">
                <span>Explore Checkout Studio</span>
                <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
            <img
              {...homepageArtwork("checkout-studio-clear")}
              width={1536}
              height={1024}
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
                {...homepageArtwork("tap-to-pay-clear")}
                width={1536}
                height={1024}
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
                  Explore phone-based contactless payments for your counter, appointments and
                  on-the-go sales.
                </p>
                <a className="hp-btn hp-btn-white" href="/solutions/tap-to-pay/">
                  <span>Explore Tap to Pay</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </a>
                <small>Device and market compatibility confirmed with our team.</small>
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
                  <a className="hp-sector-item" href={sector.href} key={sector.title}>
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
                Plan your payment experience around the customers you serve. Confirm supported
                currencies, methods and settlement options for your account.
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
                  <img key={c.alt} src={c.src} alt={c.alt} width={28} height={28} loading="lazy" />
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
                Ready to accept
                <br />
                <span>high-risk payments?</span>
              </h2>
            </div>
            <div className="hp-cta-row" style={{ marginBottom: 0 }}>
              <ApplyMerchantLink className="hp-btn hp-btn-primary" label="Apply as a merchant" />
              <a className="hp-btn hp-btn-outline" href="/contact/">
                Talk to our team
              </a>
            </div>
          </div>
        </section>
      </main>

      <PreviewFooter prefix="ca" homeHref="/" />
      <LegacyApplyRedirect />
    </div>
  );
}
