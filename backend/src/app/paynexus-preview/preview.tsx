"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight, ArrowUpRight, CalendarClock, CircleCheck, Code2, FileText,
} from "lucide-react";
import { PaystraxBrandLockup } from "@/components/marketing/BrandSignature";
import { brandTokens } from "@/components/marketing/brand-tokens";
import { DEFAULT_BRAND, type BrandConfig } from "@/lib/brand";

function PaymentFlow() {
  const [artUnavailable, setArtUnavailable] = useState(false);
  const image = useRef<HTMLImageElement>(null);

  useEffect(() => {
    // The image can fail before React attaches the error handler.
    if (image.current?.complete && image.current.naturalWidth === 0) setArtUnavailable(true);
  }, []);

  return (
    <figure className="ms-flow" id="ms-payment-flow" aria-labelledby="ms-flow-title" aria-describedby="ms-flow-note">
      <div className="ms-flow-art" data-art-fallback={artUnavailable}>
        {!artUnavailable && (
          <img ref={image} src="/paynexus-preview/artwork/hero-1200.webp"
            srcSet="/paynexus-preview/artwork/hero-720.webp 720w, /paynexus-preview/artwork/hero-1200.webp 1200w"
            sizes="(max-width: 680px) calc(100vw - 40px), (max-width: 1280px) 46vw, 558px"
            width={1200} height={1200}
            alt="A blue payment terminal with a floating card, shopping bags and coins."
            fetchPriority="high" onError={() => setArtUnavailable(true)} />
        )}
      </div>
      <ol className="ms-flow-labels" role="list">
        <li>
          <h3>Checkout</h3>
          <span className="ms-flow-amount">$48.00</span>
        </li>
        <li>
          <h3>Payment processing</h3>
          <span className="ms-flow-status ms-flow-approved"><CircleCheck size={14} aria-hidden="true" />Payment approved</span>
        </li>
        <li>
          <h3>Merchant view</h3>
          <span className="ms-flow-status ms-flow-scheduled"><CalendarClock size={14} aria-hidden="true" />Payout scheduled</span>
        </li>
      </ol>
      <figcaption className="ms-flow-note">
        <strong id="ms-flow-title">Illustrative payment flow.</strong>{" "}
        <span id="ms-flow-note">Example only. Payout timing depends on your account terms.</span>
      </figcaption>
    </figure>
  );
}
function SectionArtwork({ kind }: { kind: "support" | "review" }) {
  const base = "/paynexus-preview/artwork/" + kind;
  return (
    <figure className={kind === "support" ? "ms-art-stage ms-portal-visual" : "ms-art-stage ms-review-visual"}>
      <img className="ms-section-art"
      src={base + "-960.webp"}
      srcSet={base + "-480.webp 480w, " + base + "-960.webp 960w"}
      sizes={kind === "support" ? "(max-width: 680px) calc(100vw - 40px), (max-width: 1280px) 49vw, 611px" : "(max-width: 680px) calc(100vw - 40px), (max-width: 1280px) 43vw, 460px"}
      width={960} height={960} alt="" loading="lazy" decoding="async" />
    </figure>
  );
}
export function HomepagePreview({ brand }: { brand: BrandConfig }) {
  const platform = brand.sections.find(({ id }) => id === "platform");
  const review = brand.sections.find(({ id }) => id === "onboarding");
  const integration = brand.sections.find(({ id }) => id === "developers");
  const showReview = review?.visible || integration?.visible;
  const faq = brand.sections.find(({ id }) => id === "faq");
  const defaultPlatform = DEFAULT_BRAND.sections.find(({ id }) => id === "platform");
  const defaultReview = DEFAULT_BRAND.sections.find(({ id }) => id === "onboarding");
  const description = brand.heroDescription === DEFAULT_BRAND.heroDescription
    ? "Explore payment options for your business and understand the fees, reserves and settlement terms before you go live."
    : brand.heroDescription;
  const title = brand.heroTitle === DEFAULT_BRAND.heroTitle
    ? "Payment infrastructure for high-risk merchants."
    : brand.heroTitle;

  return (
    <>
      <div className="ms-home" style={brandTokens(brand)} id="ms-top">
        <a className="ms-skip" href="#ms-main">Skip to content</a>
        <header className="ms-header">
          <div className="ms-wrap ms-header-inner">
            <a href="#ms-top" aria-label={brand.name + " homepage preview"}><PaystraxBrandLockup brand={brand} size="lg" /></a>
            <nav aria-label="Homepage">
              <a href="#ms-payment-flow">Payment flow</a>
              {platform?.visible && <a href="#ms-portal">Merchant portal</a>}
              {showReview && <a href="#ms-review">Account review</a>}
            </nav>
          </div>
        </header>

        <main id="ms-main" tabIndex={-1}>
          <section className="ms-hero ms-wrap" aria-labelledby="ms-title">
            <div className="ms-hero-copy">
              <p className="ms-eyebrow"><span aria-hidden="true" />{brand.tagline}</p>
              <h1 id="ms-title">{title}</h1>
              <p className="ms-intro">{description}</p>
              <a href="/app/apply/" className="ms-cta">
                Request a merchant review <ArrowRight size={19} aria-hidden="true" />
              </a>
            </div>
            <PaymentFlow />
          </section>

          {platform?.visible && (
            <section className="ms-portal" id="ms-portal" aria-labelledby="ms-portal-title">
              <div className="ms-wrap ms-portal-inner">
                <div className="ms-portal-copy">
                  <h2 id="ms-portal-title">{platform.title === defaultPlatform?.title ? "Stay in touch with merchant operations." : platform.title}</h2>
                  <p>{platform.description === defaultPlatform?.description ? "Verify your work email to get a dedicated place for account questions and support conversations." : platform.description}</p>
                  <ul>
                    <li><CircleCheck size={18} aria-hidden="true" /> Ask about your application or account.</li>
                    <li><CircleCheck size={18} aria-hidden="true" /> Revisit earlier support conversations.</li>
                  </ul>
                </div>
                <SectionArtwork kind="support" />
              </div>
            </section>
          )}

          {showReview && (
            <section className={review?.visible ? "ms-wrap ms-review ms-review-with-art" : "ms-wrap ms-review"} id="ms-review" aria-labelledby="ms-review-title">
              <div className="ms-review-copy">
                <h2 id="ms-review-title">Know what to expect before you apply.</h2>
                <div className="ms-review-details">
                  {review?.visible && <div className="ms-review-item">
                    <FileText size={22} aria-hidden="true" />
                    <div><h3>{review.title === defaultReview?.title ? "What we review" : review.title}</h3>
                      <p>Share what you sell, where your customers are and how you need to get paid. Eligibility and account terms are confirmed during underwriting.</p>
                      <a href="/merchant-review">Merchant review guide <ArrowUpRight size={16} aria-hidden="true" /></a>
                    </div>
                  </div>}
                  {integration?.visible && <div className="ms-review-item">
                    <Code2 size={22} aria-hidden="true" />
                    <div><h3>{integration.title}</h3><p>{integration.description}</p></div>
                  </div>}
                </div>
              </div>
              {review?.visible && <SectionArtwork kind="review" />}
            </section>
          )}
          <section className="ms-dashboard-proof" aria-labelledby="ms-dashboard-title">
            <div className="ms-wrap ms-dashboard-inner">
              <div className="ms-dashboard-copy">
                <p className="ms-dashboard-kicker">Product walkthrough</p>
                <h2 id="ms-dashboard-title">A closer look at the merchant dashboard.</h2>
                <p>See how reporting is laid out in the sandbox: settlement volume over time, completed transactions, approval rate and average order value.</p>
                <p className="ms-dashboard-disclosure">Sample data only. These figures do not represent live processing, merchant performance or company totals.</p>
              </div>
              <figure className="ms-dashboard-frame">
                <picture>
                  <source media="(max-width: 680px)" srcSet="/paynexus-preview/artwork/dashboard-sandbox-mobile.webp"
                    width={760} height={1237} />
                  <img src="/paynexus-preview/artwork/dashboard-sandbox-desktop.webp" width={1120} height={805}
                    loading="lazy" decoding="async"
                    alt="Sandbox reporting example with a volume trend chart and four summary metrics. All figures are sample data." />
                </picture>
                <figcaption>Sandbox dashboard · illustrative data</figcaption>
              </figure>
            </div>
          </section>

          {faq?.visible && brand.faqs.length > 0 && (
            <section className="ms-merchant-faq" aria-labelledby="ms-faq-title">
              <div className="ms-wrap ms-merchant-faq-inner">
                <h2 id="ms-faq-title">{faq.title}</h2>
                <div className="ms-merchant-faq-list">
                  {brand.faqs.map(({ q, a }, index) => (
                    <details key={q + index}>
                      <summary>{q}</summary>
                      <p>{a}</p>
                    </details>
                  ))}
                </div>
              </div>
            </section>
          )}
        </main>

        <footer className="ms-footer">
          <div className="ms-wrap ms-footer-inner">
            <a href="#ms-top" aria-label={brand.name + " homepage preview"}><PaystraxBrandLockup brand={brand} size="sm" /></a>
            <p>{brand.footer}</p>
            <a href="/privacy">Information handling</a>
          </div>
        </footer>
      </div>
    </>
  );
}
