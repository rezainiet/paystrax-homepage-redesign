export function Coverage() {
  return (
    <section className="coverage">
      <div className="container two-col">
        <div>
          <p className="eyebrow">PAYMENT METHODS &amp; MARKETS</p>
          <h2>
            Local methods.
            <br />
            Global ambition.
          </h2>
          <p>
            Plan your payment experience around the customers you serve. Confirm
            supported currencies, methods and settlement options for your
            account.
          </p>
          <a className="text-link" href="/payment-methods/">
            Explore payment methods ↗
          </a>
        </div>
        <div className="coverage-panel">
          <div className="region-list">
            <span>Europe</span>
            <span>North America</span>
            <span>LATAM</span>
            <span>Asia</span>
            <span>Africa</span>
            <span>Middle East</span>
          </div>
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
          <div className="crypto-logos">
            <img
              src="/artwork/reference-v2/bitcoin.svg"
              alt="Bitcoin"
              width={32}
              height={32}
              loading="lazy"
            />
            <img
              src="/artwork/reference-v2/ethereum.svg"
              alt="Ethereum"
              width={32}
              height={32}
              loading="lazy"
            />
            <img
              src="/artwork/reference-v2/tether.svg"
              alt="Tether"
              width={32}
              height={32}
              loading="lazy"
            />
            <img
              src="/artwork/reference-v2/solana.svg"
              alt="Solana"
              width={32}
              height={32}
              loading="lazy"
            />
            <span>Bank transfers &amp; local methods</span>
          </div>
        </div>
      </div>
    </section>
  );
}
