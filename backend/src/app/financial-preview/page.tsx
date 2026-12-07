import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { CheckoutPreview, DashboardPreview, HeroContent, Navbar, PreviewActions } from "./preview";
import { HomepageFooter, HomepageSections } from "./homepage-sections";
import instacart from "./assets/instacart.webp";
import salesforce from "./assets/salesforce.webp";
import amazon from "./assets/amazon.webp";
import slack from "./assets/slack.webp";
import shopify from "./assets/shopify.webp";
import google from "./assets/google.webp";
import lyft from "./assets/lyft.webp";
import zoom from "./assets/zoom.webp";
import styles from "./preview.module.css";

export const metadata: Metadata = {
  title: { absolute: "Financial infrastructure | Private visual preview" },
  robots: { index: false, follow: false },
};

const referenceBrands = [
  { name: "Instacart", art: instacart },
  { name: "Salesforce", art: salesforce },
  { name: "Amazon", art: amazon },
  { name: "Slack", art: slack },
  { name: "Shopify", art: shopify },
  { name: "Google", art: google },
  { name: "Lyft", art: lyft },
  { name: "Zoom", art: zoom },
];

function GradientBackground() {
  return (
    <div className={styles.backdrop} aria-hidden="true">
      <div className={styles.colorField}><div className={styles.colorMovement} /></div>
      <div className={styles.guideLines} />
    </div>
  );
}

function PartnerLogoGrid() {
  return (
    <section className={styles.partners} aria-labelledby="reference-brands-title">
      <h2 id="reference-brands-title">Reference logos for visual comparison</h2>
      <ul className={styles.logoGrid}>
        {referenceBrands.map(({ name, art }) => (
          <li key={name}><Image src={art} alt={name} loading="eager" unoptimized /></li>
        ))}
      </ul>
    </section>
  );
}

export default function FinancialPreviewPage() {
  if (process.env.NODE_ENV !== "development") notFound();

  return (
    <div className={styles.page}>
      <PreviewActions contactUrl="https://pay-strax.com/contact/">
        <Navbar />
        <main id="financial-main">
          <section className={styles.hero} aria-labelledby="financial-headline">
            <GradientBackground />
            <div className={styles.heroInner}>
              <HeroContent />
              <div className={styles.productStage} aria-label="Fictional product demonstrations">
                <DashboardPreview />
                <CheckoutPreview />
              </div>
            </div>
          </section>
          <PartnerLogoGrid />
          <HomepageSections />
        </main>
        <HomepageFooter />
      </PreviewActions>
    </div>
  );
}
