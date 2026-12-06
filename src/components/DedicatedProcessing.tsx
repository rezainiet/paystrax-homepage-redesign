export function DedicatedProcessing() {
  return (
    <section className="dedicated dark">
      <div className="container two-col">
        <div>
          <p className="eyebrow">DEDICATED PROCESSING</p>
          <h2>
            A dedicated foundation
            <br />
            for your payments.
          </h2>
          <p>
            Bring your markets, payment methods and processing requirements into
            one considered infrastructure setup.
          </p>
          <a className="button primary" href="/infrastructure/dedicated-processing/">
            Explore dedicated processing ↗
          </a>
          <div className="roadmap-pills">
            <a href="/infrastructure/clusters/">
              My clusters <span>Coming soon</span>
            </a>
            <a href="/infrastructure/invoicing/">
              Invoicing <span>Coming soon</span>
            </a>
          </div>
        </div>
        <div className="network-visual">
          <img
            src="/design/hd/network.webp"
            alt="Illustration: checkout and integration channels connect through a processing layer to a dedicated setup and provider connections"
            width={800}
            height={520}
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}
