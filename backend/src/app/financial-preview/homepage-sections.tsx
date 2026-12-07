import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Globe2 } from "lucide-react";
import network from "./assets/live/network.webp";
import accounts from "./assets/live/accounts.webp";
import gateway from "./assets/live/gateway.webp";
import checkout from "./assets/live/checkout.webp";
import payouts from "./assets/live/payouts.webp";
import kyc from "./assets/live/kyc.webp";
import company from "./assets/live/company.webp";
import card from "./assets/live/card.webp";
import tap from "./assets/live/tap.webp";
import cbd from "./assets/live/cbd.webp";
import supplements from "./assets/live/supplements.webp";
import adult from "./assets/live/adult.webp";
import gaming from "./assets/live/gaming.webp";
import forex from "./assets/live/forex.webp";
import digital from "./assets/live/digital.webp";
import articleCheckout from "./assets/live/article-checkout.webp";
import articleWebhooks from "./assets/live/article-webhooks.webp";
import articleLaunch from "./assets/live/article-launch.webp";
import visa from "./assets/live/visa.webp";
import mastercard from "./assets/live/mastercard.webp";
import applepay from "./assets/live/applepay.webp";
import googlepay from "./assets/live/googlepay.webp";
import bitcoin from "./assets/live/bitcoin.webp";
import ethereum from "./assets/live/ethereum.webp";
import tether from "./assets/live/tether.webp";
import solana from "./assets/live/solana.webp";
import styles from "./sections.module.css";

type Destination = { title: string; path: string };
type Card = Destination & { image: StaticImageData; description?: string; category?: string };
const live = (path: string) => `https://pay-strax.com${path}`;

const products = [
  { title: "Merchant Accounts", path: "/products/merchant-accounts/", image: accounts, description: "Set up payment processing around your business, markets and operational needs." },
  { title: "Payment Gateway", path: "/products/payment-gateway/", image: gateway, description: "Connect payment providers, track transactions and manage payment notifications." },
  { title: "Checkout Studio", path: "/features/checkout/", image: checkout, description: "Design a checkout with your branding and the payment options your customers use." },
  { title: "Crypto Payouts", path: "/features/payouts/", image: payouts, description: "Manage payouts using the digital currencies and networks enabled for your account." },
  { title: "KYC Management", path: "/products/kyc-management/", image: kyc, description: "Organize business information, documents and review during onboarding." },
  { title: "Company Setup", path: "/products/company-setup/", image: company, description: "Discuss company formation and payment setup as part of the same process." },
] satisfies Card[];

const industries = [
  { title: "CBD & Vape", path: "/industries/cbd-vape/", image: cbd },
  { title: "Nutra & Supplements", path: "/industries/supplements/", image: supplements },
  { title: "Adult", path: "/industries/adult/", image: adult },
  { title: "Gambling & Betting", path: "/industries/gaming/", image: gaming },
  { title: "Forex & Prop Firms", path: "/industries/forex/", image: forex },
  { title: "Crypto & Digital Products", path: "/industries/digital-products/", image: digital },
] satisfies Card[];

const journal = [
  { title: "What makes a clearer checkout?", path: "/blog/a-clearer-checkout/", image: articleCheckout, category: "Checkout" },
  { title: "Keep your store in sync with webhooks", path: "/blog/payment-webhooks-explained/", image: articleWebhooks, category: "Engineering" },
  { title: "A checklist for your integration launch", path: "/blog/store-integration-launch-checklist/", image: articleLaunch, category: "Guides" },
] satisfies Card[];

const steps = [
  { title: "Apply", description: "Tell us how your business operates and what you need to accept payments." },
  { title: "Complete KYC", description: "Provide the business information and documents required for review." },
  { title: "Set up your integration", description: "Confirm your terms, then configure and test your payment integration." },
  { title: "Start processing", description: "Launch your payment experience with support from our team." },
];

const cardMethods = [
  { name: "Visa", image: visa }, { name: "Mastercard", image: mastercard },
  { name: "Apple Pay", image: applepay }, { name: "Google Pay", image: googlepay },
  { name: "SEPA" }, { name: "BLIK" },
];
const digitalMethods = [
  { name: "Bitcoin", image: bitcoin }, { name: "Ethereum", image: ethereum },
  { name: "Tether", image: tether }, { name: "Solana", image: solana },
];
const regions = ["Europe", "North America", "LATAM", "Asia", "Africa", "Middle East"];

function ActionLink({ path, children }: { path: string; children: string }) {
  return <a className={styles.actionLink} href={live(path)}>{children}<ArrowUpRight size={17} aria-hidden="true" /></a>;
}

function SectionHeading({ id, title, description, action }: { id: string; title: string; description?: string; action?: Destination }) {
  return (
    <div className={styles.sectionHeading}>
      <div><h2 id={id}>{title}</h2>{description && <p>{description}</p>}</div>
      {action && <ActionLink path={action.path}>{action.title}</ActionLink>}
    </div>
  );
}

