"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Lock, MailCheck, MessageSquare, ShieldCheck } from "lucide-react";
import { PaystraxBrandMark } from "./BrandSignature";
import { SemanticStatusBadge } from "@/components/icons/StatusIcons";

const PORTAL_STAGES = [
  {
    step: "01",
    title: "Create portal account",
    route: "/register",
    cta: "Create portal account",
    desc: "Register with your business name, work email, and a strong password (14+ characters).",
    icon: ShieldCheck,
  },
  {
    step: "02",
    title: "Verify work email",
    route: "/verify-email",
    cta: "Verify email code",
    desc: "Confirm ownership with a single-use 6-digit email verification code valid for 10 minutes.",
    icon: MailCheck,
  },
  {
    step: "03",
    title: "Access merchant portal",
    route: "/login",
    cta: "Sign in to portal",
    desc: "Sign in to contact merchant operations, track support replies, and manage account security.",
    icon: MessageSquare,
  },
];

const WORKING_CAPABILITIES = [
  "Verified merchant sign-in with HttpOnly session cookies and session revocation",
  "Direct support requests and persisted conversation history with merchant operations",
  "Self-service password reset links and authenticated password change with security alerts",
];

export function MerchantPlatformShowcase() {
  return (
    <div className="space-y-6">
      {/* Three-step verified access flow */}
      <div className="grid grid-cols-1 divide-y divide-[var(--brand-border)] rounded-xl border border-[var(--brand-border)] bg-[var(--brand-paper)] md:grid-cols-3 md:divide-x md:divide-y-0">
        {PORTAL_STAGES.map((stage) => {
          const Icon = stage.icon;
          return (
            <div key={stage.step} className="flex flex-col justify-between gap-4 p-5 sm:p-6">
              <div>
                <div className="flex items-center justify-between">
                  <span className="hp-mono text-[11px] font-semibold text-[#5D5A54]">
                    STEP {stage.step}
                  </span>
                  <Icon className="h-4 w-4 text-[var(--brand-accent)]" aria-hidden="true" />
                </div>
                <h3 className="mt-3 hp-display text-[17px] font-bold tracking-[-0.02em] text-[var(--brand-text)]">
                  {stage.title}
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#54524D]">
                  {stage.desc}
                </p>
              </div>
              <Link
                href={stage.route}
                className="inline-flex min-h-[36px] items-center gap-1.5 text-[12.5px] font-semibold text-[var(--brand-text)] underline underline-offset-4 hover:text-[var(--brand-accent)]"
              >
                {stage.cta}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          );
        })}
      </div>

      {/* Sanitized Portal Workspace Preview (Honest fixture, zero fabricated processing figures) */}
      <div className="grid grid-cols-1 gap-6 rounded-xl border border-[var(--brand-border)] bg-[var(--brand-surface)] p-5 sm:p-7 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <SemanticStatusBadge tone="confirmed" label="Available after email verification" />
          </div>
          <h3 className="hp-display text-[21px] font-bold tracking-[-0.02em] text-[var(--brand-text)]">
            Verified merchant account portal
          </h3>
          <ul className="space-y-2.5 pt-0.5 text-[13.5px] text-[#3B3A36]">
            {WORKING_CAPABILITIES.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#174C3B]"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="rounded-lg border border-[#DFDBD1] bg-[var(--brand-paper)] p-4">
            <div className="flex flex-wrap items-center gap-2">
              <SemanticStatusBadge tone="pending" label="Provider-gated features" />
            </div>
            <h4 className="mt-2.5 hp-display text-[15.5px] font-bold text-[var(--brand-text)]">
              Payments, settlements &amp; payouts
            </h4>
            <p className="mt-1 text-[13px] leading-relaxed text-[#54524D]">
              Live payment collection, settlement ledgers, and payout transfers remain unavailable
              inside the merchant portal until underwriting is approved and a verified processing
              provider is connected to your account.
            </p>
            <Link
              href="/merchant-review"
              className="mt-2.5 inline-flex items-center gap-1 text-[12.5px] font-semibold text-[var(--brand-text)] underline underline-offset-4 hover:text-[var(--brand-accent)]"
            >
              Read the merchant review guide
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/register"
              className="inline-flex h-11 items-center gap-1.5 rounded-[var(--brand-radius)] bg-[var(--brand-primary)] px-4 text-[13px] font-semibold text-[var(--brand-paper)] transition hover:bg-[var(--brand-accent)]"
            >
              Sign up
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/login"
              className="inline-flex h-11 items-center rounded-[var(--brand-radius)] border border-[#CFCBC1] px-4 text-[13px] font-semibold text-[var(--brand-text)] transition hover:border-[#111110]"
            >
              Log in
            </Link>
          </div>
        </div>

        {/* Authentic sanitized portal screen preview */}
        <div
          aria-label="Illustrative preview of the verified merchant portal using sample data"
          className="flex flex-col justify-between rounded-xl border border-[var(--brand-border)] bg-[var(--brand-paper)] p-4 sm:p-5 lg:col-span-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--brand-border)] pb-3">
            <div className="flex items-center gap-2">
              <PaystraxBrandMark className="h-5 w-5" compact />
              <span className="hp-display text-[13px] font-bold text-[var(--brand-text)]">
                Merchant Portal
              </span>
            </div>
            <span className="rounded border border-[#D4CFC4] bg-white px-2 py-0.5 hp-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[#56534C]">
              Illustrative preview · Sample data
            </span>
          </div>

          <div className="mt-3.5 rounded-lg border border-[var(--brand-border)] bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="hp-mono text-[10px] uppercase tracking-[0.08em] text-[#7A4431]">
                  Verified merchant account
                </p>
                <p className="mt-0.5 hp-display text-[17px] font-bold text-[var(--brand-text)]">
                  Northwind Commerce Ltd
                </p>
                <p className="text-[12px] text-[#5A5851] break-all">
                  ops@northwind-sample.invalid
                </p>
              </div>
              <SemanticStatusBadge tone="confirmed" label="Email verified" />
            </div>

            <div className="mt-3.5 grid grid-cols-1 gap-2.5 border-t border-[#E6E2D8] pt-3.5 sm:grid-cols-2">
              <div className="rounded-md border border-[#E6E2D8] bg-[#FAF9F5] p-3">
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-[11.5px] font-semibold text-[var(--brand-text)]">
                    Payment readiness
                  </span>
                  <Lock className="h-3.5 w-3.5 text-[#7A4B0C]" aria-hidden="true" />
                </div>
                <p className="mt-1 text-[11.5px] leading-snug text-[#54524D]">
                  Unavailable until underwriting is approved and a provider is connected.
                </p>
              </div>

              <div className="rounded-md border border-[#E6E2D8] bg-[#FAF9F5] p-3">
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-[11.5px] font-semibold text-[var(--brand-text)]">
                    Operations support
                  </span>
                  <MessageSquare className="h-3.5 w-3.5 text-[#174C3B]" aria-hidden="true" />
                </div>
                <p className="mt-1 text-[11.5px] leading-snug text-[#54524D]">
                  Direct thread history with merchant operations and first-login tour.
                </p>
              </div>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#E6E2D8] bg-[#FAF9F5] px-3 py-2 text-[11.5px] text-[#4A4842]">
              <span>Password &amp; session controls</span>
              <span className="hp-mono text-[10.5px] font-semibold text-[#174C3B]">
                Active session · 14+ char policy
              </span>
            </div>
          </div>

          <p className="mt-3 text-[11.5px] leading-snug text-[#5D5A54]">
            Fixture shown for orientation only. No live balances, payouts, or processing volume are
            simulated here.
          </p>
        </div>
      </div>
    </div>
  );
}
