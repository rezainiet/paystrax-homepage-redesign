"use client";

import React, { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { PageHeader, Button, Money } from "@/components/ui/Primitives";
import {
  LedgerAreaChart,
  LedgerBarChart,
  Sparkline,
  SegmentedMeterBar,
} from "@/components/charts/FinancialCharts";
import { TREND_SERIES, PAYMENT_BREAKDOWN, COUNTRY_BREAKDOWN } from "@/data/mockData";
import { cn, downloadCsv, formatCurrency } from "@/lib/format";
import { useWorkspace } from "@/components/layout/WorkspaceContext";

const PERIODS = [
  { id: "7d", label: "7d" },
  { id: "30d", label: "30d" },
  { id: "90d", label: "90d" },
  { id: "12m", label: "12m" },
] as const;

export default function ReportsPage() {
  const { showToast } = useWorkspace();
  const [period, setPeriod] = useState<"7d" | "30d" | "90d" | "12m">("12m");

  const series = TREND_SERIES[period];

  const stats = useMemo(() => {
    const revenue = series.reduce((s, x) => s + x.revenue, 0);
    const volume = series.reduce((s, x) => s + x.transactions, 0);
    const customers = Math.max(12, Math.round(volume * 0.44));
    const aov = volume ? revenue / volume : 0;
    return { revenue, volume, customers, aov };
  }, [series]);

  const handleExport = () => {
    downloadCsv(
      `circuspay-report-${period}.csv`,
      ["Period", "Revenue EUR", "Transactions", "Approval Rate %"],
      series.map((s) => [s.label, s.revenue.toFixed(2), s.transactions, s.approval.toFixed(1)])
    );
    showToast(`Exported ${period} financial analytics report`, "success");
  };

  return (
    <div className="space-y-7">
      <PageHeader
        title="Reports"
        description="Settlement velocity, conversion quality, and payment rail reconciliation."
        actions={
          <>
            <div
              className="inline-flex items-center rounded-md border border-[#D5D9DF] bg-[#F7F8F9] p-0.5"
              role="group"
              aria-label="Report period"
            >
              {PERIODS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPeriod(p.id)}
                  className={cn(
                    "rounded px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer",
                    period === p.id
                      ? "bg-white text-[#0C1116] font-semibold shadow-2xs"
                      : "text-[#525B66] hover:text-[#0C1116]"
                  )}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <Button variant="secondary" onClick={handleExport}>
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
          </>
        }
      />

      {/* Stripe-Style Inline Metric Bar with Mini Sparklines */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border-y border-[#E6E8EC]">
        {[
          {
            label: "Gross revenue",
            value: <Money amount={stats.revenue} size="lg" />,
            delta: "+18.4%",
            spark: series.map((s) => s.revenue),
          },
          {
            label: "Transaction count",
            value: (
              <span className="text-[22px] font-semibold tracking-[-0.025em] text-[#0C1116] tabular-nums">
                {stats.volume.toLocaleString("en-US")}
              </span>
            ),
            delta: "+12.9%",
            spark: series.map((s) => s.transactions),
          },
          {
            label: "Unique customers",
            value: (
              <span className="text-[22px] font-semibold tracking-[-0.025em] text-[#0C1116] tabular-nums">
                {stats.customers.toLocaleString("en-US")}
              </span>
            ),
            delta: "+8.2%",
            spark: series.map((s) => Math.round(s.transactions * 0.44)),
          },
          {
            label: "Avg. order value",
            value: <Money amount={stats.aov} size="lg" />,
            delta: "+4.6%",
            spark: series.map((s) => s.revenue / Math.max(s.transactions, 1)),
          },
        ].map((item, idx) => (
          <div
            key={item.label}
            className={cn(
              "py-4 pr-4",
              idx > 0 && "lg:border-l lg:border-[#E6E8EC] lg:pl-5",
              idx >= 2 && "border-t border-[#E6E8EC] lg:border-t-0",
              idx % 2 === 1 && "border-l border-[#E6E8EC] pl-4 lg:pl-5"
            )}
          >
            <div className="flex items-center justify-between">
              <span className="text-[12px] text-[#525B66]">{item.label}</span>
              <span className="text-[11.5px] font-medium text-[#0E7A48] tabular-nums">
                {item.delta}
              </span>
            </div>
            <div className="mt-2 flex items-end justify-between gap-2">
              {item.value}
              <Sparkline values={item.spark} stroke="#0A586B" />
            </div>
          </div>
        ))}
      </div>

      {/* Full-Width Revenue Trend Canvas */}
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[14.5px] font-semibold text-[#0C1116]">Revenue over time</h2>
            <p className="text-[12px] text-[#7F8895]">
              Gross settled EUR vs prior period ({period})
            </p>
          </div>
          <div className="flex items-center gap-4 text-[11.5px] text-[#7F8895]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-[2px] w-3.5 bg-[#0A586B]" />
              Current ({period})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-[2px] w-3.5 border-t border-dashed border-[#9AA2AE]" />
              Prior
            </span>
          </div>
        </div>
        <LedgerAreaChart
          data={series}
          valueKey="revenue"
          stroke="#0A586B"
          height={250}
          showPriorComparison
          formatY={(v) => `€${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : Math.round(v)}`}
          formatTooltip={(v) => formatCurrency(v)}
        />
      </section>

      {/* Two-Column Hairline-Separated Reconciliation Breakdown */}
      <div className="grid grid-cols-1 gap-8 border-t border-[#E6E8EC] pt-6 lg:grid-cols-12">
        <section className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[14.5px] font-semibold text-[#0C1116]">Breakdown by payment rail</h2>
            <span className="text-[12px] text-[#7F8895]">Approval & share</span>
          </div>
          <SegmentedMeterBar segments={PAYMENT_BREAKDOWN} />
          <div className="divide-y divide-[#EFF1F4] border-t border-[#E6E8EC]">
            {PAYMENT_BREAKDOWN.map((m) => (
              <div key={m.name} className="flex items-center justify-between py-2.5 text-[13px]">
                <span className="flex items-center gap-2.5 font-medium text-[#0C1116]">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: m.color }} />
                  {m.name}
                </span>
                <div className="flex items-center gap-5 tabular-nums">
                  <span className="hidden sm:inline text-[12px] text-[#7F8895]">
                    {m.approval.toFixed(1)}% approved
                  </span>
                  <span className="w-12 text-right text-[12px] text-[#525B66]">{m.share}%</span>
                  <span className="w-24 text-right font-mono font-medium text-[#0C1116]">
                    {formatCurrency(m.amount)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 lg:border-l lg:border-[#E6E8EC] lg:pl-7 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[14.5px] font-semibold text-[#0C1116]">Geographic markets</h2>
            <span className="text-[12px] text-[#7F8895]">Top 5 EU</span>
          </div>
          <div className="divide-y divide-[#EFF1F4] border-t border-[#E6E8EC]">
            {COUNTRY_BREAKDOWN.map((c) => (
              <div key={c.code} className="flex items-center justify-between py-2.5 text-[13px]">
                <span className="flex items-center gap-2 text-[#0C1116]">
                  <span className="w-6 font-mono text-[11px] font-semibold text-[#7F8895]">
                    {c.code}
                  </span>
                  <span className="font-medium">{c.country}</span>
                  <span className="text-[12px] text-[#7F8895]">({c.customers})</span>
                </span>
                <span className="font-mono font-medium text-[#0C1116] tabular-nums">
                  {formatCurrency(c.volume)}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Transaction Volume Bar Section */}
      <section className="border-t border-[#E6E8EC] pt-6">
        <div className="mb-3">
          <h2 className="text-[14.5px] font-semibold text-[#0C1116]">Transaction volume</h2>
          <p className="text-[12px] text-[#7F8895]">Completed checkout volume per period</p>
        </div>
        <LedgerBarChart data={series} valueKey="transactions" fill="#0A586B" height={195} />
      </section>
    </div>
  );
}
