"use client";

import { BRAND } from "@/config/brand";
import { BrandWordmark } from "@/components/BrandWordmark";
import { FooterCompanyDetails } from "@/components/FooterCompanyDetails";
import { MarketingPixel } from "@/components/MarketingPixel";
import { FOOTER_COLUMNS } from "@/data/homepage";
import { usePublishedContact } from "@/lib/usePublishedContact";

export function PreviewFooter({
  prefix,
  homeHref,
}: {
  prefix: "ca" | "cb" | "cc";
  homeHref: string;
}) {
  const { telegramUrl, contactEmail } = usePublishedContact();

  return (
    <footer className={`${prefix}-footer`}>
      <div className={homeHref === "/" ? "hp-container" : `${prefix}-container`}>
        <div className={`${prefix}-footer-top`}>
          <div className={`${prefix}-footer-brand`}>
            <a className={`${prefix}-wordmark`} href={homeHref} aria-label={`${BRAND.name} home`}>
              <span className={`${prefix}-brand-symbol`} aria-hidden="true">
                {BRAND.mark}
              </span>
              <BrandWordmark />
            </a>
            <p>
              Payment infrastructure
              <br />
              for your next chapter.
            </p>
            {telegramUrl ? (
              <a
                className={`${prefix}-footer-tg`}
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Talk to us on Telegram →
              </a>
            ) : (
              <span
                className={`${prefix}-footer-tg is-placeholder`}
                aria-disabled="true"
                title="Telegram channel unavailable"
              >
                Telegram — unavailable
              </span>
            )}
            {contactEmail ? (
              <a
                className={`${prefix}-footer-tg`}
                href={`mailto:${contactEmail}`}
                style={{ marginTop: 8 }}
              >
                {contactEmail}
              </a>
            ) : (
              <span
                className={`${prefix}-footer-tg is-placeholder`}
                aria-disabled="true"
                style={{ marginTop: 8 }}
              >
                Contact email — unavailable
              </span>
            )}
          </div>

          {FOOTER_COLUMNS.map((col) => (
            <div className={`${prefix}-footer-col`} key={col.heading}>
              <h2>{col.heading}</h2>
              <ul>
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className={`${prefix}-footer-bottom footer-company-bar`}>
          <div>
            <p className="footer-copyright">© 2026 {BRAND.copyrightOwner}.</p>
            <FooterCompanyDetails />
          </div>
          <div className="footer-utilities">
            <span>Connect. Collect. Grow.</span>
            {homeHref === "/" && <MarketingPixel />}
          </div>
        </div>
      </div>
    </footer>
  );
}
