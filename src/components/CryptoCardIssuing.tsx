export function CryptoCardIssuing() {
  return (
    <section
      className="issuing-feature section"
      id="crypto-card-issuing"
      aria-labelledby="issuing-title"
    >
      <div className="container two-col">
        <div>
          <p className="eyebrow">
            CRYPTO CARD ISSUING <span className="issuing-soon">SOON</span>
          </p>
          <h2 id="issuing-title">
            Your crypto.
            <br />A new way to pay.
          </h2>
          <p className="lead">
            Meet the next chapter of Paystrax: crypto-funded payment cards,
            designed to connect your digital assets with everyday spending.
          </p>
          <div className="issuing-benefits">
            <span>No KYC</span>
            <span>No spending cap</span>
            <span>Crypto-funded</span>
          </div>
          <a className="button primary" href="/contact/">
            Ask about early access ↗
          </a>
          <p className="issuing-note">
            Coming soon. Availability and programme terms will be confirmed at
            launch.
          </p>
        </div>
        <figure className="issuing-art">
          <img
            src="/design/hd/crypto-issuing.webp"
            width={1536}
            height={1024}
            loading="lazy"
            alt="Concept Paystrax crypto payment card connected to a digital wallet with Bitcoin and Ethereum"
          />
          <figcaption>Concept illustration · Coming soon</figcaption>
        </figure>
      </div>
    </section>
  );
}
