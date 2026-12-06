export function CheckoutStudio() {
  return (
    <section className="studio-band">
      <div className="container two-col">
        <div>
          <p className="eyebrow">CHECKOUT STUDIO</p>
          <h2>
            Your checkout.
            <br />
            Your identity.
          </h2>
          <p>
            Give your customers a consistent experience, from your storefront to
            the final payment step. Explore branding, layouts and payment
            options.
          </p>
          <a className="button white" href="/features/checkout/">
            Explore Checkout Studio ↗
          </a>
        </div>
        <img
          src="/design/hd/product-checkout.webp"
          width={800}
          height={520}
          alt="Illustrative checkout theme editor and branded mobile checkout"
          loading="lazy"
        />
      </div>
    </section>
  );
}
