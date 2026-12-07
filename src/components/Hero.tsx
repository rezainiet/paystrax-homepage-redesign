export function Hero() {
  return (
    <section className="home-hero">
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="status-dot"></span> PAYMENT INFRASTRUCTURE
          </p>
          <h1>
            Every payment.
            <br />
            <span>Your infrastructure.</span>
          </h1>
          <p className="lead">
            Connect payment providers, shape your checkout and manage your
            payments in one place.
          </p>
          <div className="button-row">
            <a className="button primary" href="/app/apply/">
              Get started <span>↗</span>
            </a>
            <a className="button outline" href="/contact/">
              Talk to our team <span>→</span>
            </a>
          </div>
          <div className="hero-notes">
            <span>Online &amp; in person</span>
            <span>Built around your business</span>
          </div>
        </div>
        <div className="hero-workspace">
          <div className="floating-label label-checkout">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 6h16v12H4zM4 10h16m-12 5h3" />
            </svg>
            <span>
              <b>Your checkout</b>
              <small>Your brand. Your experience.</small>
            </span>
          </div>
          <img
            className="hero-dashboard"
            src="/design/hd/product-gateway.webp"
            width={800}
            height={520}
            alt="Illustrative PayStrax dashboard with payment methods and transaction tracking"
            fetchPriority="high"
          />
          <p className="art-caption">Illustrative product interface</p>
          <div className="floating-label label-processing">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M8 4H4v16h4m8-16h4v16h-4M9 8l-3 4 3 4m6-8 3 4-3 4" />
            </svg>
            <span>
              <b>Dedicated processing</b>
              <small>A setup shaped around you.</small>
            </span>
          </div>
        </div>
      </div>
      <div className="container trusted">
        <span>
          PAYMENT OPTIONS
          <br />
          FOR YOUR CUSTOMERS
        </span>
        <div className="payment-logos">
          <img
            src="/artwork/reference-v2/visa.svg"
            alt="Visa"
            width={85}
            height={32}
            loading="lazy"
          />
          <img
            src="/artwork/reference-v2/mastercard.svg"
            alt="Mastercard"
            width={85}
            height={32}
            loading="lazy"
          />
          <img
            src="/artwork/reference-v2/applepay.svg"
            alt="Apple Pay"
            width={85}
            height={32}
            loading="lazy"
          />
          <img
            src="/artwork/reference-v2/googlepay.svg"
            alt="Google Pay"
            width={85}
            height={32}
            loading="lazy"
          />
          <span className="sepa-word">SEPA</span>
          <span className="blik-word">blik</span>
        </div>
      </div>
    </section>
  );
}
