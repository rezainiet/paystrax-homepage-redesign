import type { Metadata } from "next";
import "@/styles/preview/concept-b.css";
import { PreviewHeader } from "@/components/preview/PreviewHeader";
import { PreviewFooter } from "@/components/preview/PreviewFooter";
import {
  CRYPTO_LOGOS,
  ECOSYSTEM_PRODUCTS,
  INDUSTRIES,
  JOURNAL_STORIES,
  ONBOARDING_STEPS,
  PAYMENT_LOGOS,
  REGIONS,
} from "@/data/homepage";

export const metadata: Metadata = {
  title: "PayStrax — Concept B: Premium Financial Infrastructure",
  description:
    "Explore dedicated processing, payment integrations, Checkout Studio and a connected merchant experience.",
};

export default function ConceptBPage() {
  return (
    <div className="cb-root">
      <a className="cb-skip" href="#main-content">
        Skip to content
      </a>
      <PreviewHeader prefix="cb" homeHref="/preview/concept-b/" showDescriptions={true} />

      <main id="main-content">
        {/* 1. Dark Infrastructure Hero */}
        <section className="cb-hero">
          <div className="cb-container">
            <div className="cb-hero-grid">
              <div>
                <p className="cb-eyebrow">PAYMENT INFRASTRUCTURE</p>
                <h1>
                  Every payment.
                  <br />
                  <span>Your infrastructure.</span>
                </h1>
                <p className="cb-lead">
                  Connect payment providers, shape your checkout and manage your
                  payments in one place.
                </p>
                <div className="cb-cta-row">
                  <a className="cb-btn cb-btn-primary" href="/app/apply/">
                    Get started →
                  </a>
                  <a className="cb-btn cb-btn-outline-dark" href="/contact/">
                    Talk to our team
                  </a>
                </div>
                <div className="cb-hero-notes">
                  <span>Online &amp; in person</span>
                  <span>Built around your business</span>
                </div>
              </div>

              <div className="cb-hero-frame">
                <img
                  src="/design/preview/product-gateway-800.webp"
                  srcSet="/design/preview/product-gateway-480.webp 480w, /design/preview/product-gateway-800.webp 800w"
                  sizes="(max-width: 768px) 100vw, 600px"
                  width={800}
                  height={533}
                  alt="Illustrative PayStrax dashboard with payment methods and transaction tracking"
                  fetchPriority="high"
                  decoding="sync"
                />
                <div className="cb-hero-meta">
                  <div>
                    <b>Your checkout</b>
                    <small>Your brand. Your experience.</small>
                  </div>
                  <div>
                    <b>Dedicated processing</b>
                    <small>A setup shaped around you.</small>
                  </div>
                </div>
              </div>
            </div>

            <div className="cb-rail-strip">
              <span>PAYMENT OPTIONS FOR YOUR CUSTOMERS</span>
              <div className="cb-logos">
                {PAYMENT_LOGOS.map((l) => (
                  <img
                    key={l.alt}
                    src={l.src}
                    alt={l.alt}
                    width={l.width}
                    height={l.height}
                  />
                ))}
                <span className="cb-word-inv">SEPA</span>
                <span className="cb-word-inv">blik</span>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Dedicated Processing (Light Technical Split) */}
        <section className="cb-section">
          <div className="cb-container cb-two-col">
            <div>
              <p className="cb-eyebrow">DEDICATED PROCESSING</p>
              <h2>
                A dedicated foundation
                <br />
                for your payments.
              </h2>
              <p style={{ color: "var(--cb-ink-muted)", margin: "14px 0 22px" }}>
                Bring your markets, payment methods and processing requirements
                into one considered infrastructure setup.
              </p>
              <a
                className="cb-btn cb-btn-primary"
                href="/infrastructure/dedicated-processing/"
              >
                Explore dedicated processing →
              </a>
              <div className="cb-infra-pills">
                <a href="/infrastructure/clusters/">
                  My clusters <span>Coming soon</span>
                </a>
                <a href="/infrastructure/invoicing/">
                  Invoicing <span>Coming soon</span>
                </a>
              </div>
            </div>
            <img
              src="/design/preview/network-800.webp"
              width={800}
              height={533}
              loading="lazy"
              decoding="async"
              alt="Illustration: checkout and integration channels connect through a processing layer to a dedicated setup and provider connections"
            />
          </div>
        </section>

        {/* 3. Ecosystem */}
        <section className="cb-section" style={{ paddingTop: 0 }}>
          <div className="cb-container">
            <div className="cb-section-head">
              <div>
                <p className="cb-eyebrow">THE PAYSTRAX ECOSYSTEM</p>
                <h2>
                  One platform.
                  <br />
                  The entire payment journey.
                </h2>
              </div>
              <a className="cb-link" href="/features/">
                Explore all products →
              </a>
            </div>
            <div className="cb-product-grid">
              {ECOSYSTEM_PRODUCTS.map((item) => (
                <a className="cb-product-card" href={item.href} key={item.title}>
                  <img
                    src={item.img}
                    width={800}
                    height={533}
                    loading="lazy"
                    decoding="async"
                    alt={item.alt}
                  />
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Dark Crypto Card Issuing */}
        <section className="cb-issuing-band" id="crypto-card-issuing">
          <div className="cb-container cb-two-col">
            <div>
              <p className="cb-eyebrow">CRYPTO CARD ISSUING · SOON</p>
              <h2>
                Your crypto.
                <br />A new way to pay.
              </h2>
              <p>
                Meet the next chapter of PayStrax: crypto-funded payment cards,
                designed to connect your digital assets with everyday spending.
              </p>
              <div className="cb-pills">
                <span>No KYC</span>
                <span>No spending cap</span>
                <span>Crypto-funded</span>
              </div>
              <a className="cb-btn cb-btn-primary" href="/contact/">
                Ask about early access →
              </a>
              <p style={{ fontSize: 12.5, marginTop: 14 }}>
                Coming soon. Availability and programme terms will be confirmed
                at launch.
              </p>
            </div>
            <img
              src="/design/preview/crypto-issuing-800.webp"
              width={800}
              height={533}
              loading="lazy"
              decoding="async"
              alt="Concept PayStrax crypto payment card connected to a digital wallet with Bitcoin and Ethereum"
            />
          </div>
        </section>

        {/* 5. Checkout Studio & Tap to Pay */}
        <section className="cb-section">
          <div className="cb-container cb-two-col">
            <img
              src="/design/preview/product-checkout-800.webp"
              width={800}
              height={533}
              loading="lazy"
              decoding="async"
              alt="Illustrative checkout theme editor and branded mobile checkout"
            />
            <div>
              <p className="cb-eyebrow">CHECKOUT STUDIO</p>
              <h2>
                Your checkout.
                <br />
                Your identity.
              </h2>
              <p style={{ color: "var(--cb-ink-muted)", margin: "14px 0 22px" }}>
                Give your customers a consistent experience, from your storefront
                to the final payment step. Explore branding, layouts and payment
                options.
              </p>
              <a className="cb-btn cb-btn-outline" href="/features/checkout/">
                Explore Checkout Studio →
              </a>
            </div>
          </div>
        </section>

        <section className="cb-split-tint">
          <div className="cb-container cb-two-col">
            <div>
              <p className="cb-eyebrow">IN-PERSON PAYMENTS</p>
              <h2>
                Tap to Pay.
                <br />
                Business, wherever you are.
              </h2>
              <p style={{ color: "var(--cb-ink-muted)", margin: "14px 0 22px" }}>
                Explore phone-based contactless payments for your counter,
                appointments and on-the-go sales.
              </p>
              <a className="cb-btn cb-btn-primary" href="/solutions/tap-to-pay/">
                Explore Tap to Pay →
              </a>
              <p
                style={{
                  fontSize: 12.5,
                  color: "var(--cb-ink-muted)",
                  marginTop: 12,
                }}
              >
                Device and market compatibility confirmed with our team.
              </p>
            </div>
            <img
              src="/design/preview/tap-800.webp"
              width={800}
              height={533}
              loading="lazy"
              decoding="async"
              alt="A customer presenting a contactless card to a smartphone"
            />
          </div>
        </section>

        {/* 6. Industries */}
        <section className="cb-section">
          <div className="cb-container">
            <div className="cb-section-head">
              <div>
                <p className="cb-eyebrow">YOUR BUSINESS, UNDERSTOOD</p>
                <h2>
                  Different industries.
                  <br />A considered approach.
                </h2>
              </div>
              <a className="cb-link" href="/industries/">
                All industries →
              </a>
            </div>
            <div className="cb-sector-grid">
              {INDUSTRIES.map((sector) => (
                <a className="cb-sector-card" href={sector.href} key={sector.title}>
                  <img
                    src={sector.img}
                    width={220}
                    height={164}
                    loading="lazy"
                    decoding="async"
                    alt=""
                  />
                  <div>
                    <h3>{sector.title}</h3>
                    <span>{sector.note}</span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Dark Global Coverage */}
        <section className="cb-dark">
          <div className="cb-container cb-two-col">
            <div>
              <p className="cb-eyebrow">PAYMENT METHODS &amp; MARKETS</p>
              <h2>
                Local methods.
                <br />
                Global ambition.
              </h2>
              <p
                style={{
                  color: "var(--cb-ink-dark-muted)",
                  margin: "14px 0 20px",
                }}
              >
                Plan your payment experience around the customers you serve.
                Confirm supported currencies, methods and settlement options for
                your account.
              </p>
              <a
                className="cb-link"
                style={{ color: "var(--cb-signal)" }}
                href="/payment-methods/"
              >
                Explore payment methods →
              </a>
            </div>
            <div className="cb-coverage-card">
              <div className="cb-region-tags">
                {REGIONS.map((r) => (
                  <span key={r}>{r}</span>
                ))}
              </div>
              <div className="cb-logos">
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
                <span className="cb-word-inv">SEPA</span>
                <span className="cb-word-inv">blik</span>
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 12,
                  paddingTop: 14,
                  borderTop: "1px solid var(--cb-border-dark)",
                  fontSize: 13,
                  color: "var(--cb-ink-dark-muted)",
                }}
              >
                {CRYPTO_LOGOS.map((c) => (
                  <img
                    key={c.alt}
                    src={c.src}
                    alt={c.alt}
                    width={26}
                    height={26}
                    loading="lazy"
                  />
                ))}
                <span>Bank transfers &amp; local methods</span>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Steps & Journal */}
        <section className="cb-section">
          <div className="cb-container">
            <p className="cb-eyebrow">A CLEAR PATH FORWARD</p>
            <h2 style={{ fontSize: "clamp(1.75rem, 3vw, 2.375rem)" }}>
              Get started in four simple steps.
            </h2>
            <div className="cb-steps">
              {ONBOARDING_STEPS.map((s) => (
                <div className="cb-step" key={s.index}>
                  <span className="cb-step-idx">{s.index}</span>
                  <h3>{s.title}</h3>
                  <p>{s.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="cb-split-tint">
          <div className="cb-container">
            <div className="cb-section-head">
              <div>
                <p className="cb-eyebrow">INSIDE PAYMENTS</p>
                <h2>A clearer perspective.</h2>
              </div>
              <a className="cb-link" href="/blog/">
                Read the journal →
              </a>
            </div>
            <div className="cb-journal-grid">
              {JOURNAL_STORIES.map((story) => (
                <a className="cb-story" href={story.href} key={story.href}>
                  <img
                    src={story.img}
                    width={800}
                    height={533}
                    loading="lazy"
                    decoding="async"
                    alt=""
                  />
                  <div>
                    <p className="cb-eyebrow">{story.category}</p>
                    <h3>{story.title}</h3>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* 9. Closing */}
        <section className="cb-section">
          <div
            className="cb-container"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 24,
              flexWrap: "wrap",
            }}
          >
            <div>
              <p className="cb-eyebrow">YOUR NEXT CHAPTER</p>
              <h2 style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)" }}>
                Build on better payment infrastructure.
              </h2>
            </div>
            <div className="cb-cta-row" style={{ marginBottom: 0 }}>
              <a className="cb-btn cb-btn-primary" href="/app/apply/">
                Get started →
              </a>
              <a className="cb-btn cb-btn-outline" href="/contact/">
                Talk to our team
              </a>
            </div>
          </div>
        </section>
      </main>

      <PreviewFooter prefix="cb" homeHref="/preview/concept-b/" />
    </div>
  );
}
