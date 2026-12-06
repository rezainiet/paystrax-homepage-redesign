"use client";

import { useState } from "react";
import { Mail, MessageSquare, Phone, ArrowRight } from "lucide-react";
import { usePublishedContact } from "@/lib/usePublishedContact";
import { MerchantApplicationModal } from "./MerchantApplicationModal";

export function ContactPageView() {
  const { telegramUrl, contactEmail, supportEmail, supportPhone, loaded } =
    usePublishedContact();
  const [applyOpen, setApplyOpen] = useState(false);

  return (
    <main id="main-content" className="hp-root">
      <section className="hp-hero" style={{ paddingBlock: "56px" }}>
        <div className="hp-container">
          <p className="hp-eyebrow">CONTACT PAYSTRAX</p>
          <h1>Talk with our team.</h1>
          <p className="hp-lead" style={{ marginTop: 14 }}>
            Start a merchant eligibility review or reach our published communication channels.
          </p>
          <div className="hp-cta-row">
            <button
              type="button"
              className="hp-btn hp-btn-primary"
              onClick={() => setApplyOpen(true)}
            >
              <span>Apply as a merchant</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
            <a className="hp-btn hp-btn-outline" href="/app/login/">
              Merchant log in
            </a>
          </div>
        </div>
      </section>

      <section className="hp-section">
        <div className="hp-container">
          <div className="hp-ecosystem-grid" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
            <div className="hp-eco-card" style={{ padding: 24 }}>
              <span className="hp-tag">
                <MessageSquare size={13} aria-hidden="true" />
                <span>Telegram</span>
              </span>
              <h2 style={{ fontSize: 19, marginTop: 10 }}>Direct messaging</h2>
              {telegramUrl ? (
                <a
                  href={telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hp-text-link"
                  style={{ marginTop: 12 }}
                >
                  Open Telegram →
                </a>
              ) : (
                <p style={{ marginTop: 10, fontSize: 14, color: "#425466" }}>
                  {loaded ? "Telegram channel unavailable." : "Loading channel..."}
                </p>
              )}
            </div>

            <div className="hp-eco-card" style={{ padding: 24 }}>
              <span className="hp-tag">
                <Mail size={13} aria-hidden="true" />
                <span>Public Contact</span>
              </span>
              <h2 style={{ fontSize: 19, marginTop: 10 }}>General &amp; onboarding</h2>
              {contactEmail ? (
                <a
                  href={`mailto:${contactEmail}`}
                  className="hp-text-link"
                  style={{ marginTop: 12 }}
                >
                  {contactEmail}
                </a>
              ) : (
                <p style={{ marginTop: 10, fontSize: 14, color: "#425466" }}>
                  {loaded ? "Public contact email unavailable." : "Loading email..."}
                </p>
              )}
            </div>

            <div className="hp-eco-card" style={{ padding: 24 }}>
              <span className="hp-tag">
                <Phone size={13} aria-hidden="true" />
                <span>Merchant Support</span>
              </span>
              <h2 style={{ fontSize: 19, marginTop: 10 }}>Operations desk</h2>
              {supportEmail ? (
                <a
                  href={`mailto:${supportEmail}`}
                  className="hp-text-link"
                  style={{ marginTop: 12 }}
                >
                  {supportEmail}
                </a>
              ) : (
                <p style={{ marginTop: 10, fontSize: 14, color: "#425466" }}>
                  {loaded ? "Merchant support email unavailable." : "Loading support..."}
                </p>
              )}
              {supportPhone && (
                <a
                  href={`tel:${supportPhone}`}
                  className="hp-text-link"
                  style={{ marginTop: 8 }}
                >
                  {supportPhone}
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      <MerchantApplicationModal open={applyOpen} onClose={() => setApplyOpen(false)} />
    </main>
  );
}
