"use client";

import React, { useMemo, useState } from "react";
import { Search, Clock } from "lucide-react";
import {
  PageHeader,
  UnderlineTabs,
  Button,
  StatusBadge,
} from "@/components/ui/Primitives";
import { PaymentMethodLogo } from "@/components/icons/BrandMarks";
import { PAYMENT_METHODS_CATALOG } from "@/data/mockData";
import { useWorkspace } from "@/components/layout/WorkspaceContext";

export default function PaymentMethodsPage() {
  const { showToast } = useWorkspace();
  const [query, setQuery] = useState("");
  const [regionTab, setRegionTab] = useState<
    "ALL" | "Western Europe" | "Central Europe" | "Southern Europe"
  >("ALL");
  const [requestedIds, setRequestedIds] = useState<string[]>([]);

  const activeMethods = PAYMENT_METHODS_CATALOG.filter((m) => m.active);
  const otherMethods = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PAYMENT_METHODS_CATALOG.filter((m) => {
      if (m.active) return false;
      if (regionTab !== "ALL" && m.region !== regionTab) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.currencies.toLowerCase().includes(q) ||
        m.region.toLowerCase().includes(q)
      );
    });
  }, [query, regionTab]);

  const handleRequest = (id: string, name: string) => {
    if (requestedIds.includes(id)) return;
    setRequestedIds((prev) => [...prev, id]);
    showToast(`Simulated activation request for ${name}`, "success");
  };

  return (
    <div className="space-y-7">
      <PageHeader
        title="Payment methods"
        description="Active card and wallet rails enabled across your checkout, plus regional European APMs."
      />

      {/* Active Rails — Sleek Borderless 3-Column Horizontal Band */}
      <section>
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="text-[13.5px] font-semibold text-[#0C1116]">
            Active rails ({activeMethods.length})
          </h2>
          <span className="text-[12px] text-[#7F8895]">Live on hosted & API checkouts</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 border-y border-[#E6E8EC]">
          {activeMethods.map((m, idx) => (
            <div
              key={m.id}
              className={
                idx === 0
                  ? "py-4 md:pr-6"
                  : idx === 1
                    ? "py-4 border-t border-[#E6E8EC] md:border-t-0 md:border-l md:border-[#E6E8EC] md:px-6"
                    : "py-4 border-t border-[#E6E8EC] md:border-t-0 md:border-l md:border-[#E6E8EC] md:pl-6"
              }
            >
              <div className="flex items-center justify-between gap-2">
                <PaymentMethodLogo id={m.id} />
                <StatusBadge label="Active" tone="success" />
              </div>
              <p className="mt-3 text-[14px] font-semibold text-[#0C1116]">{m.name}</p>
              <p className="mt-0.5 text-[12px] text-[#7F8895]">{m.currencies}</p>
              <div className="mt-2.5 flex items-center justify-between text-[12px] text-[#525B66]">
                <span>{m.settlementSpeed}</span>
                <span className="font-mono font-medium text-[#0C1116]">{m.feeSummary}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* High-Density Scannable 13-Row European APM Activation Table (Replaces 13-card grid!) */}
      <section className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-[14.5px] font-semibold text-[#0C1116]">
              European & regional payment methods
            </h2>
            <p className="text-[12.5px] text-[#7F8895]">
              Request local bank redirects and wallets to lift conversion across EU markets.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7F8895]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search method or currency..."
              className="h-8.5 w-full rounded-md border border-[#D5D9DF] bg-white pl-8 pr-3 text-[13px] text-[#0C1116] placeholder:text-[#7F8895] focus:border-[#0A586B] focus:outline-none"
            />
          </div>
        </div>

        <UnderlineTabs
          value={regionTab}
          onChange={setRegionTab}
          tabs={[
            { id: "ALL", label: "All regions", count: 13 },
            { id: "Western Europe", label: "Western Europe", count: 4 },
            { id: "Central Europe", label: "Central Europe", count: 6 },
            { id: "Southern Europe", label: "Southern Europe", count: 3 },
          ]}
        />

        {/* Mobile Stacked List */}
        <div className="sm:hidden divide-y divide-[#EFF1F4]">
          {otherMethods.map((m) => {
            const isRequested = requestedIds.includes(m.id);
            return (
              <div key={m.id} className="flex items-center justify-between gap-3 py-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <PaymentMethodLogo id={m.id} className="h-6 w-11 shrink-0" />
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-medium text-[#0C1116]">{m.name}</p>
                    <p className="truncate text-[11.5px] text-[#7F8895]">
                      {m.currencies} · {m.feeSummary}
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant={isRequested ? "ghost" : "secondary"}
                  disabled={isRequested}
                  onClick={() => handleRequest(m.id, m.name)}
                >
                  {isRequested ? "Pending" : "Request"}
                </Button>
              </div>
            );
          })}
        </div>

        {/* Desktop Scannable Operational Table */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#E6E8EC] text-[11.5px] font-medium text-[#7F8895]">
                <th className="py-2.5 pr-4 font-medium">Payment method</th>
                <th className="py-2.5 px-3 font-medium">Region</th>
                <th className="py-2.5 px-3 font-medium">Currencies</th>
                <th className="py-2.5 px-3 font-medium">Settlement</th>
                <th className="py-2.5 px-3 font-medium">Pricing</th>
                <th className="py-2.5 pl-3 text-right font-medium">Activation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF1F4] text-[13px]">
              {otherMethods.map((m) => {
                const isRequested = requestedIds.includes(m.id);
                return (
                  <tr key={m.id} className="hover:bg-[#F7F8F9] transition-colors">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <PaymentMethodLogo id={m.id} className="h-6 w-11 shrink-0" />
                        <span className="font-medium text-[#0C1116]">{m.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-[#525B66]">{m.region}</td>
                    <td className="py-3 px-3 font-mono text-[12px] text-[#4E5764]">{m.currencies}</td>
                    <td className="py-3 px-3 text-[#525B66]">{m.settlementSpeed}</td>
                    <td className="py-3 px-3 font-mono text-[12.5px] font-medium text-[#0C1116]">
                      {m.feeSummary}
                    </td>
                    <td className="py-3 pl-3 text-right">
                      {isRequested ? (
                        <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#9A5504]">
                          <Clock className="h-3.5 w-3.5" />
                          Under review
                        </span>
                      ) : (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleRequest(m.id, m.name)}
                        >
                          Request activation
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
