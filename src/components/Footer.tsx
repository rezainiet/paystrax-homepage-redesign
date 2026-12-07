"use client";

import { BRAND } from "@/config/brand";
import { FooterCompanyDetails } from "@/components/FooterCompanyDetails";
import { BrandWordmark } from "@/components/BrandWordmark";
import { MarketingPixel } from "@/components/MarketingPixel";
import { usePublishedContact } from "@/lib/usePublishedContact";

export function Footer() {
  const { telegramUrl, contactEmail } = usePublishedContact();
  return (
    <footer className="site-footer">
      <div className="container footer-top">
        <div>
          <a className="wordmark" href="/" aria-label={`${BRAND.name} home`}>
            <span className="brand-symbol" aria-hidden="true">{BRAND.mark}</span>
            <BrandWordmark />
          </a>
          <p>
            Payment infrastructure
            <br />
            for your next chapter.
          </p>
          {telegramUrl ? (
            <a className="text-link" href={telegramUrl} target="_blank" rel="noopener noreferrer">
              Talk to us on Telegram ↗
            </a>
          ) : (
            <span className="text-link" aria-disabled="true" style={{ opacity: 0.72, cursor: "default" }}>
              Telegram — unavailable
            </span>
          )}
          {contactEmail ? (
            <a className="text-link" href={`mailto:${contactEmail}`} style={{ display: "block", marginTop: 6 }}>
              {contactEmail}
            </a>
          ) : (
            <span className="text-link" aria-disabled="true" style={{ display: "block", marginTop: 6, opacity: 0.72, cursor: "default" }}>
              Contact email — unavailable
            </span>
          )}
        </div>
        <div className="footer-col">
          <h2>Products</h2>
          <a href="/products/merchant-accounts/">Merchant Accounts</a>
          <a href="/products/payment-gateway/">Payment Gateway</a>
          <a href="/features/checkout/">Checkout Studio</a>
          <a href="/features/payouts/">Crypto Payouts</a>
          <a href="/products/kyc-management/">KYC Management</a>
          <a href="/products/company-setup/">Company Setup</a>
        </div>
        <div className="footer-col">
          <h2>Infrastructure</h2>
          <a href="/infrastructure/dedicated-processing/">
            Dedicated processing
          </a>
          <a href="/solutions/private-network/">Private network</a>
          <a href="/infrastructure/clusters/">My clusters · Soon</a>
          <a href="/infrastructure/invoicing/">Invoicing · Soon</a>
          <a href="/payment-methods/">Payment methods</a>
          <a href="/docs/">API Documentation</a>
        </div>
        <div className="footer-col">
          <h2>Industries</h2>
          <a href="/industries/cbd-vape/">CBD &amp; Vape</a>
          <a href="/industries/supplements/">Nutra &amp; Supplements</a>
          <a href="/industries/adult/">Adult</a>
          <a href="/industries/gaming/">Gambling &amp; Betting</a>
          <a href="/industries/forex/">Forex &amp; Prop Firms</a>
          <a href="/industries/digital-products/">Crypto &amp; Digital Products</a>
        </div>
        <div className="footer-col">
          <h2>Resources</h2>
          <a href="/docs/en/">API Documentation</a>
          <a href="/status/?lang=en">Service status</a>
          <a href="/blog/">Journal</a>
          <a href="/integrations/">Integrations</a>
          <a href="/app/support/">Support</a>
          <a href="/faq/">FAQ</a>
          <a href="/pricing/">Pricing</a>
        </div>
        <div className="footer-col">
          <h2>Company</h2>
          <a href="/about/">About us</a>
          <a href="/contact/">Contact</a>
          <a href="/privacy/">Privacy</a>
          <a href="/terms/">Terms</a>
          <a href="/legal/">Legal</a>
        </div>
      </div>
      <div className="container footer-bottom footer-company-bar">
        <div>
          <p className="footer-copyright">© 2026 {BRAND.copyrightOwner}.</p>
          <FooterCompanyDetails />
        </div>
        <div className="footer-utilities">
          <span>Connect. Collect. Grow.</span>
          <MarketingPixel />
        </div>
      </div>
    </footer>
  );
}
