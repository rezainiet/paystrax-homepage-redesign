"use client";

import { useEffect, useRef, useState } from "react";
import { usePublishedContact } from "@/lib/usePublishedContact";
import { BrandWordmark } from "@/components/BrandWordmark";
import { BRAND } from "@/config/brand";
import { AUTH_CONFIG } from "@/config/auth";

export function Header() {
  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const { telegramUrl } = usePublishedContact();

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const groups = Array.from(
      header.querySelectorAll<HTMLDetailsElement>(".nav-group")
    );

    const pathNow = window.location.pathname;
    header.querySelectorAll<HTMLAnchorElement>(".nav-pop a, .nav-pricing").forEach((a) => {
      try {
        if (new URL(a.href).pathname === pathNow) {
          a.setAttribute("aria-current", "page");
        } else {
          a.removeAttribute("aria-current");
        }
      } catch {}
    });

    const closeMenus = () => {
      groups.forEach((d) => {
        d.open = false;
      });
      setMenuOpen(false);
    };

    const handleToggle = (e: Event) => {
      const target = e.currentTarget as HTMLDetailsElement;
      if (target.open) {
        groups.filter((x) => x !== target).forEach((x) => {
          x.open = false;
        });
      }
    };

    groups.forEach((d) => d.addEventListener("toggle", handleToggle));

    const handleDocClick = (e: MouseEvent) => {
      if (!(e.target instanceof Element) || !e.target.closest(".site-header")) {
        closeMenus();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        const open = groups.find((x) => x.open);
        if (open) {
          open.querySelector("summary")?.focus();
        } else if (navRef.current?.classList.contains("open")) {
          toggleRef.current?.focus();
        }
        closeMenus();
      }
    };

    document.addEventListener("click", handleDocClick);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      groups.forEach((d) => d.removeEventListener("toggle", handleToggle));
      document.removeEventListener("click", handleDocClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <header className="site-header" ref={headerRef}>
      <div className="nav-wrap">
        <a className="wordmark" href="/" aria-label={`${BRAND.name} home`}>
          <span className="brand-symbol" aria-hidden="true">{BRAND.mark}</span><BrandWordmark />
        </a>
        <button
          ref={toggleRef}
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="primary-nav"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          Menu <span>☰</span>
        </button>
        <nav
          id="primary-nav"
          ref={navRef}
          className={menuOpen ? "open" : undefined}
          aria-label="Main navigation"
        >
          <details className="nav-group">
            <summary>
              Products <span>⌄</span>
            </summary>
            <div className="nav-pop">
              <a href="/products/merchant-accounts/">
                Merchant Accounts<span>↗</span>
              </a>
              <a href="/products/payment-gateway/">
                Payment Gateway<span>↗</span>
              </a>
              <a href="/features/checkout/">
                Checkout Studio<span>↗</span>
              </a>
              <a href="/features/payouts/">
                Crypto Payouts<span>↗</span>
              </a>
              <a href="/products/kyc-management/">
                KYC Management<span>↗</span>
              </a>
              <a href="/products/company-setup/">
                Company Setup<span>↗</span>
              </a>
              <a href="/features/">
                All business features<span>↗</span>
              </a>
            </div>
          </details>
          <details className="nav-group">
            <summary>
              Infrastructure <span>⌄</span>
            </summary>
            <div className="nav-pop">
              <a href="/infrastructure/dedicated-processing/">
                Dedicated processing<span>↗</span>
              </a>
              <a href="/solutions/private-network/">
                Private network<span>↗</span>
              </a>
              <a href="/infrastructure/clusters/">
                My clusters · Soon<span>↗</span>
              </a>
              <a href="/infrastructure/invoicing/">
                Invoicing · Soon<span>↗</span>
              </a>
              <a href="/developers/">
                API &amp; integrations<span>↗</span>
              </a>
            </div>
          </details>
          <details className="nav-group">
            <summary>
              Solutions <span>⌄</span>
            </summary>
            <div className="nav-pop">
              <a href="/solutions/">
                All payment solutions<span>↗</span>
              </a>
              <a href="/payment-methods/">
                Payment methods<span>↗</span>
              </a>
              <a href="/solutions/tap-to-pay/">
                Tap to Pay<span>↗</span>
              </a>
              <a href="/solutions/payment-links/">
                Payment links<span>↗</span>
              </a>
              <a href="/solutions/bank-transfers/">
                Bank transfers<span>↗</span>
              </a>
            </div>
          </details>
          <details className="nav-group">
            <summary>
              Industries <span>⌄</span>
            </summary>
            <div className="nav-pop">
              <a href="/industries/cbd-vape/">
                CBD &amp; Vape<span>↗</span>
              </a>
              <a href="/industries/supplements/">
                Nutra &amp; Supplements<span>↗</span>
              </a>
              <a href="/industries/adult/">
                Adult<span>↗</span>
              </a>
              <a href="/industries/gaming/">
                Gambling &amp; Betting<span>↗</span>
              </a>
              <a href="/industries/forex/">
                Forex &amp; Prop Firms<span>↗</span>
              </a>
              <a href="/industries/digital-products/">
                Crypto &amp; Digital Products<span>↗</span>
              </a>
              <a href="/industries/">
                All industries<span>↗</span>
              </a>
            </div>
          </details>
          <details className="nav-group">
            <summary>
              Resources <span>⌄</span>
            </summary>
            <div className="nav-pop">
              <a href="/docs/en/">
                API Documentation<span>↗</span>
              </a>
              <a href="/status/?lang=en">
                Service status<span>↗</span>
              </a>
              <a href="/blog/">
                Journal<span>↗</span>
              </a>
              <a href="/resources/">
                Guides &amp; resources<span>↗</span>
              </a>
              <a href="/integrations/">
                Integrations<span>↗</span>
              </a>
              <a href="/faq/">
                FAQ<span>↗</span>
              </a>
              <a href="/about/">
                About PayStrax<span>↗</span>
              </a>
            </div>
          </details>
          <a className="nav-pricing" href="/pricing/">
            Pricing
          </a>
          <div className="nav-actions">
            {telegramUrl ? (
              <a
                className="telegram"
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                ↗ Telegram
              </a>
            ) : (
              <span className="telegram" aria-disabled="true" style={{ opacity: 0.72, cursor: "default" }}>
                Telegram (Unavailable)
              </span>
            )}
            <a href="/app/login/">Log in</a>
            <a className="button primary small" href={AUTH_CONFIG.applyPath}>
              Apply as a merchant ↗
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
