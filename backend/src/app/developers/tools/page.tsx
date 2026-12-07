"use client";

import React, { useState } from "react";
import { Download, SlidersHorizontal, Plug, CheckCircle2, Globe } from "lucide-react";
import { PageHeader, Button, StatusBadge } from "@/components/ui/Primitives";
import { useWorkspace } from "@/components/layout/WorkspaceContext";

export default function ToolsPage() {
  const { showToast } = useWorkspace();
  const [splitPct, setSplitPct] = useState(65);
  const [countryRule, setCountryRule] = useState("FR, DE, NL, BE -> PayStrax Primary");

  return (
    <div className="space-y-8">
      <PageHeader
        title="Tools"
        description="Official WooCommerce extensions and multi-PSP routing modules built by PayStrax engineering."
        bordered
      />

      {/* Module 1: PayStrax Loader — Full-Width Asymmetric Split (Spec Left + Live Routing Simulator Right) */}
      <section className="grid grid-cols-1 gap-8 border-b border-[#E6E8EC] pb-8 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <h2 className="text-[17px] font-semibold text-[#0C1116]">PayStrax Loader</h2>
            <StatusBadge label="v1.1.0" tone="brand" dot={false} subtle={false} />
            <span className="text-[12px] text-[#7F8895]">WooCommerce</span>
          </div>
          <p className="text-[13.5px] leading-6 text-[#4E5764]">
            Route card checkout traffic dynamically between PayStrax and your existing PSP by percentage split, buyer country, or order value threshold for higher authorization resilience.
          </p>
          <ul className="space-y-2 text-[13px] text-[#0C1116]">
            <li className="flex items-center gap-2">
              <Plug className="h-4 w-4 text-[#0A586B]" />
              Auto-detects installed WooCommerce card gateways
            </li>
            <li className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-[#0A586B]" />
              Geo-routing and basket-size rules
            </li>
            <li className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-[#0A586B]" />
              Zero-downtime percentage allocation
            </li>
          </ul>
          <p className="text-[12px] text-[#7F8895]">
            Install via <strong>WordPress → Plugins → Add New → Upload</strong>, then configure splits under <strong>WooCommerce → PayStrax Loader</strong>.
          </p>
          <Button
            variant="primary"
            onClick={() => showToast("Download unavailable in this sandbox: paystrax-loader-1.1.0.zip (demo)", "success")}
          >
            <Download className="h-3.5 w-3.5" />
            Download PayStrax Loader (.zip)
          </Button>
        </div>

        <div className="lg:col-span-6 lg:border-l lg:border-[#E6E8EC] lg:pl-8 flex flex-col justify-center space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-[#0C1116]">Routing split simulator</span>
            <span className="font-mono text-[12.5px] font-semibold text-[#0A586B] tabular-nums">
              {splitPct}% PayStrax · {100 - splitPct}% Secondary PSP
            </span>
          </div>
          <input
            type="range"
            min={10}
            max={90}
            step={5}
            value={splitPct}
            onChange={(e) => setSplitPct(Number(e.target.value))}
            aria-label="PayStrax traffic percentage"
            className="w-full accent-[#0A586B] cursor-pointer"
          />
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#E6E8EC]">
            <div className="bg-[#0A586B] transition-all" style={{ width: `${splitPct}%` }} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EFF1F4] pt-3 text-[12px]">
            <span className="font-mono text-[#525B66]">{countryRule}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                setCountryRule((r) =>
                  r.includes("FR")
                    ? "Orders > €500.00 -> PayStrax 3DS Optimized"
                    : "FR, DE, NL, BE -> PayStrax Primary"
                )
              }
            >
              Switch example rule
            </Button>
          </div>
        </div>
      </section>

      {/* Module 2: PayStrax Payment Gateway — Clean Horizontal Split */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <h2 className="text-[17px] font-semibold text-[#0C1116]">PayStrax Payment</h2>
            <StatusBadge label="v2.4.1" tone="success" />
            <span className="text-[12px] text-[#7F8895]">WooCommerce</span>
          </div>
          <p className="text-[13.5px] leading-6 text-[#4E5764]">
            Official card, Apple Pay, Google Pay, SEPA, and USDT (TRC-20) payment gateway extension for WordPress 6+ and WooCommerce 6+ with HPOS support.
          </p>
          <ul className="space-y-2 text-[13px] text-[#0C1116]">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#0E7A48]" />
              Full High-Performance Order Storage (HPOS) compatibility
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#0E7A48]" />
              Supports Checkout Studio custom <code className="font-mono text-[12px]">theme_id</code>
            </li>
          </ul>
          <Button
            variant="secondary"
            onClick={() => showToast("Download unavailable in this sandbox: paystrax-payment-2.4.1.zip (demo)", "success")}
          >
            <Download className="h-3.5 w-3.5" />
            Download Gateway (.zip)
          </Button>
        </div>

        <div className="lg:col-span-6 lg:border-l lg:border-[#E6E8EC] lg:pl-8">
          <p className="mb-2 text-[12.5px] font-semibold text-[#0C1116]">Runtime compatibility</p>
          <dl className="divide-y divide-[#EFF1F4] border-y border-[#E6E8EC] text-[13px]">
            {[
              ["WordPress", "6.0+"],
              ["WooCommerce", "6.0+ · HPOS & Checkout Blocks"],
              ["PHP Runtime", "8.0 – 8.4"],
              ["Webhook Sync", "HMAC-SHA256 verified"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between py-2.5">
                <dt className="text-[#7F8895]">{k}</dt>
                <dd className="font-mono text-[12.5px] font-medium text-[#0C1116]">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  );
}
