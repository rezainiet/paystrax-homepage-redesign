"use client";

import React, { useState } from "react";
import { ShieldCheck, Sliders, Smartphone, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { PageHeader, Button, StatusBadge } from "@/components/ui/Primitives";
import { useWorkspace } from "@/components/layout/WorkspaceContext";

export default function VirtualCardsPage() {
  const { showToast } = useWorkspace();
  const [waitlisted, setWaitlisted] = useState(false);
  const [revealMock, setRevealMock] = useState(false);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Virtual cards"
        description="Issue balance-linked commercial debit cards for operating expenses with per-card limits and mobile wallet provisioning."
        badge={<StatusBadge label="Opening soon" tone="brand" dot={false} subtle={false} />}
        bordered
      />

      {/* Brex / Ramp Asymmetric Editorial Card Showcase (Direct on pure white canvas!) */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
        {/* Left Anodized Carbon Physical-Feel Card Render */}
        <div className="lg:col-span-5 flex flex-col items-center lg:items-start">
          <div className="w-full max-w-[380px] rounded-xl border border-[#1E2530] bg-[#0D1117] p-6 text-white shadow-[0_24px_48px_-18px_rgba(12,17,22,0.45)]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-4 w-4 rounded-sm bg-[#0A586B]" />
                <span className="text-[13px] font-semibold tracking-[0.06em]">CIRCUSPAY</span>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-white/55">
                Commercial
              </span>
            </div>

            {/* Precision EMV Chip SVG */}
            <div className="mt-8 flex items-center justify-between">
              <svg viewBox="0 0 42 30" className="h-7 w-10" aria-hidden="true">
                <rect x="0.75" y="0.75" width="40.5" height="28.5" rx="4.5" fill="#C9B07A" fillOpacity="0.22" stroke="#C9B07A" strokeOpacity="0.65" strokeWidth="1.2" />
                <line x1="14" y1="1" x2="14" y2="29" stroke="#C9B07A" strokeOpacity="0.45" />
                <line x1="28" y1="1" x2="28" y2="29" stroke="#C9B07A" strokeOpacity="0.45" />
                <line x1="1" y1="15" x2="41" y2="15" stroke="#C9B07A" strokeOpacity="0.45" />
              </svg>
              <span className="rounded border border-white/15 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-wider text-white/65">
                Preview
              </span>
            </div>

            <p className="mt-6 font-mono text-[16px] tracking-[0.15em] text-white/95 tabular-nums">
              {revealMock ? "4532  8910  4402  9184" : "••••  ••••  ••••  9184"}
            </p>

            <div className="mt-6 flex items-end justify-between text-[11px]">
              <div>
                <p className="text-[9px] uppercase tracking-wider text-white/45">Cardholder entity</p>
                <p className="mt-0.5 font-medium tracking-wide text-white/90">ATELIER NORDIQUE SAS</p>
              </div>
              <div className="text-right font-mono tabular-nums">
                <p className="text-[9px] uppercase tracking-wider text-white/45">Exp / CVC</p>
                <p className="mt-0.5 text-white/90">{revealMock ? "09/29 · 814" : "••/•• · •••"}</p>
              </div>
            </div>
          </div>

          <div className="mt-3">
            <Button variant="ghost" size="sm" onClick={() => setRevealMock(!revealMock)}>
              {revealMock ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {revealMock ? "Mask sample digits" : "Inspect sample card digits"}
            </Button>
          </div>
        </div>

        {/* Right Specification List & Waitlist */}
        <div className="lg:col-span-7 space-y-6">
          <div>
            <h2 className="text-[17px] font-semibold tracking-[-0.015em] text-[#0C1116]">
              Spend directly from your settled PayStrax EUR balance
            </h2>
            <p className="mt-1.5 text-[13.5px] leading-6 text-[#525B66]">
              Remove payout clearing lag by funding ad spend, cloud hosting, logistics, and vendor invoices straight from your operating balance. Network rails (Visa or Mastercard) and Apple Pay / Google Pay tokenization will be confirmed at launch.
            </p>
          </div>

          <div className="divide-y divide-[#EFF1F4] border-y border-[#E6E8EC]">
            {[
              {
                icon: Sliders,
                title: "Granular spend controls",
                desc: "Configure per-transaction, daily, and monthly ceilings or single-use vendor cards.",
              },
              {
                icon: Smartphone,
                title: "Apple Pay & Google Pay",
                desc: "Instant digital wallet provisioning for team travel and contactless purchases.",
              },
              {
                icon: ShieldCheck,
                title: "Real-time ledger sync",
                desc: "Freeze compromised cards instantaneously and reconcile receipts in one feed.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3.5 py-3.5">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#0A586B]" />
                  <div>
                    <p className="text-[13.5px] font-medium text-[#0C1116]">{item.title}</p>
                    <p className="mt-0.5 text-[12.5px] text-[#7F8895]">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {waitlisted ? (
              <div className="inline-flex items-center gap-2 rounded-md bg-[#EDF8F2] px-3.5 py-2 text-[13px] font-medium text-[#0E7A48]">
                <CheckCircle2 className="h-4 w-4" />
                Atelier Nordique SAS is enrolled for Virtual Cards early access.
              </div>
            ) : (
              <Button
                variant="primary"
                onClick={() => {
                  setWaitlisted(true);
                  showToast("Sample interest recorded in this view", "success");
                }}
              >
                Request early access
              </Button>
            )}
            <span className="text-[12.5px] text-[#7F8895]">Card issuance opening soon</span>
          </div>
        </div>
      </div>
    </div>
  );
}
