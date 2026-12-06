const PRODUCTS = [
  {
    href: "/products/merchant-accounts/",
    src: "/design/hd/product-accounts.webp",
    alt: "Illustration of Merchant Accounts",
    title: "Merchant Accounts",
    description:
      "A payment setup shaped around your business, markets and processing needs.",
  },
  {
    href: "/products/payment-gateway/",
    src: "/design/hd/product-gateway.webp",
    alt: "Illustration of Payment Gateway",
    title: "Payment Gateway",
    description:
      "Bring your payment integration, transaction tracking and notifications together.",
  },
  {
    href: "/features/checkout/",
    src: "/design/hd/product-checkout.webp",
    alt: "Illustration of Checkout Studio",
    title: "Checkout Studio",
    description:
      "Create a checkout that feels like your brand, across payment methods.",
  },
  {
    href: "/features/payouts/",
    src: "/design/hd/product-crypto.webp",
    alt: "Illustration of Crypto Payouts",
    title: "Crypto Payouts",
    description:
      "Manage your payout workflow with the currencies and networks enabled for your account.",
  },
  {
    href: "/products/kyc-management/",
    src: "/design/hd/product-kyc.webp",
    alt: "Illustration of KYC Management",
    title: "KYC Management",
    description:
      "A clear path from business information to document review and onboarding.",
  },
  {
    href: "/products/company-setup/",
    src: "/design/hd/product-company.webp",
    alt: "Illustration of Company Setup",
    title: "Company Setup",
    description:
      "Discuss company formation requirements alongside your payment setup.",
  },
];

export function Ecosystem() {
  return (
    <section className="section ecosystem">
      <div className="container">
        <div className="section-heading">
          <div>
            <p className="eyebrow">THE PAYSTRAX ECOSYSTEM</p>
            <h2>
              One platform.
              <br />
              The entire payment journey.
            </h2>
          </div>
          <a className="text-link" href="/features/">
            Explore all products ↗
          </a>
        </div>
        <div className="ecosystem-grid">
          {PRODUCTS.map((item) => (
            <a className="ecosystem-card" href={item.href} key={item.title}>
              <div className="product-image">
                <img
                  src={item.src}
                  alt={item.alt}
                  width={800}
                  height={520}
                  loading="lazy"
                />
              </div>
              <div>
                <h3>
                  {item.title}
                  <span>↗</span>
                </h3>
                <p>{item.description}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
