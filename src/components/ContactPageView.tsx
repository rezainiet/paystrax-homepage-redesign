"use client";

import { ArrowRight, ArrowUpRight, Clock, Mail, MessageSquare, Phone } from "lucide-react";
import { usePublishedContact } from "@/lib/usePublishedContact";
import { ApplyMerchantLink } from "./HomepageApplyHost";

export function ContactPageView() {
  const { telegramUrl, contactEmail, supportEmail, supportPhone, loaded } =
    usePublishedContact();

  return (
    <main id="main-content" className="hp-root">
      <section className="hp-hero hp-contact-hero">
        <div className="hp-container">
          <div className="hp-contact-hero-inner">
            <p className="hp-eyebrow">
              <span className="hp-dot" aria-hidden="true"></span>
              CONTACT PAYSTRAX
            </p>
            <h1>Talk with our team.</h1>
            <p className="hp-lead">
              Start a merchant eligibility review or reach our published communication channels directly.
            </p>
            <div className="hp-cta-row hp-contact-actions">
              <ApplyMerchantLink className="hp-btn hp-btn-primary" label="Apply as a merchant" />
              <a className="hp-btn hp-btn-outline" href="/app/login/">
                <span>Merchant log in</span>
                <ArrowRight size={15} aria-hidden="true" />
              </a>
            </div>
            <div className="hp-hero-notes hp-contact-notes">
              <span>
                <Clock size={14} aria-hidden="true" /> 8h response on Telegram
              </span>
              <span>
                <Mail size={14} aria-hidden="true" /> 48h response by email
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="hp-section hp-contact-section">
        <div className="hp-container">
          <div className="hp-contact-grid">
            <article className="hp-contact-card">
              <div className="hp-contact-card-head">
                <span className="hp-tag">
                  <MessageSquare size={13} aria-hidden="true" />
                  <span>Telegram</span>
                </span>
                <span className="hp-contact-sla">Fastest · ~8h</span>
              </div>
              <h2>Direct messaging</h2>
              <p className="hp-contact-desc">
                Message our merchant onboarding team on Telegram for quick pre-application questions or follow-ups.
              </p>
              <div className="hp-contact-card-foot">
                {telegramUrl ? (
                  <a
                    href={telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hp-btn hp-btn-outline hp-contact-action-btn"
                  >
                    <span>Open Telegram</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                ) : (
                  <p className="hp-contact-muted">
                    {loaded ? "Telegram channel unavailable." : "Loading channel..."}
                  </p>
                )}
              </div>
            </article>

            <article className="hp-contact-card">
              <div className="hp-contact-card-head">
                <span className="hp-tag">
                  <Mail size={13} aria-hidden="true" />
                  <span>Public Contact</span>
                </span>
                <span className="hp-contact-sla">Email · ~48h</span>
              </div>
              <h2>General &amp; onboarding</h2>
              <p className="hp-contact-desc">
                Reach our intake desk for new merchant partnerships, business models, and supported regions.
              </p>
              <div className="hp-contact-card-foot">
                {contactEmail ? (
                  <a href={`mailto:${contactEmail}`} className="hp-contact-link">
                    <Mail size={15} aria-hidden="true" />
                    <span>{contactEmail}</span>
                  </a>
                ) : (
                  <p className="hp-contact-muted">
                    {loaded ? "Public contact email unavailable." : "Loading email..."}
                  </p>
                )}
              </div>
            </article>

            <article className="hp-contact-card">
              <div className="hp-contact-card-head">
                <span className="hp-tag">
                  <Phone size={13} aria-hidden="true" />
                  <span>Merchant Support</span>
                </span>
                <span className="hp-contact-sla">Operations</span>
              </div>
              <h2>Operations desk</h2>
              <p className="hp-contact-desc">
                Existing merchants can contact operations for account verification, dashboard access, or support requests.
              </p>
              <div className="hp-contact-card-foot">
                {supportEmail ? (
                  <a href={`mailto:${supportEmail}`} className="hp-contact-link">
                    <Mail size={15} aria-hidden="true" />
                    <span>{supportEmail}</span>
                  </a>
                ) : (
                  <p className="hp-contact-muted">
                    {loaded ? "Merchant support email unavailable." : "Loading support..."}
                  </p>
                )}
                {supportPhone && (
                  <a href={`tel:${supportPhone}`} className="hp-contact-link">
                    <Phone size={15} aria-hidden="true" />
                    <span>{supportPhone}</span>
                  </a>
                )}
              </div>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}
