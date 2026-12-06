"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { BRAND } from "@/config/brand";
import { NAV_GROUPS } from "@/data/homepage";
import { usePublishedContact } from "@/lib/usePublishedContact";

export function PreviewHeader({
  prefix,
  homeHref,
  showDescriptions = true,
  useApplyModal = false,
}: {
  prefix: "ca" | "cb" | "cc";
  homeHref: string;
  showDescriptions?: boolean;
  useApplyModal?: boolean;
}) {
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const { telegramUrl } = usePublishedContact();

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const groups = Array.from(header.querySelectorAll<HTMLDetailsElement>(`.${prefix}-nav-group`));

    const closeAll = () => {
      groups.forEach((d) => {
        d.open = false;
      });
      setMenuOpen(false);
    };

    const onToggle = (e: Event) => {
      const target = e.currentTarget as HTMLDetailsElement;
      if (target.open) {
        groups.filter((x) => x !== target).forEach((x) => {
          x.open = false;
        });
      }
    };

    groups.forEach((d) => d.addEventListener("toggle", onToggle));

    const onDocClick = (e: MouseEvent) => {
      if (!(e.target instanceof Element) || !e.target.closest(`.${prefix}-header`)) {
        closeAll();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        const open = groups.find((x) => x.open);
        if (open) open.querySelector("summary")?.focus();
        else if (menuOpen) toggleRef.current?.focus();
        closeAll();
      }
    };

    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      groups.forEach((d) => d.removeEventListener("toggle", onToggle));
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [prefix, menuOpen]);

  return (
    <header className={`${prefix}-header`} ref={headerRef}>
      <div className={`${prefix}-nav-wrap`}>
        <a className={`${prefix}-wordmark`} href={homeHref}>
          <span className={`${prefix}-brand-symbol`} aria-hidden="true">
            {BRAND.mark}
          </span>
          {BRAND.wordmarkLead}
          <span>{BRAND.wordmarkAccent}</span>
        </a>

        <button
          ref={toggleRef}
          type="button"
          className={`${prefix}-menu-toggle`}
          aria-expanded={menuOpen}
          aria-controls={`${prefix}-primary-nav`}
          onClick={() => setMenuOpen((v) => !v)}
        >
          <span>{menuOpen ? "Close" : "Menu"}</span>
          {menuOpen ? <X size={16} aria-hidden="true" /> : <Menu size={16} aria-hidden="true" />}
        </button>

        <nav
          id={`${prefix}-primary-nav`}
          className={`${prefix}-nav ${menuOpen ? "is-open" : ""}`}
          aria-label="Main navigation"
        >
          <div className={`${prefix}-nav-links`}>
            {NAV_GROUPS.map((group) => (
              <details className={`${prefix}-nav-group`} key={group.label}>
                <summary>
                  <span>{group.label}</span>
                  <ChevronDown size={14} aria-hidden="true" />
                </summary>
                <div className={`${prefix}-nav-pop`}>
                  {group.items.map((item) => (
                    <a href={item.href} key={item.href} className={`${prefix}-pop-item`}>
                      <span className={`${prefix}-pop-title`}>
                        {item.label}
                        {item.badge ? (
                          <span className={`${prefix}-pop-badge`}>{item.badge}</span>
                        ) : null}
                      </span>
                      {showDescriptions ? (
                        <span className={`${prefix}-pop-desc`}>{item.desc}</span>
                      ) : null}
                    </a>
                  ))}
                </div>
              </details>
            ))}
            <a className={`${prefix}-nav-link`} href="/pricing/">
              Pricing
            </a>
          </div>

          <div className={`${prefix}-nav-actions`}>
            {telegramUrl ? (
              <a
                className={`${prefix}-nav-telegram`}
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>Telegram</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            ) : (
              <span
                className={`${prefix}-nav-telegram is-placeholder`}
                aria-disabled="true"
                title="Telegram channel unavailable"
              >
                <span>Telegram</span>
                <span className={`${prefix}-pop-badge`}>Unavailable</span>
              </span>
            )}
            <a className={`${prefix}-nav-login`} href="/app/login/">
              Log in
            </a>
            {useApplyModal ? (
              <button
                type="button"
                className={`${prefix}-btn ${prefix}-btn-primary ${prefix}-btn-sm`}
                onClick={() => window.dispatchEvent(new CustomEvent("paystrax:open-apply"))}
              >
                <span>Apply as a merchant</span>
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            ) : (
              <a className={`${prefix}-btn ${prefix}-btn-primary ${prefix}-btn-sm`} href="/?apply=1">
                <span>Apply as a merchant</span>
                <ArrowRight size={14} aria-hidden="true" />
              </a>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
