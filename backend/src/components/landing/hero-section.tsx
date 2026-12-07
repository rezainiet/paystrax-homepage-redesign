"use client";

import Image from "next/image";
import { ArrowDown, ArrowRight } from "lucide-react";

type HeroContent = {
  publishedTitle?: string;
  description: string;
  contactUrl: string;
};

export function HeroSection({ content }: { content: HeroContent }) {

  return (
    <section className="mh-hero" aria-labelledby="paystrax-title">
      <div className="mh-wrap mh-hero-grid">
        <div className="mh-hero-copy">
          <p className="mh-kicker"><span />Merchant payment setup</p>
          <h1 id="paystrax-title">
            {content.publishedTitle ? <span className="mh-published-title">{content.publishedTitle}</span> : (
              <>Find the right<br className="mh-desktop-break" /> <em> payment setup</em><br className="mh-desktop-break" /> for your business.</>
            )}
          </h1>
          <p className="mh-lead">{content.description}</p>
          <div className="mh-actions">
            <a href="/app/apply/" className="mh-button mh-button-primary">
              Submit merchant application <ArrowRight size={17} aria-hidden="true" />
            </a>
            <a className="mh-text-link" href="#how-it-works">See how it works <ArrowDown size={16} aria-hidden="true" /></a>
          </div>
        </div>
        <figure className="mh-hero-art">
          <Image
            src="/paystrax/homepage/payment-counter.webp"
            alt="A merchant using a smartphone at a payment counter lit in violet and orange"
            width={1200}
            height={900}
            sizes="(max-width: 820px) 94vw, (max-width: 1250px) 46vw, 590px"
            priority
          />
          <figcaption>Illustrative payment scene</figcaption>
        </figure>
      </div>
    </section>
  );
}
