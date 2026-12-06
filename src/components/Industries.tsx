const SECTORS = [
  { href: "/industries/cbd-vape/", src: "/design/cbd.webp", title: "CBD & Vape" },
  {
    href: "/industries/supplements/",
    src: "/design/supplements.webp",
    title: "Nutra & Supplements",
  },
  { href: "/industries/adult/", src: "/design/adult.webp", title: "Adult" },
  {
    href: "/industries/gaming/",
    src: "/design/gaming.webp",
    title: "Gambling & Betting",
  },
  {
    href: "/industries/forex/",
    src: "/design/forex.webp",
    title: "Forex & Prop Firms",
  },
  {
    href: "/industries/digital-products/",
    src: "/design/crypto.webp",
    title: "Crypto & Digital Products",
  },
];

export function Industries() {
  return (
    <section className="section">
      <div className="container">
        <div className="section-heading">
          <div>
            <p className="eyebrow">YOUR BUSINESS, UNDERSTOOD</p>
            <h2>
              Different industries.
              <br />A considered approach.
            </h2>
          </div>
          <a className="text-link" href="/industries/">
            All industries ↗
          </a>
        </div>
        <div className="sector-grid">
          {SECTORS.map((sector) => (
            <a className="sector" href={sector.href} key={sector.title}>
              <div>
                <img
                  src={sector.src}
                  alt=""
                  width={600}
                  height={400}
                  loading="lazy"
                />
              </div>
              <h3>
                {sector.title} <span>↗</span>
              </h3>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
