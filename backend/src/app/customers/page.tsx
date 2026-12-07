"use client";

import React, { useMemo, useState } from "react";
import { Download, Search, Users } from "lucide-react";
import {
  PageHeader,
  KpiLedgerStrip,
  UnderlineTabs,
  Money,
  Button,
  StatusBadge,
  Drawer,
  EmptyState,
} from "@/components/ui/Primitives";
import { CUSTOMERS, TRANSACTIONS, type Customer } from "@/data/mockData";
import { downloadCsv, formatCurrency } from "@/lib/format";
import { useWorkspace } from "@/components/layout/WorkspaceContext";

export default function CustomersPage() {
  const { showToast } = useWorkspace();
  const [query, setQuery] = useState("");
  const [segment, setSegment] = useState<"ALL" | Customer["status"]>("ALL");
  const [selected, setSelected] = useState<Customer | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CUSTOMERS.filter((c) => {
      if (segment !== "ALL" && c.status !== segment) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q)
      );
    });
  }, [query, segment]);

  const metrics = useMemo(() => {
    const total = filtered.length;
    const active = filtered.filter((c) => c.status === "Active").length;
    const orders = filtered.reduce((s, c) => s + c.orders, 0);
    const avgLtv = total ? filtered.reduce((s, c) => s + c.ltv, 0) / total : 0;
    return { total, active, orders, avgLtv };
  }, [filtered]);

  const customerTx = useMemo(() => {
    if (!selected) return [];
    return TRANSACTIONS.filter((t) => t.customerEmail === selected.email);
  }, [selected]);

  const handleExport = () => {
    downloadCsv(
      "paystrax-customers.csv",
      ["ID", "Name", "Company", "Email", "Country", "Orders", "Lifetime Value EUR", "Status"],
      filtered.map((c) => [c.id, c.name, c.company, c.email, c.countryCode, c.orders, c.ltv.toFixed(2), c.status])
    );
    showToast(`Exported ${filtered.length} customer records`, "success");
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Customers"
        description="Verified payer directory with lifetime settlement value, preferred rails, and payment history."
        actions={
          <Button variant="secondary" onClick={handleExport}>
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
        }
      />

      <KpiLedgerStrip
        columns={4}
        items={[
          { label: "Total customers", value: String(metrics.total), subtext: "Verified payer profiles" },
          { label: "Active", value: String(metrics.active), subtext: "Settled within 30d" },
          { label: "Completed orders", value: String(metrics.orders), subtext: "All payment rails" },
          { label: "Avg. lifetime value", value: formatCurrency(metrics.avgLtv), subtext: "Gross settled / buyer" },
        ]}
      />

      <div className="space-y-3">
        <UnderlineTabs
          value={segment}
          onChange={setSegment}
          tabs={[
            { id: "ALL", label: "All customers", count: CUSTOMERS.length },
            { id: "Active", label: "Active", count: CUSTOMERS.filter((c) => c.status === "Active").length },
            { id: "New", label: "New", count: CUSTOMERS.filter((c) => c.status === "New").length },
            { id: "At Risk", label: "At Risk", count: CUSTOMERS.filter((c) => c.status === "At Risk").length },
          ]}
        />

        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7F8895]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by customer, company, email, or market..."
            className="h-8.5 w-full rounded-md border border-[#D5D9DF] bg-white pl-8 pr-3 text-[13px] text-[#0C1116] placeholder:text-[#7F8895] focus:border-[#0A586B] focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="border-t border-[#E6E8EC]">
          <EmptyState
            icon={<Users className="h-4.5 w-4.5" />}
            title="No matching customers"
            description="Try a different search term or segment tab."
            action={
              <Button
                size="sm"
                onClick={() => {
                  setQuery("");
                  setSegment("ALL");
                }}
              >
                Reset search
              </Button>
            }
          />
        </div>
      ) : (
        <>
          {/* Mobile Purpose-Built Customer List (< 640px) */}
          <div className="border-t border-[#E6E8EC] sm:hidden">
            {filtered.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelected(c)}
                className="flex w-full items-center justify-between gap-3 border-b border-[#EFF1F4] py-3.5 text-left active:bg-[#F7F8F9] cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-medium text-[#0C1116]">{c.name}</p>
                  <p className="truncate text-[12px] text-[#7F8895]">
                    {c.company} · {c.countryCode}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <Money amount={c.ltv} size="md" className="font-semibold" />
                  <p className="text-[11.5px] text-[#7F8895] tabular-nums">{c.orders} orders</p>
                </div>
              </button>
            ))}
          </div>

          {/* Desktop Edge-to-Edge Customer Table (>= 640px) */}
          <div className="hidden sm:block overflow-x-auto border-t border-[#E6E8EC]">
            <table className="w-full min-w-[700px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E6E8EC] text-[11.5px] font-medium text-[#7F8895]">
                  <th className="py-2.5 pr-4 font-medium">Customer</th>
                  <th className="py-2.5 px-3 font-medium">Market</th>
                  <th className="py-2.5 px-3 font-medium">Preferred rail</th>
                  <th className="py-2.5 px-3 font-medium">Status</th>
                  <th className="py-2.5 px-3 text-right font-medium">Orders</th>
                  <th className="py-2.5 px-3 font-medium">Last payment</th>
                  <th className="py-2.5 pl-3 text-right font-medium">Lifetime value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF1F4] text-[13px]">
                {filtered.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => setSelected(c)}
                    className="transition-colors hover:bg-[#F7F8F9] cursor-pointer"
                  >
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F4F5F7] text-[11px] font-semibold text-[#4E5764]">
                          {c.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .slice(0, 2)}
                        </span>
                        <div>
                          <p className="font-medium text-[#0C1116]">{c.name}</p>
                          <p className="text-[11.5px] text-[#7F8895]">
                            {c.company} · {c.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-[#4E5764]">
                      <span className="mr-1.5 font-mono text-[11px] font-semibold text-[#7F8895]">
                        {c.countryCode}
                      </span>
                      {c.country}
                    </td>
                    <td className="py-3 px-3 text-[#4E5764]">{c.preferredMethod}</td>
                    <td className="py-3 px-3">
                      <StatusBadge
                        label={c.status}
                        tone={
                          c.status === "Active"
                            ? "success"
                            : c.status === "At Risk"
                              ? "warning"
                              : "brand"
                        }
                      />
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-[#0C1116] tabular-nums">
                      {c.orders}
                    </td>
                    <td className="py-3 px-3 text-[12px] text-[#525B66] tabular-nums">
                      {c.lastPayment}
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <Money amount={c.ltv} size="md" className="font-semibold" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name ?? ""}
        subtitle={selected ? `${selected.id} · ${selected.company}` : undefined}
      >
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 border-y border-[#E6E8EC] py-3.5">
              <div>
                <p className="text-[11.5px] text-[#7F8895]">Lifetime value</p>
                <div className="mt-1">
                  <Money amount={selected.ltv} size="lg" />
                </div>
              </div>
              <div className="border-l border-[#E6E8EC] pl-4">
                <p className="text-[11.5px] text-[#7F8895]">Average order</p>
                <div className="mt-1">
                  <Money amount={selected.avgOrder} size="lg" />
                </div>
              </div>
            </div>

            <dl className="divide-y divide-[#EFF1F4] text-[13px]">
              {[
                ["Email", selected.email],
                ["Company", selected.company],
                ["Market", `${selected.country} (${selected.countryCode})`],
                ["Preferred rail", selected.preferredMethod],
                ["Customer since", selected.createdAt],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3 py-2.5">
                  <dt className="text-[#7F8895]">{k}</dt>
                  <dd className="text-right font-medium text-[#0C1116]">{v}</dd>
                </div>
              ))}
            </dl>

            <div>
              <h3 className="mb-2 text-[13px] font-semibold text-[#0C1116]">Recent payments</h3>
              <div className="divide-y divide-[#EFF1F4] border-t border-[#E6E8EC]">
                {customerTx.length > 0 ? (
                  customerTx.map((t) => (
                    <div key={t.id} className="flex items-center justify-between py-2.5 text-[13px]">
                      <div>
                        <p className="font-mono text-[12px] font-medium text-[#0C1116]">{t.id}</p>
                        <p className="text-[11.5px] text-[#7F8895]">
                          {t.date} · {t.method}
                        </p>
                      </div>
                      <Money amount={t.amount} size="sm" className="font-semibold" />
                    </div>
                  ))
                ) : (
                  <p className="py-4 text-[12.5px] text-[#7F8895]">
                    Older payments archived beyond the latest 200 ledger entries.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
