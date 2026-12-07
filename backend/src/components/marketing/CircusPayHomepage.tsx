"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, ChevronDown } from "lucide-react";
import { BrandRuleAccent, PaystraxBrandLockup } from "./BrandSignature";
import { HomepageNav } from "./HomepageNav";
import { HeroPaymentCommercial, SettlementFold } from "./HeroPaymentCommercial";
import { MerchantPlatformShowcase } from "./MerchantPlatformShowcase";
import { DeveloperWorkbench } from "./DeveloperWorkbench";
import { AIAdvisorWidget, triggerAdvisorWithPrompt } from "./AIAdvisorWidget";
import { cn } from "@/lib/format";

interface VerticalProfile {
  id: string;
  name: string;
  headline: string;
  summary: string;
  underwriting: string;
}

const VERTICALS: VerticalProfile[] = [
  {
    id: "cbd-vape",
    name: "CBD & Vape",
    headline: "Age-gated retail",
    summary: "Prepare a product catalogue and explain how you verify buyer age at checkout.",
    underwriting:
      "Evaluated on entity registration, product compliance documentation where required, and target market rules.",
  },
  {
    id: "nutra",
    name: "Nutra & Supplements",
    headline: "Subscriptions and repeat orders",
    summary: "Share your billing descriptors, renewal notices and cancellation process.",
    underwriting:
      "Reviewed against transparent product descriptions, clear subscription terms, and fulfillment records.",
  },
  {
    id: "adult",
    name: "Adult",
    headline: "Age-verified digital platforms",
    summary: "Describe how you verify age, moderate content and handle complaints.",
    underwriting:
      "Subject to documented age verification, content moderation policies, and full business verification.",
  },
  {
    id: "gaming",
    name: "Gambling & Betting",
    headline: "Licensed gaming operators",
    summary: "Identify your licensed markets and the controls used to restrict access.",
    underwriting:
      "Requires valid gaming operating licenses for target jurisdictions and standard compliance review.",
  },
  {
    id: "forex",
    name: "Forex & Prop Firms",
    headline: "Trading and evaluation programs",
    summary: "Explain your fee model, customer agreements and the jurisdictions you serve.",
    underwriting:
      "Assessed according to business model, service terms, and applicable jurisdictional licensing.",
  },
  {
    id: "crypto-digital",
    name: "Crypto & Digital Products",
    headline: "Digital goods and services",
    summary: "Describe what buyers receive and how you confirm delivery or access.",
    underwriting:
      "Subject to business verification and regional regulatory review of digital product operations.",
  },
];

const REGIONS = ["Europe", "North America", "LATAM", "Asia", "Middle East", "Africa"];
import type { BrandConfig } from "@/lib/brand";
import { brandTokens } from "./brand-tokens";

