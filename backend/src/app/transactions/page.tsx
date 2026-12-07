"use client";

import React, { useMemo, useState } from "react";
import { Download, Search, ArrowUpDown, RotateCcw, FileSearch } from "lucide-react";
import {
  PageHeader,
  KpiLedgerStrip,
  UnderlineTabs,
  Money,
  Button,
  StatusBadge,
  SelectField,
  Drawer,
  EmptyState,
  CopyButton,
} from "@/components/ui/Primitives";
import { TRANSACTIONS, type Transaction } from "@/data/mockData";
import { downloadCsv, formatCurrency, formatPercent } from "@/lib/format";
import { useWorkspace } from "@/components/layout/WorkspaceContext";

export default function TransactionsPage() {
  const { showToast } = useWorkspace();
  const [rows, setRows] = useState<Transaction[]>(TRANSACTIONS);
  const [query, setQuery] = useState("");
  const [statusTab, setStatusTab] = useState<"ALL" | Transaction["status"]>("ALL");
  const [methodFilter, setMethodFilter] = useState("ALL");
  const [sortDir, setSortDir] = useState<"desc" | "asc">("desc");
  const [page, setPage] = useState(1);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const pageSize = 8;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows
      .filter((t) => {
        if (statusTab !== "ALL" && t.status !== statusTab) return false;
        if (methodFilter !== "ALL" && t.method !== methodFilter) return false;
        if (!q) return true;
        return (
          t.id.toLowerCase().includes(q) ||
          t.orderRef.toLowerCase().includes(q) ||
          t.customerName.toLowerCase().includes(q) ||
          t.customerEmail.toLowerCase().includes(q) ||
          String(t.amount).includes(q)
        );
      })
      .sort((a, b) => (sortDir === "desc" ? b.amount - a.amount : a.amount - b.amount));
  }, [rows, query, statusTab, methodFilter, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const summary = useMemo(() => {
    const total = filtered.reduce((s, t) => s + t.amount, 0);
    const settled = filtered.filter((t) => t.status === "Settled").length;
    const approval = filtered.length ? (settled / filtered.length) * 100 : 0;
    const aov = filtered.length ? total / filtered.length : 0;
    return { total, count: filtered.length, approval, aov };
  }, [filtered]);

  const statusTone = (status: Transaction["status"]) => {
    if (status === "Settled") return "success";
    if (status === "Pending") return "warning";
    if (status === "Failed") return "danger";
    return "neutral";
  };

  const handleExport = () => {
    downloadCsv(
      "paystrax-transactions.csv",
      ["ID", "Order Ref", "Customer", "Country", "Method", "Status", "Gross EUR", "Net EUR", "Date"],
      filtered.map((t) => [
        t.id,
        t.orderRef,
        t.customerName,
        t.countryCode,
        t.method,
        t.status,
        t.amount.toFixed(2),
        t.net.toFixed(2),
        `${t.date} ${t.time}`,
      ])
    );
    showToast(`Exported ${filtered.length} transactions to CSV`, "success");
  };

  const handleSimulateRefund = (tx: Transaction) => {
    setRows((prev) =>
      prev.map((item) => (item.id === tx.id ? { ...item, status: "Refunded" } : item))
    );
    setSelectedTx({ ...tx, status: "Refunded" });
    showToast(`Simulated refund issued for ${tx.id}`, "warning");
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Transactions"
        description="Inspect sample payments by method, order reference, or settlement status."
        actions={
          <Button variant="secondary" onClick={handleExport}>
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
        }
      />

      {/* Borderless Hairline Metrics Bar */}
      <KpiLedgerStrip
        columns={4}
        items={[
          { label: "Total volume", value: formatCurrency(summary.total), subtext: "Filtered scope" },
          { label: "Payments", value: String(summary.count), subtext: "Matching records" },
          { label: "Settled share", value: formatPercent(summary.approval), subtext: "Settled ratio" },
          { label: "Average order", value: formatCurrency(summary.aov), subtext: "Gross EUR mean" },
        ]}
      />

      {/* Stripe-Style Underline Status Tabs + Compact Inline Filter Bar (Zero Extra Card Wrapper!) */}
      <div className="space-y-3">
        <UnderlineTabs
          value={statusTab}
          onChange={(v) => {
            setStatusTab(v);
            setPage(1);
          }}
          tabs={[
            { id: "ALL", label: "All", count: rows.length },
            { id: "Settled", label: "Settled", count: rows.filter((r) => r.status === "Settled").length },
            { id: "Pending", label: "Pending", count: rows.filter((r) => r.status === "Pending").length },
            { id: "Failed", label: "Failed", count: rows.filter((r) => r.status === "Failed").length },
            { id: "Refunded", label: "Refunded", count: rows.filter((r) => r.status === "Refunded").length },
          ]}
        />

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7F8895]" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              aria-label="Search sample transactions"
              placeholder="Filter by ID, order ref, customer, or amount..."
              className="h-8.5 w-full rounded-md border border-[#D5D9DF] bg-white pl-8 pr-3 text-[13px] text-[#0C1116] placeholder:text-[#7F8895] focus:border-[#0A586B] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <SelectField
              ariaLabel="Filter by payment method"
              value={methodFilter}
              onChange={(v) => {
                setMethodFilter(v);
                setPage(1);
              }}
              options={[
                { value: "ALL", label: "Method: All" },
                { value: "Card", label: "Card" },
                { value: "Apple Pay", label: "Apple Pay" },
                { value: "Google Pay", label: "Google Pay" },
                { value: "SEPA", label: "SEPA" },
                { value: "USDT (TRC-20)", label: "USDT (TRC-20)" },
              ]}
              className="w-36"
            />
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setSortDir((d) => (d === "desc" ? "asc" : "desc"))}
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
              {sortDir === "desc" ? "Amount ↓" : "Amount ↑"}
            </Button>
            {(query || statusTab !== "ALL" || methodFilter !== "ALL") && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setQuery("");
                  setStatusTab("ALL");
                  setMethodFilter("ALL");
                  setPage(1);
                }}
              >
                Reset
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Edge-to-Edge Desktop Table + Purpose-Built Mobile Financial Rows */}
      {paginated.length === 0 ? (
        <div className="border-t border-[#E6E8EC]">
          <EmptyState
            icon={<FileSearch className="h-4.5 w-4.5" />}
            title="No matching transactions"
            description="Adjust your search term, status tab, or payment method filter."
            action={
              <Button
                size="sm"
                onClick={() => {
                  setQuery("");
                  setStatusTab("ALL");
                  setMethodFilter("ALL");
                }}
              >
                Clear filters
              </Button>
            }
          />
        </div>
      ) : (
        <>
          {/* Mobile Native-Style Ledger Rows (< 640px) */}
          <div className="border-t border-[#E6E8EC] sm:hidden">
            {paginated.map((tx) => (
              <button
                key={tx.id}
                type="button"
                onClick={() => setSelectedTx(tx)}
                className="flex w-full items-center justify-between gap-3 border-b border-[#EFF1F4] py-3.5 text-left active:bg-[#F7F8F9] cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-medium text-[#0C1116]">
                    {tx.customerName}
                  </p>
                  <p className="mt-0.5 truncate text-[12px] text-[#7F8895]">
                    {tx.method} · {tx.date}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#7F8895]">{tx.id}</p>
                </div>
                <div className="text-right shrink-0 space-y-1">
                  <Money amount={tx.amount} size="md" className="font-semibold" />
                  <div className="flex justify-end">
                    <StatusBadge label={tx.status} tone={statusTone(tx.status)} />
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Desktop High-Density Reconciliation Table (>= 640px) */}
          <div className="hidden sm:block overflow-x-auto border-t border-[#E6E8EC]">
            <table className="w-full min-w-[700px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E6E8EC] text-[11.5px] font-medium text-[#7F8895]">
                  <th className="py-2.5 pr-4 font-medium">Amount</th>
                  <th className="py-2.5 px-3 font-medium">Status</th>
                  <th className="py-2.5 px-3 font-medium">Customer</th>
                  <th className="py-2.5 px-3 font-medium">Payment rail</th>
                  <th className="py-2.5 px-3 font-medium">Reference</th>
                  <th className="py-2.5 pl-3 text-right font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF1F4] text-[13px]">
                {paginated.map((tx) => (
                  <tr
                    key={tx.id}
                    onClick={() => setSelectedTx(tx)}
                    className="transition-colors hover:bg-[#F7F8F9] cursor-pointer"
                  >
                    <td className="py-3 pr-4">
                      <Money amount={tx.amount} size="md" className="font-semibold" />
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge label={tx.status} tone={statusTone(tx.status)} />
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-medium text-[#0C1116]">{tx.customerName}</p>
                      <p className="text-[11.5px] text-[#7F8895]">{tx.country}</p>
                    </td>
                    <td className="py-3 px-3">
                      <span className="text-[#0C1116]">{tx.method}</span>
                      <span className="ml-1.5 font-mono text-[11.5px] text-[#7F8895]">
                        {tx.methodDetail}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <button type="button" onClick={e => { e.stopPropagation(); setSelectedTx(tx); }} className="font-mono text-xs underline underline-offset-2" aria-label={`Inspect transaction ${tx.id}`}>{tx.id}</button>
                      <p className="text-[11px] text-[#7F8895]">{tx.channel}</p>
                    </td>
                    <td className="py-3 pl-3 text-right text-[12px] text-[#525B66] tabular-nums">
                      <div>{tx.date}</div>
                      <div className="text-[11px] text-[#7F8895]">{tx.time}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Clean Minimal Pagination Footer */}
      <div className="flex items-center justify-between border-t border-[#E6E8EC] pt-3 text-[12.5px] text-[#525B66]">
        <span className="tabular-nums">
          Showing <strong className="font-medium text-[#0C1116]">{paginated.length}</strong> of{" "}
          <strong className="font-medium text-[#0C1116]">{filtered.length}</strong> payments
        </span>
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </Button>
          <span className="px-2 font-mono text-[12px] text-[#0C1116] tabular-nums">
            {page} / {totalPages}
          </span>
          <Button
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </Button>
        </div>
      </div>

      {/* Receipt Slide-Over */}
      <Drawer
        open={Boolean(selectedTx)}
        onClose={() => setSelectedTx(null)}
        title={selectedTx ? formatCurrency(selectedTx.amount) : ""}
        subtitle={selectedTx?.id}
      >
        {selectedTx && (
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-[#E6E8EC] pb-4">
              <StatusBadge label={selectedTx.status} tone={statusTone(selectedTx.status)} subtle={false} />
              <CopyButton
                value={selectedTx.id}
                label="Copy ID"
                onCopied={() => showToast("Transaction ID copied")}
              />
            </div>

            <dl className="divide-y divide-[#EFF1F4] text-[13px]">
              {[
                ["Order Reference", selectedTx.orderRef],
                ["Customer", selectedTx.customerName],
                ["Email", selectedTx.customerEmail],
                ["Market", `${selectedTx.country} (${selectedTx.countryCode})`],
                ["Payment Rail", `${selectedTx.method} · ${selectedTx.methodDetail}`],
                ["3-D Secure", selectedTx.threeDs],
                ["Origin Channel", selectedTx.channel],
                ["Timestamp", `${selectedTx.date} ${selectedTx.time}`],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-[#7F8895]">{k}</dt>
                  <dd className="text-right font-medium text-[#0C1116]">{v}</dd>
                </div>
              ))}
            </dl>

            <div className="rounded-lg border border-[#E6E8EC] bg-[#F7F8F9] p-4 space-y-2 text-[13px]">
              <div className="flex justify-between">
                <span className="text-[#525B66]">Gross captured</span>
                <span className="font-mono font-medium tabular-nums">
                  {formatCurrency(selectedTx.amount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#525B66]">PayStrax fee</span>
                <span className="font-mono text-[#7F8895] tabular-nums">
                  −{formatCurrency(selectedTx.fee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#E6E8EC] pt-2 font-semibold text-[#0C1116]">
                <span>Net merchant settlement</span>
                <span className="font-mono tabular-nums">{formatCurrency(selectedTx.net)}</span>
              </div>
            </div>

            {selectedTx.status === "Settled" && (
              <Button
                variant="secondary"
                className="w-full"
                onClick={() => handleSimulateRefund(selectedTx)}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Issue simulated refund (demo)
              </Button>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
}
