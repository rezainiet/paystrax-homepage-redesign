"use client";

import React, { useMemo, useState } from "react";
import { Plus, Pause, Play, RefreshCw } from "lucide-react";
import {
  PageHeader,
  Money,
  Button,
  StatusBadge,
  Modal,
  EmptyState,
} from "@/components/ui/Primitives";
import { LedgerAreaChart } from "@/components/charts/FinancialCharts";
import { INITIAL_SUBSCRIPTIONS, MRR_HISTORY, type Subscription } from "@/data/mockData";
import { formatCurrency, formatPercent } from "@/lib/format";
import { useWorkspace } from "@/components/layout/WorkspaceContext";

export default function SubscriptionsPage() {
  const { showToast } = useWorkspace();
  const [subs, setSubs] = useState<Subscription[]>(INITIAL_SUBSCRIPTIONS);
  const [createOpen, setCreateOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [plan, setPlan] = useState("Growth Commerce");
  const [amount, setAmount] = useState("249.00");

  const metrics = useMemo(() => {
    const active = subs.filter((s) => s.status === "Active");
    const mrr = active.reduce((sum, s) => sum + s.amount, 0);
    const arpu = active.length ? mrr / active.length : 0;
    const churn = subs.length
      ? (subs.filter((s) => s.status === "Canceled").length / subs.length) * 100
      : 0;
    return { mrr, activeCount: active.length, churn, arpu };
  }, [subs]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) return;
    const parsed = Math.max(1, parseFloat(amount) || 0);
    const created: Subscription = {
      id: `sub_${Date.now()}`,
      customerName: customerName.trim(),
      customerEmail: "billing@subscriber.example",
      plan: plan.trim(),
      interval: "Monthly",
      amount: parsed,
      nextPayment: "2027-01-03",
      status: "Active",
      method: "Card",
    };
    setSubs((prev) => [created, ...prev]);
    setCreateOpen(false);
    setCustomerName("");
    showToast(`Started recurring plan for ${created.customerName}`, "success");
  };

  const togglePause = (id: string) => {
    setSubs((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, status: s.status === "Paused" ? "Active" : "Paused" } : s
      )
    );
    showToast("Updated subscription billing cycle");
  };

  return (
    <div className="space-y-7">
      <PageHeader
        title="Subscriptions"
        description="Contracted monthly recurring revenue, billing renewals, and automated retries."
        actions={
          <Button variant="primary" onClick={() => setCreateOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            Create subscription
          </Button>
        }
      />

      {/* Editorial MRR Verdict + Direct-on-Canvas Curve */}
      <section className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[12.5px] font-medium text-[#525B66]">Monthly recurring revenue</p>
            <div className="mt-1 flex flex-wrap items-baseline gap-3">
              <Money amount={metrics.mrr} size="hero" />
              <span className="text-[13px] font-medium text-[#0E7A48]">+5.6% vs prior month</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 border-t sm:border-t-0 pt-3 sm:pt-0 border-[#E6E8EC] text-[12.5px]">
            <div>
              <p className="text-[#7F8895]">Active plans</p>
              <p className="mt-0.5 font-mono text-[15px] font-semibold text-[#0C1116] tabular-nums">
                {metrics.activeCount} <span className="font-normal text-[#7F8895]">/ {subs.length}</span>
              </p>
            </div>
            <div>
              <p className="text-[#7F8895]">Monthly churn</p>
              <p className="mt-0.5 font-mono text-[15px] font-semibold text-[#0C1116] tabular-nums">
                {formatPercent(metrics.churn)}
              </p>
            </div>
            <div>
              <p className="text-[#7F8895]">ARPU</p>
              <p className="mt-0.5 font-mono text-[15px] font-semibold text-[#0C1116] tabular-nums">
                {formatCurrency(metrics.arpu)}
              </p>
            </div>
          </div>
        </div>

        <LedgerAreaChart
          data={MRR_HISTORY}
          valueKey="mrr"
          stroke="#0E7A48"
          height={205}
          showPriorComparison={false}
          formatY={(v) => `€${Math.round(v)}`}
          formatTooltip={(v) => `${formatCurrency(v)} / mo`}
        />
      </section>

      {/* Flush Subscriptions Ledger */}
      <section className="space-y-3">
        <h2 className="text-[14.5px] font-semibold text-[#0C1116]">
          Active subscriptions ({subs.length})
        </h2>

        {subs.length === 0 ? (
          <div className="border-t border-[#E6E8EC]">
            <EmptyState
              icon={<RefreshCw className="h-4.5 w-4.5" />}
              title="No subscriptions yet"
              description="Create a recurring plan to automate billing."
              action={
                <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
                  Create subscription
                </Button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto border-t border-[#E6E8EC]">
            <table className="w-full min-w-[660px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E6E8EC] text-[11.5px] font-medium text-[#7F8895]">
                  <th className="py-2.5 pr-4 font-medium">Customer</th>
                  <th className="py-2.5 px-3 font-medium">Plan</th>
                  <th className="py-2.5 px-3 font-medium">Status</th>
                  <th className="py-2.5 px-3 font-medium">Next billing</th>
                  <th className="py-2.5 px-3 text-right font-medium">Amount</th>
                  <th className="py-2.5 pl-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF1F4] text-[13px]">
                {subs.map((s) => (
                  <tr key={s.id} className="hover:bg-[#F7F8F9]">
                    <td className="py-3 pr-4">
                      <p className="font-medium text-[#0C1116]">{s.customerName}</p>
                      <p className="text-[11.5px] text-[#7F8895]">{s.method}</p>
                    </td>
                    <td className="py-3 px-3 text-[#4E5764]">
                      {s.plan} <span className="text-[#7F8895]">· {s.interval}</span>
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge
                        label={s.status}
                        tone={
                          s.status === "Active"
                            ? "success"
                            : s.status === "Past due"
                              ? "danger"
                              : "warning"
                        }
                      />
                    </td>
                    <td className="py-3 px-3 text-[12px] text-[#525B66] tabular-nums">
                      {s.nextPayment}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <Money amount={s.amount} size="md" className="font-semibold" />
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <Button variant="ghost" size="sm" onClick={() => togglePause(s.id)}>
                        {s.status === "Paused" ? (
                          <>
                            <Play className="h-3.5 w-3.5" />
                            Resume
                          </>
                        ) : (
                          <>
                            <Pause className="h-3.5 w-3.5" />
                            Pause
                          </>
                        )}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Subscription"
        description="Assign an automated recurring cycle to a merchant customer."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-[12.5px] font-medium text-[#525B66]">Customer Name *</label>
            <input
              required
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Atelier Brera Srl"
              className="mt-1 h-9 w-full rounded-md border border-[#D5D9DF] px-3 text-[13px]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12.5px] font-medium text-[#525B66]">Plan</label>
              <input
                type="text"
                value={plan}
                onChange={(e) => setPlan(e.target.value)}
                className="mt-1 h-9 w-full rounded-md border border-[#D5D9DF] px-3 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-medium text-[#525B66]">Monthly EUR</label>
              <input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="mt-1 h-9 w-full rounded-md border border-[#D5D9DF] px-3 font-mono text-[13px]"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Start subscription
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