function MethodMarks({ items }: { items: { name: string; image?: StaticImageData }[] }) {
  return (
    <ul className={styles.methodMarks}>
      {items.map(({ name, image }) => (
        <li key={name}>{image ? <Image src={image} alt={name} loading="eager" unoptimized /> : <span>{name}</span>}</li>
      ))}
    </ul>
  );
}

function CardList({ cards, compact = false }: { cards: Card[]; compact?: boolean }) {
  return (
    <ul className={`${styles.cardGrid} ${compact ? styles.compactCards : ""}`}>
      {cards.map(({ title, path, image, description, category }) => (
        <li key={path}>
          <a className={styles.card} href={live(path)}>
            <Image className={styles.cardArt} src={image} alt="" sizes="(max-width: 560px) 100vw, (max-width: 860px) 50vw, 33vw" unoptimized />
            <div className={styles.cardCopy}>
              {category && <span className={styles.articleCategory}>{category}</span>}
              <h3>{title}<ArrowUpRight size={18} aria-hidden="true" /></h3>
              {description && <p>{description}</p>}
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function HomepageSections() {
  return (
    <>
      <section className={styles.acceptance} aria-labelledby="acceptance-title">
        <div className={`${styles.wrap} ${styles.acceptanceRow}`}>
          <h2 id="acceptance-title">Payment options for your customers</h2>
          <MethodMarks items={cardMethods} />
        </div>
      </section>

      <section id="infrastructure" className={styles.infrastructure} aria-labelledby="infrastructure-title">
        <div className={`${styles.wrap} ${styles.infrastructureGrid}`}>
          <div className={styles.sectionCopy}>
            <h2 id="infrastructure-title">Dedicated payment infrastructure</h2>
            <p>Connect your providers and plan processing around your markets, payment channels and operating requirements.</p>
            <ActionLink path="/infrastructure/dedicated-processing/">Explore dedicated processing</ActionLink>
            <ul className={styles.roadmap} aria-label="Upcoming infrastructure features">
              <li><a href={live("/infrastructure/clusters/")}><span>My clusters</span><small>Coming soon</small></a></li>
              <li><a href={live("/infrastructure/invoicing/")}><span>Invoicing</span><small>Coming soon</small></a></li>
            </ul>
          </div>
          <Image className={styles.featureArt} src={network} alt="Payment channels connecting through a dedicated processing layer to payment providers" sizes="(max-width: 760px) 100vw, 55vw" unoptimized />
        </div>
      </section>

      <section id="products" className={`${styles.wrap} ${styles.section}`} aria-labelledby="products-title">
        <SectionHeading id="products-title" title="The PayStrax ecosystem" description="Explore the tools for integrating, accepting and managing payments." action={{ title: "Explore all products", path: "/features/" }} />
        <CardList cards={products} />
      </section>

      <section id="crypto-cards" className={styles.issuing} aria-labelledby="issuing-title">
        <div className={`${styles.wrap} ${styles.featureGrid}`}>
          <div className={styles.sectionCopy}>
            <span className={styles.status}>Coming soon</span>
            <h2 id="issuing-title">Crypto-funded cards</h2>
            <p>PayStrax is developing a payment card that lets customers use digital assets for everyday spending.</p>
            <ActionLink path="/contact/">Ask about early access</ActionLink>
            <small className={styles.detail}>Availability and programme terms will be confirmed at launch.</small>
          </div>
          <Image className={styles.featureArt} src={card} alt="Concept illustration of a PayStrax payment card connected to a digital wallet" sizes="(max-width: 760px) 100vw, 50vw" unoptimized />
        </div>
      </section>

      <section id="checkout-studio" className={`${styles.wrap} ${styles.featureGrid} ${styles.featureRow}`} aria-labelledby="studio-title">
        <div className={styles.sectionCopy}>
          <h2 id="studio-title">Checkout Studio</h2>
          <p>Carry your storefront’s branding through to payment. Explore checkout themes, layouts and the payment options available to your business.</p>
          <ActionLink path="/features/checkout/">Explore Checkout Studio</ActionLink>
        </div>
        <Image className={styles.featureArt} src={checkout} alt="Checkout theme editor and mobile checkout preview" sizes="(max-width: 760px) 100vw, 50vw" unoptimized />
      </section>

      <section id="tap-to-pay" className={`${styles.wrap} ${styles.featureGrid} ${styles.featureRow} ${styles.artFirst}`} aria-labelledby="tap-title">
        <div className={styles.sectionCopy}>
          <h2 id="tap-title">Tap to Pay</h2>
          <p>Explore accepting contactless payments on a compatible phone at your counter, on appointments or on the go.</p>
          <ActionLink path="/solutions/tap-to-pay/">Explore Tap to Pay</ActionLink>
          <small className={styles.detail}>Confirm device and market compatibility with our team.</small>
        </div>
        <Image className={styles.featureArt} src={tap} alt="A customer tapping a contactless card against a smartphone" sizes="(max-width: 760px) 100vw, 50vw" unoptimized />
      </section>

      <section id="industries" className={styles.industrySurface} aria-labelledby="industries-title">
        <div className={`${styles.wrap} ${styles.section}`}>
          <SectionHeading id="industries-title" title="Payment solutions by industry" description="Explore payment considerations for the way your business operates." action={{ title: "Explore all industries", path: "/industries/" }} />
          <CardList cards={industries} compact />
        </div>
      </section>

      <section id="payment-methods" className={`${styles.wrap} ${styles.section} ${styles.marketGrid}`} aria-labelledby="markets-title">
        <div className={styles.sectionCopy}>
          <h2 id="markets-title">Payment methods and markets</h2>
          <p>Plan around where your customers are and how they pay. Confirm supported currencies, methods and settlement options for your account.</p>
          <ActionLink path="/payment-methods/">Explore payment methods</ActionLink>
          <ul className={styles.regions} aria-label="Markets discussed on the PayStrax homepage">
            {regions.map((region) => <li key={region}><Globe2 size={13} aria-hidden="true" />{region}</li>)}
          </ul>
        </div>
        <div className={styles.marketPanel}>
          <h3>Cards, wallets and local methods</h3>
          <MethodMarks items={cardMethods} />
          <div className={styles.marketDivider} />
          <h3>Digital assets</h3>
          <MethodMarks items={digitalMethods} />
          <p className={styles.detail}>Bank transfers and other local methods depend on your market and account.</p>
        </div>
      </section>

      <section id="onboarding" className={styles.onboarding} aria-labelledby="onboarding-title">
        <div className={`${styles.wrap} ${styles.section}`}>
          <SectionHeading id="onboarding-title" title="Get started in four steps" />
          <ol className={styles.stepList}>
            {steps.map(({ title, description }, index) => (
              <li key={title}>
                <span className={styles.stepNumber} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <h3>{title}</h3><p>{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="journal" className={`${styles.wrap} ${styles.section}`} aria-labelledby="journal-title">
        <SectionHeading id="journal-title" title="Inside payments" description="Articles on checkout design, payment engineering and launching an integration." action={{ title: "Read the journal", path: "/blog/" }} />
        <CardList cards={journal} />
      </section>

      <section className={styles.closeSection} aria-labelledby="get-started-title">
        <div className={styles.wrap}>
          <div className={styles.closeContent}>
            <h2 id="get-started-title">Build your payment setup</h2>
            <p>Start an application or talk to PayStrax about your market and processing needs.</p>
            <div className={styles.closeActions}>
              <Link className={styles.startLink} href="/register">Get started <ArrowRight size={17} aria-hidden="true" /></Link>
              <ActionLink path="/contact/">Talk to our team</ActionLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

const footerGroups = [
  { title: "Products", links: products },
  { title: "Infrastructure", links: [
    { title: "Dedicated processing", path: "/infrastructure/dedicated-processing/" }, { title: "Private network", path: "/solutions/private-network/" },
    { title: "My clusters · Soon", path: "/infrastructure/clusters/" }, { title: "Invoicing · Soon", path: "/infrastructure/invoicing/" },
    { title: "Payment methods", path: "/payment-methods/" }, { title: "API documentation", path: "/docs/" },
  ] },
  { title: "Industries", links: industries },
  { title: "Resources", links: [
    { title: "API documentation", path: "/docs/en/" }, { title: "Service status", path: "/status/?lang=en" },
    { title: "Journal", path: "/blog/" }, { title: "Integrations", path: "/integrations/" },
    { title: "Support", path: "/app/support/" }, { title: "FAQ", path: "/faq/" }, { title: "Pricing", path: "/pricing/" },
  ] },
  { title: "Company", links: [
    { title: "About us", path: "/about/" }, { title: "Contact", path: "/contact/" }, { title: "Privacy", path: "/privacy/" },
    { title: "Terms", path: "/terms/" }, { title: "Legal", path: "/legal/" },
  ] },
] satisfies { title: string; links: Destination[] }[];

export function HomepageFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.wrap}>
        <div className={styles.footerIntro}>
          <div><a className={styles.footerWordmark} href={live("/")}>PayStrax</a><p>Payment infrastructure for your business.</p></div>
          <a className={styles.actionLink} href="https://t.me/Paystrax_manager">Talk to us on Telegram <ArrowUpRight size={17} aria-hidden="true" /></a>
        </div>
        <nav className={styles.footerNav} aria-label="Footer navigation">
          {footerGroups.map(({ title, links }) => (
            <div key={title}>
              <h2>{title}</h2>
              <ul>{links.map((link) => <li key={link.path}><a href={live(link.path)}>{link.title}</a></li>)}</ul>
            </div>
          ))}
        </nav>
        <div className={styles.footerBottom}><p>© {new Date().getFullYear()} PayStrax</p><a href={live("/legal/")}>Operator and legal information <ArrowUpRight size={13} aria-hidden="true" /></a></div>
      </div>
    </footer>
  );
}
