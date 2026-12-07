import type { Metadata } from "next";
import "@/styles/preview/concept-c.css";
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
  title: "PayStrax — Concept C: Modern Minimal Fintech",
  description:
    "Explore dedicated processing, payment integrations, Checkout Studio and a connected merchant experience.",
};

export default function ConceptCPage() {
  return (
    <div className="cc-root">
      <a className="cc-skip" href="#main-content">
        Skip to content
      </a>
      <PreviewHeader prefix="cc" homeHref="/preview/concept-c/" showDescriptions={false} />

      <main id="main-content">
        {/* 1. Centered Editorial Hero */}
        <section className="cc-hero">
          <div className="cc-container">
            <div className="cc-hero-top">
              <span className="cc-eyebrow">PAYMENT INFRASTRUCTURE</span>
              <h1>
                Every payment.
                <br />
                <span>Your infrastructure.</span>
              </h1>
              <p className="cc-lead">
                Connect payment providers, shape your checkout and manage your
                payments in one place.
              </p>
              <div className="cc-cta-row">
                <a className="cc-btn cc-btn-primary" href="/app/apply/">
                  Get started →
                </a>
                <a className="cc-btn cc-btn-outline" href="/contact/">
                  Talk to our team
                </a>
              </div>
              <div className="cc-notes">
                <span>Online &amp; in person</span>
                <span>·</span>
                <span>Built around your business</span>
              </div>
            </div>

            <div className="cc-hero-showcase">
              <img
                src="/design/preview/product-gateway-800.webp"
                srcSet="/design/preview/product-gateway-480.webp 480w, /design/preview/product-gateway-800.webp 800w"
                sizes="(max-width: 768px) 100vw, 920px"
                width={800}
                height={533}
                alt="Illustrative PayStrax dashboard with payment methods and transaction tracking"
                fetchPriority="high"
                decoding="sync"
              />
            </div>

            <div className="cc-logos-bar">
              <span>PAYMENT OPTIONS FOR YOUR CUSTOMERS</span>
              <div className="cc-logos">
                {PAYMENT_LOGOS.map((l) => (
                  <img
                    key={l.alt}
                    src={l.src}
                    alt={l.alt}
                    width={l.width}
                    height={l.height}
                  />
                ))}
                <span className="cc-word-badge">SEPA</span>
                <span className="cc-word-badge">blik</span>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Dedicated Processing */}
        <section className="cc-section cc-section-white">
          <div className="cc-container cc-two-col">
            <div>
              <span className="cc-eyebrow">DEDICATED PROCESSING</span>
              <h2>
                A dedicated foundation
                <br />
                for your payments.
              </h2>
              <p className="cc-body">
                Bring your markets, payment methods and processing requirements
                into one considered infrastructure setup.
              </p>
              <a
                className="cc-btn cc-btn-primary"
                href="/infrastructure/dedicated-processing/"
              >
                Explore dedicated processing →
              </a>
              <div className="cc-pills">
                <a href="/infrastructure/clusters/">My clusters · Coming soon</a>
                <a href="/infrastructure/invoicing/">Invoicing · Coming soon</a>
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

        {/* 3. Horizontal Product Rows */}
        <section className="cc-section">
          <div className="cc-container">
            <div className="cc-section-head">
              <div>
                <span className="cc-eyebrow">THE PAYSTRAX ECOSYSTEM</span>
                <h2>
                  One platform.
                  <br />
                  The entire payment journey.
                </h2>
              </div>
              <a className="cc-link" href="/features/">
                Explore all products →
              </a>
            </div>
            <div className="cc-product-list">
              {ECOSYSTEM_PRODUCTS.map((item) => (
                <a className="cc-product-row" href={item.href} key={item.title}>
                  <img
                    src={item.img}
                    width={280}
                    height={192}
                    loading="lazy"
                    decoding="async"
                    alt={item.alt}
                  />
                  <div>
                    <h3>{item.title} →</h3>
                    <p>{item.description}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Crypto Card Issuing */}
        <section className="cc-section cc-section-white" id="crypto-card-issuing">
          <div className="cc-container cc-two-col">
            <div>
              <span className="cc-eyebrow">CRYPTO CARD ISSUING · SOON</span>
              <h2>
                Your crypto.
                <br />A new way to pay.
              </h2>
              <p className="cc-body">
                Meet the next chapter of PayStrax: crypto-funded payment cards,
                designed to connect your digital assets with everyday spending.
              </p>
              <div className="cc-pills">
                <span>No KYC</span>
                <span>No spending cap</span>
                <span>Crypto-funded</span>
              </div>
              <a className="cc-btn cc-btn-primary" href="/contact/">
                Ask about early access →
              </a>
              <p
                style={{
                  fontSize: 12.5,
                  color: "var(--cc-ink-muted)",
                  marginTop: 12,
                }}
              >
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
        <section className="cc-section">
          <div className="cc-container cc-two-col">
            <img
              src="/design/preview/product-checkout-800.webp"
              width={800}
              height={533}
              loading="lazy"
              decoding="async"
              alt="Illustrative checkout theme editor and branded mobile checkout"
            />
            <div>
              <span className="cc-eyebrow">CHECKOUT STUDIO</span>
              <h2>
                Your checkout.
                <br />
                Your identity.
              </h2>
              <p className="cc-body">
                Give your customers a consistent experience, from your storefront
                to the final payment step. Explore branding, layouts and payment
                options.
              </p>
              <a className="cc-btn cc-btn-outline" href="/features/checkout/">
                Explore Checkout Studio →
              </a>
            </div>
          </div>
        </section>

        <section className="cc-section cc-section-white">
          <div className="cc-container cc-two-col">
            <div>
              <span className="cc-eyebrow">IN-PERSON PAYMENTS</span>
              <h2>
                Tap to Pay.
                <br />
                Business, wherever you are.
              </h2>
              <p className="cc-body">
                Explore phone-based contactless payments for your counter,
                appointments and on-the-go sales.
              </p>
              <a className="cc-btn cc-btn-primary" href="/solutions/tap-to-pay/">
                Explore Tap to Pay →
              </a>
              <p
                style={{
                  fontSize: 12.5,
                  color: "var(--cc-ink-muted)",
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
        <section className="cc-section">
          <div className="cc-container">
            <div className="cc-section-head">
              <div>
                <span className="cc-eyebrow">YOUR BUSINESS, UNDERSTOOD</span>
                <h2>
                  Different industries.
                  <br />A considered approach.
                </h2>
              </div>
              <a className="cc-link" href="/industries/">
                All industries →
              </a>
            </div>
            <div className="cc-industries">
              {INDUSTRIES.map((sector) => (
                <a className="cc-industry" href={sector.href} key={sector.title}>
                  <h3>{sector.title}</h3>
                  <span aria-hidden="true">→</span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Coverage */}
        <section className="cc-section cc-section-white">
          <div className="cc-container cc-two-col">
            <div>
              <span className="cc-eyebrow">PAYMENT METHODS &amp; MARKETS</span>
              <h2>
                Local methods.
                <br />
                Global ambition.
              </h2>
              <p className="cc-body">
                Plan your payment experience around the customers you serve.
                Confirm supported currencies, methods and settlement options for
                your account.
              </p>
              <a className="cc-link" href="/payment-methods/">
                Explore payment methods →
              </a>
            </div>
            <div className="cc-coverage-box">
              <div className="cc-pills" style={{ margin: 0 }}>
                {REGIONS.map((r) => (
                  <span key={r}>{r}</span>
                ))}
              </div>
              <div className="cc-logos">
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
                <span className="cc-word-badge">SEPA</span>
                <span className="cc-word-badge">blik</span>
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 12,
                  paddingTop: 14,
                  borderTop: "1px solid var(--cc-border)",
                  fontSize: 13.5,
                  color: "var(--cc-ink-muted)",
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
        <section className="cc-section">
          <div className="cc-container">
            <span className="cc-eyebrow">A CLEAR PATH FORWARD</span>
            <h2 style={{ fontSize: "clamp(1.75rem, 2.8vw, 2.25rem)" }}>
              Get started in four simple steps.
            </h2>
            <div className="cc-steps">
              {ONBOARDING_STEPS.map((s) => (
                <div className="cc-step" key={s.index}>
                  <span className="cc-step-num">{s.index}</span>
                  <h3>{s.title}</h3>
                  <p>{s.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="cc-section cc-section-white">
          <div className="cc-container">
            <div className="cc-section-head">
              <div>
                <span className="cc-eyebrow">INSIDE PAYMENTS</span>
                <h2>A clearer perspective.</h2>
              </div>
              <a className="cc-link" href="/blog/">
                Read the journal →
              </a>
            </div>
            <div className="cc-journal">
              {JOURNAL_STORIES.map((story) => (
                <a className="cc-story" href={story.href} key={story.href}>
                  <img
                    src={story.img}
                    width={800}
                    height={533}
                    loading="lazy"
                    decoding="async"
                    alt=""
                  />
                  <div>
                    <span className="cc-eyebrow">{story.category}</span>
                    <h3>{story.title}</h3>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* 9. Closing */}
        <section className="cc-section">
          <div
            className="cc-container"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 24,
              flexWrap: "wrap",
            }}
          >
            <div>
              <span className="cc-eyebrow">YOUR NEXT CHAPTER</span>
              <h2 style={{ fontSize: "clamp(1.75rem, 3vw, 2.25rem)" }}>
                Build on better payment infrastructure.
              </h2>
            </div>
            <div className="cc-cta-row" style={{ marginBottom: 0 }}>
              <a className="cc-btn cc-btn-primary" href="/app/apply/">
                Get started →
              </a>
              <a className="cc-btn cc-btn-outline" href="/contact/">
                Talk to our team
              </a>
            </div>
          </div>
        </section>
      </main>

      <PreviewFooter prefix="cc" homeHref="/preview/concept-c/" />
    </div>
  );
}
