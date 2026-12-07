"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { PaystraxBrandLockup } from "./BrandSignature";
import { triggerAdvisorWithPrompt } from "./AIAdvisorWidget";
import { cn } from "@/lib/format";

import type { BrandConfig } from "@/lib/brand";

interface HomepageNavProps {
  brand: BrandConfig;
  onOpenApplication: (industry?: string) => void;
}

const SOLUTIONS_LINKS = [
  {
    title: "High-Risk Merchant Accounts",
    desc: "Dedicated setups structured for complex and regulated industries.",
    href: "#solutions",
  },
  {
    title: "How Payments Flow",
    desc: "Clear path from buyer checkout to merchant settlement.",
    href: "#how-it-works",
  },
  {
    title: "Payment Methods & Markets",
    desc: "Cards, mobile wallets, SEPA, local European rails, and payouts.",
    href: "#acceptance",
  },
  {
    title: "Merchant Account Portal",
    desc: "Create a verified portal login or sign in to message merchant operations.",
    href: "/register",
    isRoute: true,
  },
];

const VERTICALS = [
  "CBD & Vape",
  "Nutra & Supplements",
  "Adult",
  "Gambling & Betting",
  "Forex & Prop Firms",
  "Crypto & Digital Products",
];

export function HomepageNav({ onOpenApplication, brand }: HomepageNavProps) {
  const linkVisible = ({href}:{href:string}) => !href.startsWith("#") || brand.sections.some(section => section.visible && section.id === href.slice(1).replace("how-it-works", "onboarding"));
  const [scrolled, setScrolled] = useState(false);
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const solutionsBtnRef = useRef<HTMLButtonElement>(null);
  const mobileToggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setSolutionsOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (solutionsOpen) {
          setSolutionsOpen(false);
          solutionsBtnRef.current?.focus();
        }
        if (mobileOpen) {
          setMobileOpen(false);
          mobileToggleRef.current?.focus();
        }
      }
    };
    document.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, [solutionsOpen, mobileOpen]);

  return (
    <header
      ref={navRef}
      className={cn(
        "fixed inset-x-0 top-0 z-40 border-b transition-colors duration-200",
        scrolled
          ? "border-[var(--brand-border)] bg-white/95 backdrop-blur-md"
          : "border-[var(--brand-border)]/75 bg-[var(--brand-paper)]/94 backdrop-blur-md"
      )}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-[var(--brand-primary)] focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-[var(--brand-paper)]"
      >
        Skip to main content
      </a>
      <div className="mx-auto flex h-[60px] max-w-[1260px] items-center justify-between gap-2 px-3 sm:gap-3 sm:px-8">
        {/* Shared PayStrax Brand Lockup with Published Override Support */}
        <Link href="/" className="flex min-w-0 shrink items-center">
          <PaystraxBrandLockup brand={brand} surface="light" size="md" wordmarkClassName="truncate max-w-[130px] sm:max-w-[200px]" />
        </Link>

        {/* Desktop Single-Line Primary Navigation */}
        <nav
          aria-label="Primary website navigation"
          className="hidden lg:flex items-center gap-0.5 xl:gap-1"
        >
          <button
            ref={solutionsBtnRef}
            type="button"
            aria-expanded={solutionsOpen}
            onClick={() => setSolutionsOpen((v) => !v)}
            className={cn(
              "inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2.5 xl:px-3 py-1.5 text-[13px] font-medium text-[#3B3A36] transition hover:bg-[#EAE7DF] hover:text-[var(--brand-text)] cursor-pointer",
              solutionsOpen && "bg-[#EAE7DF] text-[var(--brand-text)]"
            )}
          >
            Solutions
            <ChevronDown
              aria-hidden="true"
              className={cn("h-3.5 w-3.5 transition-transform", solutionsOpen && "rotate-180")}
            />
          </button>
          {[
            { label: "How It Works", href: "#how-it-works" },
            { label: "Acceptance", href: "#acceptance" },
            { label: "Platform", href: "#platform" },
            { label: "Developers", href: "#developers" },
            { label: "FAQ", href: "#faq" },
          ].filter(linkVisible).map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setSolutionsOpen(false)}
              className="whitespace-nowrap rounded-md px-2.5 xl:px-3 py-1.5 text-[13px] font-medium text-[#3B3A36] transition hover:bg-[#EAE7DF] hover:text-[var(--brand-text)]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Desktop Account & Review Actions */}
        <div className="hidden lg:flex shrink-0 items-center gap-1.5 xl:gap-2">
          <Link
            href="/login"
            className="whitespace-nowrap rounded-md px-2.5 py-1.5 text-[13px] font-semibold text-[var(--brand-text)] transition hover:bg-[#EAE7DF]"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-[var(--brand-radius)] bg-[var(--brand-primary)] px-3.5 xl:px-4 text-[13px] font-semibold text-[var(--brand-paper)] transition hover:bg-[var(--brand-accent)]"
          >
            Sign up
          </Link>
          <button
            type="button"
            onClick={() => onOpenApplication()}
            className="inline-flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-[var(--brand-radius)] border border-[#CFCBC1] bg-[var(--brand-surface)] px-3 text-[12.5px] font-medium text-[var(--brand-text)] transition hover:border-[#111110] cursor-pointer"
          >
            Request review
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Mobile Ergonomic Top Controls — Accessible Touch Targets + Zero-Overlap Advisor */}
        <div className="flex shrink-0 items-center gap-1.5 lg:hidden">
          <button
            type="button"
            onClick={() => triggerAdvisorWithPrompt()}
            hidden={!brand.advisorEnabled}
            aria-label="Open Payment Advisor"
            className="hidden sm:inline-flex h-10 items-center gap-1.5 rounded-md border border-[#D4D0C5] bg-[var(--brand-surface)] px-3 text-[12.5px] font-medium text-[var(--brand-text)] transition hover:border-[#111110] cursor-pointer md:hidden"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-accent)]" aria-hidden="true" />
            <span>Advisor</span>
          </button>
          <Link
            href="/login"
            className="inline-flex h-10 items-center whitespace-nowrap rounded-md border border-[#D4D0C5] bg-[var(--brand-surface)] px-2.5 sm:px-3 text-[12px] sm:text-[12.5px] font-semibold text-[var(--brand-text)]"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="inline-flex h-10 items-center whitespace-nowrap rounded-md bg-[var(--brand-primary)] px-2.5 sm:px-3 text-[12px] sm:text-[12.5px] font-semibold text-[var(--brand-paper)]"
          >
            Sign up
          </Link>
          <button
            ref={mobileToggleRef}
            type="button"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[var(--brand-text)] hover:bg-[#EAE7DF] cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Solutions Mega Menu */}
      {solutionsOpen && (
        <div className="hidden lg:block border-t border-[var(--brand-border)] bg-[var(--brand-surface)] shadow-[0_20px_48px_-16px_rgba(17,17,16,0.14)]">
          <div className="mx-auto grid max-w-[1260px] grid-cols-12 gap-6 px-8 py-5">
            <div className="col-span-7 grid grid-cols-2 gap-2.5">
              {SOLUTIONS_LINKS.filter(linkVisible).map((item) =>
                item.isRoute ? (
                  <Link
                    key={item.title}
                    href={item.href}
                    onClick={() => setSolutionsOpen(false)}
                    className="rounded-[var(--brand-radius)] p-3 transition hover:bg-[var(--brand-paper)]"
                  >
                    <p className="text-[13px] font-semibold text-[var(--brand-text)]">{item.title}</p>
                    <p className="mt-0.5 text-[12px] text-[#54524D]">{item.desc}</p>
                  </Link>
                ) : (
                  <a
                    key={item.title}
                    href={item.href}
                    onClick={() => setSolutionsOpen(false)}
                    className="rounded-[var(--brand-radius)] p-3 transition hover:bg-[var(--brand-paper)]"
                  >
                    <p className="text-[13px] font-semibold text-[var(--brand-text)]">{item.title}</p>
                    <p className="mt-0.5 text-[12px] text-[#54524D]">{item.desc}</p>
                  </a>
                )
              )}
            </div>
            <div hidden={!linkVisible({href:"#solutions"})} className="col-span-5 border-l border-[#E6E2D8] pl-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7A7770]">
                Industry review
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                {VERTICALS.map((ind) => (
                  <a
                    key={ind}
                    href="#solutions"
                    onClick={() => setSolutionsOpen(false)}
                    className="rounded-md px-2.5 py-1.5 text-[12.5px] font-medium text-[#232220] transition hover:bg-[var(--brand-paper)]"
                  >
                    {ind}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-[var(--brand-border)] bg-[var(--brand-surface)] px-5 py-4 shadow-xl lg:hidden max-h-[calc(100vh-60px)] overflow-y-auto">
          <div className="space-y-1 text-[14px] font-medium text-[var(--brand-text)]">
            {[
              { label: "High-Risk Solutions", href: "#solutions" },
              { label: `How ${brand.name} Works`, href: "#how-it-works" },
              { label: "Payment Acceptance", href: "#acceptance" },
              { label: "Merchant Platform", href: "#platform" },
              { label: "Developer Integration", href: "#developers" },
              { label: "Underwriting review", href: "#trust" },
              { label: "FAQ", href: "#faq" },
            ].filter(linkVisible).map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center rounded-md px-3 py-2 hover:bg-[var(--brand-paper)]"
              >
                {item.label}
              </a>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#E6E2D8] pt-4">
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="flex h-11 items-center justify-center rounded-[var(--brand-radius)] border border-[#D4D0C5] text-[13px] font-semibold text-[var(--brand-text)]"
            >
              Log in
            </Link>
            <Link
              href="/register"
              onClick={() => setMobileOpen(false)}
              className="flex h-11 items-center justify-center rounded-[var(--brand-radius)] bg-[var(--brand-primary)] text-[13px] font-semibold text-[var(--brand-paper)]"
            >
              Sign up
            </Link>
          </div>
          <div className="mt-2.5 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenApplication();
              }}
              className="flex h-11 w-full items-center justify-center gap-1.5 rounded-[var(--brand-radius)] border border-[#CFCBC1] bg-[var(--brand-paper)] text-[13px] font-semibold text-[var(--brand-text)] cursor-pointer"
            >
              Request a merchant review
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              hidden={!brand.advisorEnabled}
              onClick={() => {
                setMobileOpen(false);
                triggerAdvisorWithPrompt();
              }}
              className="flex h-11 w-full items-center justify-center gap-1.5 rounded-[var(--brand-radius)] border border-[#E6E2D8] bg-[var(--brand-surface)] text-[13px] font-medium text-[var(--brand-text)] cursor-pointer md:hidden"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-accent)]" aria-hidden="true" />
              Open Payment Advisor
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