export function CircusPayHomepage({brand, preview = false}: {brand: BrandConfig; preview?:boolean}) {
  const sections = Object.fromEntries(brand.sections.map(section => [section.id, section]));
  const pageRef = useRef<HTMLDivElement>(null);
  const [verticalId, setVerticalId] = useState("cbd-vape");
  const [regionKey, setRegionKey] = useState("Europe");
  const [openFaq, setOpenFaq] = useState(0);
  const openApplication = (industry?: string) => {
    window.location.assign(industry ? `/app/apply/?${new URLSearchParams({ industry })}` : "/app/apply/");
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const elements = pageRef.current?.querySelectorAll(".editorial-reveal");
    if (!elements || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting) continue;
        target.animate([{ transform: "translateY(8px)" }, { transform: "translateY(0)" }], {
          duration: 320, easing: "cubic-bezier(.2,.65,.3,1)",
        });
        observer.unobserve(target);
      }
    });
    elements.forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  const activeVertical = VERTICALS.find((v) => v.id === verticalId) || VERTICALS[0];


  return (
    <div ref={pageRef} style={brandTokens(brand)} data-buttons={brand.buttons} className="hp-shell min-h-screen bg-[var(--brand-paper)] text-[var(--brand-text)]">
      {/* 01 — Compact Navigation with Zero-Overlap Mobile Advisor */}
      <HomepageNav brand={brand} onOpenApplication={openApplication} />

      <main id="main-content">
        {/* ================================================================
            02 — ASYMMETRIC BROADSHEET HERO + CONTINUOUS PAYMENT COMMERCIAL
           ================================================================ */}
        <section className="border-b border-[var(--brand-border)] bg-[var(--brand-paper)] pt-[60px]">
          <div className="mx-auto max-w-[1260px] px-4 pt-6 pb-8 sm:px-8 lg:pt-10 lg:pb-10">
            <div className="cp-masthead">
              <div className="cp-hero-copy">
                <div className="flex items-center gap-2.5"><BrandRuleAccent/><span className="hp-mono text-[11px] uppercase tracking-[.08em]">{brand.tagline}</span></div>
                <h1 className="hp-display mt-3 font-bold">{brand.heroTitle.split("\n").map((line,i)=><span className={i ? "block text-[var(--brand-secondary)]" : "block"} key={i}>{line}</span>)}</h1>
                <p className="mt-4 text-[15px] leading-relaxed">{brand.heroDescription}</p>
                <div className="cp-hero-actions mt-5 flex flex-wrap items-center gap-3">
                  <Link href="/register" data-primary-cta className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--brand-radius)] bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--brand-paper)] transition hover:bg-[var(--brand-accent)]">Sign up<ArrowRight size={16} aria-hidden="true"/></Link>
                  <Link href="/login" className="inline-flex min-h-[44px] items-center rounded-[var(--brand-radius)] border border-[#CFCBC1] bg-[var(--brand-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--brand-text)] transition hover:border-[#111110]">Log in</Link>
                  <button type="button" onClick={()=>openApplication()} className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 px-1 text-[13px] font-semibold underline underline-offset-4 hover:text-[var(--brand-accent)]">{brand.primaryCta}</button>
                </div>
                <p className="mt-2.5 text-xs leading-snug text-[#59594e]">Portal registration verifies your work email with a 6-digit code. Live processing requires underwriting approval.</p>
              </div>
              <HeroPaymentCommercial/>
            </div>
            {/* Compact Single-Row Payment Methods Bar */}
            <div className="mt-6 flex flex-col justify-between gap-2.5 border-t border-[var(--brand-border)] pt-4 md:flex-row md:items-center">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5D5A54]">
                Payment methods for review
              </span>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[12.5px] font-semibold text-[#232220]">
                {brand.paymentMethods.map((m) => (
                  <span key={m}>{m}</span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            03 — MERCHANT PAIN POINTS & SPECIALIZED INDUSTRIES (NO CARD GRID)
           ================================================================ */}
        {sections.solutions?.visible && <section
          id="solutions"
          className="scroll-mt-16 border-b border-[var(--brand-border)] bg-[var(--brand-surface)] py-8 lg:py-10"
        >
          <div className="mx-auto max-w-[1260px] px-4 sm:px-8">
            {/* Editorial Asymmetric Intro + Flush Horizontal Problem/Resolution Rows */}
            <div className="editorial-reveal grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">

                <h2 className="mt-3 hp-display text-[28px] font-bold leading-[1.1] tracking-[-0.032em] text-[var(--brand-text)] sm:text-[34px]">{sections.solutions?.title}</h2>
                <p className="mt-3 text-[14.5px] leading-relaxed text-[#54524D]">{sections.solutions?.description}</p>
              </div>

            </div>

            {/* Integrated Unboxed Industry Explorer Band */}
            <div className="editorial-reveal mt-4 border-t border-[#E6E2D8] pt-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="hp-display text-[19px] font-bold tracking-[-0.02em] text-[var(--brand-text)]">
                  Prepare for an industry review
                </h3>
                <span className="text-[12px] text-[#5D5A54]">
                  Subject to regional regulations and underwriting review
                </span>
              </div>

              <div
                role="tablist"
                aria-label="Supported high-risk industries"
                className="mt-4 flex flex-wrap gap-1.5"
              >
                {VERTICALS.map((v) => {
                  const active = v.id === verticalId;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setVerticalId(v.id)}
                      className={cn(
                        "rounded-[var(--brand-radius)] px-3.5 py-2 text-[13px] font-medium transition cursor-pointer",
                        active
                          ? "bg-[var(--brand-primary)] text-[var(--brand-paper)]"
                          : "bg-[var(--brand-paper)] text-[#3B3A36] hover:bg-[#EAE7DF] hover:text-[var(--brand-text)]"
                      )}
                    >
                      {v.name}
                    </button>
                  );
                })}
              </div>

              <div
                role="tabpanel"
                aria-label={activeVertical.name}
                className="mt-4 grid grid-cols-1 gap-6 rounded-xl bg-[var(--brand-paper)] p-5 sm:p-6 lg:grid-cols-12 lg:items-center"
              >
                <div className="lg:col-span-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--brand-accent)]">
                    {activeVertical.name}
                  </p>
                  <p className="mt-1 hp-display text-[20px] font-bold leading-snug tracking-[-0.025em] text-[var(--brand-text)]">
                    {activeVertical.headline}
                  </p>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-[#46443F]">
                    {activeVertical.summary}
                  </p>
                </div>

                <div className="space-y-3 border-t border-[var(--brand-border)] pt-4 text-[13px] lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5D5A54]">
                      Methods to discuss
                    </p>
                    <p className="mt-0.5 font-medium text-[var(--brand-text)]">{brand.paymentMethods.join(" · ")}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5D5A54]">
                      Underwriting alignment
                    </p>
                    <p className="mt-0.5 text-[#46443F]">{activeVertical.underwriting}</p>
                  </div>
                </div>

                <div className="lg:col-span-2 lg:text-right">
                  <button
                    type="button"
                    onClick={() => openApplication(activeVertical.name)}
                    className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-[var(--brand-radius)] bg-[var(--brand-primary)] px-4 text-[12.5px] font-semibold text-white transition hover:bg-[var(--brand-accent)] lg:w-auto cursor-pointer whitespace-nowrap"
                  >
                    Check Eligibility
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>}

        {/* ================================================================
            04 — HOW PAYSTRAX WORKS (PLAIN-ENGLISH FOR MERCHANTS)
           ================================================================ */}
        {sections.onboarding?.visible && <section
          id="how-it-works"
          className="scroll-mt-16 bg-[var(--brand-primary)] py-8 text-[var(--brand-paper)] lg:py-10"
        >
          <div className="mx-auto max-w-[1260px] px-4 sm:px-8">
            <div className="editorial-reveal flex flex-col justify-between gap-4 border-b border-white/12 pb-7 lg:flex-row lg:items-end">
              <div className="max-w-[560px]">

                <h2 className="mt-3 hp-display text-[28px] font-bold leading-[1.1] tracking-[-0.032em] text-white sm:text-[36px]">{sections.onboarding?.title}</h2><p className="mt-2 max-w-prose text-sm text-white/80">{sections.onboarding?.description}</p>
              </div>
              <a
                hidden={!sections.developers?.visible} href="#developers"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#D8D5CD] hover:text-white"
              >
                Developer guide ↓
              </a>
            </div>

            {/* Clean 3-Stage Merchant Editorial Progression with Custom Geometric Motifs */}
            <div className="editorial-reveal mt-8 grid grid-cols-1 divide-y divide-white/12 md:grid-cols-3 md:divide-x md:divide-y-0">
              {[
                {
                  num: "01",
                  title: "Describe your business",
                  body: "Share your entity, products, sales channels and markets.",
                  motif: (
                    <svg viewBox="0 0 88 44" className="h-9 w-[72px]" aria-hidden="true" focusable="false">
                      <rect x="2" y="8" width="44" height="28" rx="5" fill="#1F1E1C" stroke="#54524D" />
                      <rect x="10" y="16" width="10" height="7" rx="1.5" fill="#EC8760" />
                      <rect x="52" y="12" width="32" height="20" rx="10" fill="none" stroke="#F5F3EE" strokeOpacity="0.45" />
                      <circle cx="68" cy="22" r="3" fill="#F5F3EE" />
                    </svg>
                  ),
                },
                {
                  num: "02",
                  title: "Prepare supporting records",
                  body: "Gather registration, ownership and relevant licensing records.",
                  motif: (
                    <svg viewBox="0 0 88 44" className="h-9 w-[72px]" aria-hidden="true" focusable="false">
                      <rect x="8" y="6" width="38" height="32" rx="4" fill="#1F1E1C" stroke="#54524D" />
                      <path d="M16 15h22M16 22h16M16 29h12" stroke="#F5F3EE" strokeOpacity="0.65" strokeWidth="2.2" strokeLinecap="round" />
                      <circle cx="64" cy="22" r="13" fill="#174C3B" stroke="#F5F3EE" strokeOpacity="0.3" />
                      <path d="m58.5 22 3.8 3.8 7.5-7.6" fill="none" stroke="#EC8760" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ),
                },
                {
                  num: "03",
                  title: "Review account terms",
                  body: "Confirm methods, pricing and settlement terms before integration.",
                  motif: (
                    <svg viewBox="0 0 88 44" className="h-9 w-[72px]" aria-hidden="true" focusable="false">
                      <line x1="6" y1="22" x2="78" y2="22" stroke="#54524D" strokeWidth="2" />
                      <circle cx="14" cy="22" r="4" fill="#F5F3EE" />
                      <circle cx="44" cy="22" r="4" fill="#EC8760" />
                      <circle cx="74" cy="22" r="6" fill="#174C3B" stroke="#F5F3EE" strokeOpacity="0.35" />
                    </svg>
                  ),
                },
              ].map((step, idx) => (
                <div
                  key={step.num}
                  className={cn(
                    "py-6 md:py-2",
                    idx === 0 && "md:pr-8",
                    idx === 1 && "md:px-8",
                    idx === 2 && "md:pl-8"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="hp-mono text-[11px] text-[#9E9B92]">{step.num}</span>
                    {step.motif}
                  </div>
                  <h3 className="mt-5 hp-display text-[19px] font-bold tracking-[-0.02em] text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-[#B4B0A8]">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>}

        {/* ================================================================
            05 — GLOBAL PAYMENT ACCEPTANCE & CAPABILITIES (UNBOXED SPLIT)
           ================================================================ */}
        {sections.acceptance?.visible && <section
          id="acceptance"
          className="scroll-mt-16 border-b border-[var(--brand-border)] bg-[var(--brand-paper)] py-8 lg:py-10"
        >
          <div className="mx-auto max-w-[1260px] px-4 sm:px-8">
            <div className="editorial-reveal grid grid-cols-1 gap-10 lg:grid-cols-12">
              {/* Left Interactive Region Explorer */}
              <div className="space-y-5 lg:col-span-5">
                <div>
                  <div className="flex items-center gap-2.5">
                    <BrandRuleAccent />
                    <span className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#5D5A54]">
                      International Acceptance
                    </span>
                  </div>
                  <h2 className="mt-3 hp-display text-[28px] font-bold leading-[1.1] tracking-[-0.032em] text-[var(--brand-text)] sm:text-[34px]">{sections.acceptance?.title}</h2>
                  <p className="mt-2.5 text-[14px] leading-relaxed text-[#54524D]">{sections.acceptance?.description}</p>
                </div>

                <div role="tablist" aria-label="Supported global regions" className="flex flex-wrap gap-1.5">
                  {REGIONS.map((reg) => (
                    <button
                      key={reg}
                      type="button"
                      role="tab"
                      aria-selected={regionKey === reg}
                      onClick={() => setRegionKey(reg)}
                      className={cn(
                        "rounded-md px-3 py-1.5 text-[12.5px] font-medium transition cursor-pointer",
                        regionKey === reg
                          ? "bg-[var(--brand-primary)] text-white"
                          : "bg-[var(--brand-surface)] text-[#3B3A36] hover:bg-[#EAE7DF]"
                      )}
                    >
                      {reg}
                    </button>
                  ))}
                </div>

                <div className="border-l-2 border-[var(--brand-accent)] bg-[var(--brand-surface)] px-5 py-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--brand-accent)]">
                    {regionKey}
                  </p>
                  <p className="mt-1 text-[13.5px] font-medium text-[var(--brand-text)]">
                    Discuss your customer and settlement markets in {regionKey} during review.
                  </p>
                  <ul className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {brand.paymentMethods.map((r) => (
                      <li key={r} className="flex items-center gap-2 text-[12.5px] text-[#3B3A36]">
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#146B48]" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 border-t border-[#EAE7DF] pt-2 text-[11.5px] text-[#5D5A54]">
                    Your entity, customer locations and commercial terms determine which methods can be enabled.
                  </p>
                </div>
              </div>

              {/* Right Flush Hairline Capabilities Index (Review-Gated, Zero Sandbox Links) */}
              <div className="divide-y divide-[var(--brand-border)] border-y border-[var(--brand-border)] lg:col-span-7">
                {[
                  {
                    title: "Cards & Mobile Wallets",
                    desc: "Discuss card processing and mobile wallet availability for your vertical and target customer regions during underwriting.",
                  },
                  {
                    title: "SEPA & Local European Payment Methods",
                    desc: "Review eligible European bank transfer rails and regional payment options matched to your entity and jurisdictions.",
                  },
                  {
                    title: "Hosted Checkout & Payment Links",
                    desc: "Confirm supported checkout options and storefront integration requirements with your approved provider before go-live.",
                  },
                  {
                    title: "Settlements & Payouts",
                    desc: "Settlement schedules, currencies, and payout rails are confirmed in your commercial agreement once a provider is connected.",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex flex-col justify-between gap-3 py-5 sm:flex-row sm:items-center"
                  >
                    <div className="max-w-[460px]">
                      <h3 className="hp-display text-[16.5px] font-bold tracking-[-0.02em] text-[var(--brand-text)]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-[13.5px] leading-relaxed text-[#54524D]">
                        {item.desc}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openApplication()}
                      className="inline-flex shrink-0 items-center gap-1 text-[12.5px] font-semibold text-[var(--brand-text)] hover:text-[var(--brand-accent)] cursor-pointer"
                    >
                      Request review
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>}

        {/* ================================================================
            06 — LIVE MERCHANT PLATFORM SHOWCASE
           ================================================================ */}
        {sections.platform?.visible && <section
          id="platform"
          className="scroll-mt-16 border-b border-[var(--brand-border)] bg-[var(--brand-surface)] py-8 lg:py-10"
        >
          <div className="mx-auto max-w-[1260px] px-4 sm:px-8">
            <div className="editorial-reveal mb-7 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <div className="max-w-[560px]">

                <h2 className="mt-3 hp-display text-[28px] font-bold leading-[1.1] tracking-[-0.032em] text-[var(--brand-text)] sm:text-[34px]">{sections.platform?.title}</h2>
              </div>
              <p className="max-w-[420px] text-[14px] leading-relaxed text-[#54524D]">
                {sections.platform?.description}
              </p>
            </div>

            <div className="editorial-reveal">
              <MerchantPlatformShowcase />
            </div>
          </div>
        </section>}

        {/* ================================================================
            07 — DEDICATED DEVELOPER EXPERIENCE (TECHNICAL DEPTH HOUSED HERE)
           ================================================================ */}
        {sections.developers?.visible && <section
          id="developers"
          className="scroll-mt-16 bg-[var(--brand-primary)] py-8 text-white lg:py-10"
        >
          <div className="mx-auto max-w-[1260px] px-4 sm:px-8">
            <div className="editorial-reveal">
              <DeveloperWorkbench title={sections.developers?.title} description={sections.developers?.description} />
            </div>
          </div>
        </section>}

        {/* ================================================================
            08 — TRUST, UNDERWRITING & HONEST COMPARISON
           ================================================================ */}
        {sections.trust?.visible && <section
          id="trust"
          className="scroll-mt-16 border-b border-[var(--brand-border)] bg-[var(--brand-paper)] py-8 lg:py-10"
        >
          <div className="mx-auto max-w-[1260px] px-4 sm:px-8">
            <div className="editorial-reveal grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">

                <h2 className="mt-3 hp-display text-[28px] font-bold leading-[1.1] tracking-[-0.032em] text-[var(--brand-text)] sm:text-[34px]">{sections.trust?.title}</h2>
                <p className="mt-2.5 text-[14px] leading-relaxed text-[#54524D]">{sections.trust?.description}</p>

              </div>
              <ol className="divide-y divide-[var(--brand-border)] border-y border-[var(--brand-border)] lg:col-span-7">
                {["Business registration and ownership","Markets, licensing and sales channels","Fulfilment, refunds and customer support"].map((item, i) => (
                  <li key={item} className="flex items-center gap-5 py-4">
                    <span className="hp-mono text-sm">0{i + 1}</span><strong>{item}</strong>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>}

        {/* ================================================================
            09 — COMPACT MERCHANT FAQ & SUPPORT
           ================================================================ */}
        {sections.faq?.visible && <section
          id="faq"
          className="scroll-mt-16 border-b border-[var(--brand-border)] bg-[var(--brand-surface)] py-8 lg:py-10"
        >
          <div className="mx-auto max-w-[1260px] px-4 sm:px-8">
            <div className="editorial-reveal grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-4">

                <h2 className="mt-3 hp-display text-[28px] font-bold leading-[1.1] tracking-[-0.032em] text-[var(--brand-text)] sm:text-[32px]">{sections.faq?.title}</h2>
                <p className="mt-2.5 text-[14px] leading-relaxed text-[#54524D]">{sections.faq?.description}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    hidden={!brand.advisorEnabled} onClick={() => triggerAdvisorWithPrompt()}
                    className="inline-flex h-9 items-center rounded-[var(--brand-radius)] bg-[var(--brand-primary)] px-3.5 text-[12.5px] font-medium text-white transition hover:bg-[var(--brand-accent)] cursor-pointer"
                  >
                    Ask Payment Advisor
                  </button>
                  <a
                    href={brand.contactUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center rounded-[var(--brand-radius)] border border-[#CFCBC1] px-3.5 text-[12.5px] font-medium text-[var(--brand-text)] hover:border-[#111110]"
                  >
                    Contact the team ↗
                  </a>
                </div>
              </div>

              <div className="divide-y divide-[#E6E2D8] border-y border-[#E6E2D8] lg:col-span-8">
                {brand.faqs.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={item.q} className="py-4">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        className="flex w-full items-center justify-between gap-4 text-left cursor-pointer"
                      >
                        <span className="hp-display text-[15px] font-semibold tracking-[-0.015em] text-[var(--brand-text)]">
                          {item.q}
                        </span>
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 shrink-0 text-[#54524D] transition-transform duration-200",
                            isOpen && "rotate-180 text-[var(--brand-accent)]"
                          )}
                        />
                      </button>
                      {isOpen && (
                        <div className="mt-2.5 pr-4 space-y-2">
                          <p className="text-[13.5px] leading-relaxed text-[#46443F]">{item.a}</p>
                          <button
                            type="button"
                            hidden={!brand.advisorEnabled} onClick={() => triggerAdvisorWithPrompt(item.q)}
                            className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--brand-accent)] hover:underline cursor-pointer"
                          >
                            Ask Payment Advisor about this →
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>}

        {/* ================================================================
            10 — FINAL CONVERSION BAND & COMPACT ENTERPRISE FOOTER
           ================================================================ */}
        <section className="bg-[var(--brand-primary)] py-10 text-white lg:py-12">
          <div className="editorial-reveal mx-auto flex max-w-[1260px] flex-col items-start justify-between gap-7 px-4 sm:px-8 lg:flex-row lg:items-end">
            <div className="cp-footer-heading"><SettlementFold/><div>
              <h2 className="hp-display text-[28px] font-bold leading-tight tracking-[-.04em] sm:text-[38px]">Prepare for account review</h2>
              <p className="mt-2 text-sm text-[#c7c7b9]">Bring your website, legal entity name and target markets.</p>
            </div></div>

            <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
              <button
                type="button"
                onClick={() => openApplication()}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-[var(--brand-radius)] bg-[var(--brand-paper)] px-5 text-[13.5px] font-semibold text-[var(--brand-text)] transition hover:bg-[var(--brand-surface)] cursor-pointer"
              >
                {brand.primaryCta}
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href={brand.contactUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center rounded-[var(--brand-radius)] border border-white/20 px-4 text-[13.5px] font-medium text-white transition hover:border-white/45 hover:bg-white/[0.05]"
              >
                {brand.secondaryCta} ↗
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Compact Institutional Footer (Generous Desktop Clearance Above Floating Advisor) */}
      <footer className="border-t border-white/10 bg-[#0C0C0B] text-[#9E9B92]">
        <div className="mx-auto max-w-[1260px] px-4 pt-12 pb-12 sm:px-8 md:pb-24">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-6">
            <div className="col-span-2 space-y-3 pr-4">
              <Link href="/" className="inline-flex items-center text-white">
                <PaystraxBrandLockup brand={brand} surface="dark" size="md" wordmarkClassName="text-[15.5px]" />
              </Link>
              <p className="max-w-[270px] text-[12.5px] leading-relaxed text-[#8E8B83]">
                {brand.footer}
              </p>
              <div className="flex items-center gap-3 text-[12px]">
                <a
                  href={brand.contactUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-white hover:underline"
                >
                  Contact the team ↗
                </a>
                <span className="text-white/20">·</span>
                <Link href="/register" className="text-[#C8C5BD] hover:text-white">
                  Sign up
                </Link>
                <span className="text-white/20">·</span>
                <Link href="/login" className="text-[#C8C5BD] hover:text-white">
                  Log in
                </Link>
              </div>
            </div>

            <div className="space-y-2 text-[12.5px]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-white">
                Account
              </p>
              <Link href="/register" className="block hover:text-white">Sign up</Link>
              <Link href="/login" className="block hover:text-white">Log in</Link>
              <Link href="/verify-email" className="block hover:text-white">Verify email</Link>
              <Link href="/forgot-password" className="block hover:text-white">Forgot password</Link>
            </div>

            <div className="space-y-2 text-[12.5px]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-white">
                Industries
              </p>
              <a hidden={!sections.solutions?.visible} href="#solutions" className="block hover:text-white">CBD &amp; Vape</a>
              <a hidden={!sections.solutions?.visible} href="#solutions" className="block hover:text-white">Nutra &amp; Supplements</a>
              <a hidden={!sections.solutions?.visible} href="#solutions" className="block hover:text-white">Adult</a>
              <a hidden={!sections.solutions?.visible} href="#solutions" className="block hover:text-white">Gambling &amp; Betting</a>
              <a hidden={!sections.solutions?.visible} href="#solutions" className="block hover:text-white">Forex &amp; Prop Firms</a>
            </div>

            <div className="space-y-2 text-[12.5px]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-white">
                Overview
              </p>
              <a hidden={!sections.onboarding?.visible} href="#how-it-works" className="block hover:text-white">How It Works</a>
              <a hidden={!sections.acceptance?.visible} href="#acceptance" className="block hover:text-white">Acceptance</a>
              <a hidden={!sections.platform?.visible} href="#platform" className="block hover:text-white">Merchant Portal</a>
              <a hidden={!sections.developers?.visible} href="#developers" className="block hover:text-white">Integration Overview</a>
            </div>

            <div className="space-y-2 text-[12.5px]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-white">
                Company
              </p>
              <a hidden={!sections.trust?.visible} href="#trust" className="block hover:text-white">Trust &amp; Underwriting</a>
              <a hidden={!sections.faq?.visible} href="#faq" className="block hover:text-white">FAQ</a>
              <Link href="/merchant-review" className="block hover:text-white">Merchant review guide</Link>
              <Link href="/privacy" className="block hover:text-white">Information handling</Link>
            </div>
          </div>

          <div className="mt-10 flex flex-col justify-between gap-2 border-t border-white/10 pt-5 text-[11.5px] text-[#7E7B74] md:flex-row md:items-center">
            <div>
              <p>© {new Date().getFullYear()} {brand.legalName || brand.name}</p>{brand.socialLinks.map(link => <a key={link.url} href={link.url} className="mr-3 underline">{link.label}</a>)}
            </div>
            <p className="hp-mono text-[11px] text-[#A29F97]">Connect. Collect. Grow.</p>
          </div>
        </div>
      </footer>

      {/* Zero-Overlap AI Payment Advisor (Desktop Bottom-Right / Mobile Topbar Sheet) */}
      {brand.advisorEnabled && <AIAdvisorWidget preview={preview} brand={brand} onOpenApplication={openApplication} />}

    </div>
  );
}
