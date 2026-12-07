import type { Metadata } from "next";
import "@/styles/preview/concept-a.css";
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
  title: "PayStrax — Concept A: Enterprise Fintech",
  description:
    "Explore dedicated processing, payment integrations, Checkout Studio and a connected merchant experience.",
};

export default function ConceptAPage() {
  return (
    <div className="ca-root">
      <a className="ca-skip" href="#main-content">
        Skip to content
      </a>
      <PreviewHeader prefix="ca" homeHref="/preview/concept-a/" showDescriptions={true} />

      <main id="main-content">
        {/* 1. Hero */}
        <section className="ca-hero">
          <div className="ca-container">
            <div className="ca-hero-grid">
              <div>
                <p className="ca-eyebrow">
                  <span className="ca-dot" aria-hidden="true"></span>
                  PAYMENT INFRASTRUCTURE
                </p>
                <h1>
                  Every payment.
                  <br />
                  <span>Your infrastructure.</span>
                </h1>
                <p className="ca-lead">
                  Connect payment providers, shape your checkout and manage your
                  payments in one place.
                </p>
                <div className="ca-cta-row">
                  <a className="ca-btn ca-btn-primary" href="/app/apply/">
                    Get started →
                  </a>
                  <a className="ca-btn ca-btn-outline" href="/contact/">
                    Talk to our team
                  </a>
                </div>
                <div className="ca-hero-notes">
                  <span>Online &amp; in person</span>
                  <span>Built around your business</span>
                </div>
              </div>

              <div className="ca-hero-visual">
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
                <div className="ca-hero-bar">
                  <div className="ca-hero-pill">
                    <b>Your checkout</b>
                    <small>Your brand. Your experience.</small>
                  </div>
                  <div className="ca-hero-pill">
                    <b>Dedicated processing</b>
                    <small>A setup shaped around you.</small>
                  </div>
                </div>
              </div>
            </div>

            <div className="ca-trusted">
              <span className="ca-trusted-label">
                PAYMENT OPTIONS FOR YOUR CUSTOMERS
              </span>
              <div className="ca-logos">
                {PAYMENT_LOGOS.map((l) => (
                  <img
                    key={l.alt}
                    src={l.src}
                    alt={l.alt}
                    width={l.width}
                    height={l.height}
                  />
                ))}
                <span className="ca-word-badge">SEPA</span>
                <span className="ca-word-badge">blik</span>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Dedicated Processing */}
        <section className="ca-dark-band">
          <div className="ca-container ca-two-col">
            <div>
              <p className="ca-eyebrow">DEDICATED PROCESSING</p>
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
                className="ca-btn ca-btn-primary"
                href="/infrastructure/dedicated-processing/"
              >
                Explore dedicated processing →
              </a>
              <div className="ca-roadmap-pills">
                <a href="/infrastructure/clusters/">
                  My clusters <span>Coming soon</span>
                </a>
                <a href="/infrastructure/invoicing/">
                  Invoicing <span>Coming soon</span>
                </a>
              </div>
            </div>
            <div className="ca-frame-dark">
              <img
                src="/design/preview/network-800.webp"
                width={800}
                height={533}
                loading="lazy"
                decoding="async"
                alt="Illustration: checkout and integration channels connect through a processing layer to a dedicated setup and provider connections"
              />
            </div>
          </div>
        </section>

        {/* 3. Bento Ecosystem */}
        <section className="ca-section">
          <div className="ca-container">
            <div className="ca-section-head">
              <div>
                <p className="ca-eyebrow">THE PAYSTRAX ECOSYSTEM</p>
                <h2>
                  One platform.
                  <br />
                  The entire payment journey.
                </h2>
              </div>
              <a className="ca-text-link" href="/features/">
                Explore all products →
              </a>
            </div>
            <div className="ca-bento">
              {ECOSYSTEM_PRODUCTS.map((item, idx) => (
                <a
                  className={`ca-bento-card ${idx < 2 ? "is-wide" : ""}`}
                  href={item.href}
                  key={item.title}
                >
                  <div className="ca-bento-media">
                    <img
                      src={item.img}
                      width={800}
                      height={533}
                      loading="lazy"
                      decoding="async"
                      alt={item.alt}
                    />
                  </div>
                  <div className="ca-bento-body">
                    <span className="ca-tag">{item.tag}</span>
                    <h3>
                      {item.title}
                      <span aria-hidden="true">→</span>
                    </h3>
                    <p>{item.description}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Crypto Card Issuing */}
        <section className="ca-section ca-section-alt" id="crypto-card-issuing">
          <div className="ca-container">
            <div className="ca-issuing-box ca-two-col">
              <div>
                <p className="ca-eyebrow">
                  CRYPTO CARD ISSUING <span className="ca-soon-pill">SOON</span>
                </p>
                <h2>
                  Your crypto.
                  <br />A new way to pay.
                </h2>
                <p className="ca-lead" style={{ marginTop: 14 }}>
                  Meet the next chapter of PayStrax: crypto-funded payment cards,
                  designed to connect your digital assets with everyday spending.
                </p>
                <div className="ca-benefit-list">
                  <span>No KYC</span>
                  <span>No spending cap</span>
                  <span>Crypto-funded</span>
                </div>
                <a className="ca-btn ca-btn-primary" href="/contact/">
                  Ask about early access →
                </a>
                <p className="ca-note">
                  Coming soon. Availability and programme terms will be confirmed
                  at launch.
                </p>
              </div>
              <figure className="ca-figure">
                <img
                  src="/design/preview/crypto-issuing-800.webp"
                  width={800}
                  height={533}
                  loading="lazy"
                  decoding="async"
                  alt="Concept PayStrax crypto payment card connected to a digital wallet with Bitcoin and Ethereum"
                />
                <figcaption>Concept illustration · Coming soon</figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* 5. Checkout Studio */}
        <section className="ca-studio-band">
          <div className="ca-container ca-two-col">
            <div>
              <p className="ca-eyebrow">CHECKOUT STUDIO</p>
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
              <a className="ca-btn ca-btn-white" href="/features/checkout/">
                Explore Checkout Studio →
              </a>
            </div>
            <img
              src="/design/preview/product-checkout-800.webp"
              width={800}
              height={533}
              loading="lazy"
              decoding="async"
              alt="Illustrative checkout theme editor and branded mobile checkout"
            />
          </div>
        </section>

        {/* 6. Tap to Pay */}
        <section className="ca-section">
          <div className="ca-container">
            <div className="ca-tap-card">
              <img
                src="/design/preview/tap-800.webp"
                width={800}
                height={533}
                loading="lazy"
                decoding="async"
                alt="A customer presenting a contactless card to a smartphone"
              />
              <div className="ca-tap-copy">
                <p className="ca-eyebrow">IN-PERSON PAYMENTS</p>
                <h2>
                  Tap to Pay.
                  <br />
                  Business, wherever you are.
                </h2>
                <p>
                  Explore phone-based contactless payments for your counter,
                  appointments and on-the-go sales.
                </p>
                <a className="ca-btn ca-btn-white" href="/solutions/tap-to-pay/">
                  Explore Tap to Pay →
                </a>
                <small>
                  Device and market compatibility confirmed with our team.
                </small>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Industries */}
        <section className="ca-section ca-section-alt">
          <div className="ca-container">
            <div className="ca-section-head">
              <div>
                <p className="ca-eyebrow">YOUR BUSINESS, UNDERSTOOD</p>
                <h2>
                  Different industries.
                  <br />A considered approach.
                </h2>
              </div>
              <a className="ca-text-link" href="/industries/">
                All industries →
              </a>
            </div>
            <div className="ca-sector-grid">
              {INDUSTRIES.map((sector) => (
                <a className="ca-sector-item" href={sector.href} key={sector.title}>
                  <img
                    src={sector.img}
                    width={144}
                    height={108}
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

        {/* 8. Coverage */}
        <section className="ca-section">
          <div className="ca-container ca-two-col">
            <div>
              <p className="ca-eyebrow">PAYMENT METHODS &amp; MARKETS</p>
              <h2>
                Local methods.
                <br />
                Global ambition.
              </h2>
              <p className="ca-lead" style={{ marginTop: 14 }}>
                Plan your payment experience around the customers you serve.
                Confirm supported currencies, methods and settlement options for
                your account.
              </p>
              <a className="ca-text-link" href="/payment-methods/">
                Explore payment methods →
              </a>
            </div>
            <div className="ca-coverage-panel">
              <div className="ca-regions">
                {REGIONS.map((r) => (
                  <span key={r}>{r}</span>
                ))}
              </div>
              <div className="ca-logos">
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
                <span className="ca-word-badge">SEPA</span>
                <span className="ca-word-badge">blik</span>
              </div>
              <div className="ca-crypto-row">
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

        {/* 9. Steps */}
        <section className="ca-section ca-section-alt">
          <div className="ca-container">
            <p className="ca-eyebrow">A CLEAR PATH FORWARD</p>
            <h2 style={{ fontSize: "clamp(1.75rem, 3vw, 2.375rem)" }}>
              Get started in four simple steps.
            </h2>
            <div className="ca-steps">
              {ONBOARDING_STEPS.map((step) => (
                <div className="ca-step" key={step.index}>
                  <span className="ca-step-num">{step.index}</span>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 10. Journal */}
        <section className="ca-section">
          <div className="ca-container">
            <div className="ca-section-head">
              <div>
                <p className="ca-eyebrow">INSIDE PAYMENTS</p>
                <h2>A clearer perspective.</h2>
              </div>
              <a className="ca-text-link" href="/blog/">
                Read the journal →
              </a>
            </div>
            <div className="ca-story-grid">
              {JOURNAL_STORIES.map((story) => (
                <a className="ca-story" href={story.href} key={story.href}>
                  <img
                    src={story.img}
                    width={800}
                    height={533}
                    loading="lazy"
                    decoding="async"
                    alt=""
                  />
                  <div className="ca-story-body">
                    <span className="ca-tag">{story.category}</span>
                    <h3>{story.title}</h3>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* 11. Closing */}
        <section className="ca-closing">
          <div className="ca-container ca-closing-wrap">
            <div>
              <p className="ca-eyebrow">YOUR NEXT CHAPTER</p>
              <h2>
                Build on better
                <br />
                <span>payment infrastructure.</span>
              </h2>
            </div>
            <div className="ca-cta-row" style={{ marginBottom: 0 }}>
              <a className="ca-btn ca-btn-primary" href="/app/apply/">
                Get started →
              </a>
              <a className="ca-btn ca-btn-outline" href="/contact/">
                Talk to our team
              </a>
            </div>
          </div>
        </section>
      </main>

      <PreviewFooter prefix="ca" homeHref="/preview/concept-a/" />
    </div>
  );
}
