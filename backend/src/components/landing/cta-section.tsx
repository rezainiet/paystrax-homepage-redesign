"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";

export function CtaSection({ contactUrl }: { contactUrl: string }) {

  return (
    <section className="mh-wrap mh-final" aria-labelledby="merchant-next">
      <div className="mh-final-card">
        <div>
          <p className="mh-kicker"><span />Merchant applications</p>
          <h2 id="merchant-next">Tell us what your business needs.</h2>
          <p>Share your business details, markets and payment requirements so we can review your application.</p>
        </div>
        <div className="mh-actions mh-final-actions">
          <a href="/app/apply/" className="mh-button mh-button-light">
            Start an application <ArrowRight size={17} aria-hidden="true" />
          </a>
          <a className="mh-text-link" href={contactUrl} target="_blank" rel="noopener noreferrer">Talk on Telegram <ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  );
}
