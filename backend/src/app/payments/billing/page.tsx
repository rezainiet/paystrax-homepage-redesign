"use client";

import React, { useMemo, useState } from "react";
import { Download, Plus, Search, FileText } from "lucide-react";
import {
  PageHeader,
  KpiLedgerStrip,
  UnderlineTabs,
  Money,
  Button,
  StatusBadge,
  Modal,
  Drawer,
  EmptyState,
} from "@/components/ui/Primitives";
import { INITIAL_INVOICES, type Invoice } from "@/data/mockData";
import { downloadCsv, formatCurrency } from "@/lib/format";
import { useWorkspace } from "@/components/layout/WorkspaceContext";

export default function BillingPage() {
  const { showToast } = useWorkspace();
  const [invoices, setInvoices] = useState<Invoice[]>(INITIAL_INVOICES);
  const [query, setQuery] = useState("");
  const [statusTab, setStatusTab] = useState<"ALL" | Invoice["status"]>("ALL");
  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState<Invoice | null>(null);

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [amount, setAmount] = useState("1250.00");
  const [due, setDue] = useState("2026-12-20");
  const [description, setDescription] = useState("Consulting & Gateway Setup");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (statusTab !== "ALL" && inv.status !== statusTab) return false;
      if (!q) return true;
      return (
        inv.number.toLowerCase().includes(q) ||
        inv.customerName.toLowerCase().includes(q) ||
        inv.description.toLowerCase().includes(q)
      );
    });
  }, [invoices, query, statusTab]);

  const totals = useMemo(() => {
    const sumBy = (st: Invoice["status"]) =>
      invoices.filter((i) => i.status === st).reduce((s, i) => s + i.amount, 0);
    return {
      paid: sumBy("Paid"),
      pending: sumBy("Pending"),
      overdue: sumBy("Overdue"),
      draft: sumBy("Draft"),
    };
  }, [invoices]);

  const handleExport = () => {
    downloadCsv(
      "paystrax-invoices.csv",
      ["Number", "Customer", "Amount EUR", "Issued", "Due", "Status"],
      filtered.map((i) => [i.number, i.customerName, i.amount.toFixed(2), i.issued, i.due, i.status])
    );
    showToast(`Exported ${filtered.length} invoices to CSV`, "success");
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) return;
    const parsed = Math.max(1, parseFloat(amount) || 0);
    const nextNum = `INV-2026-0${145 + invoices.length}`;
    const created: Invoice = {
      id: `inv_${Date.now()}`,
      number: nextNum,
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim() || "billing@customer.example",
      amount: parsed,
      issued: "2026-12-03",
      due,
      status: "Pending",
      description: description.trim() || "Merchant invoice",
    };
    setInvoices((prev) => [created, ...prev]);
    setCreateOpen(false);
    setCustomerName("");
    setCustomerEmail("");
    showToast(`Issued invoice ${nextNum}`, "success");
  };

  const tone = (s: Invoice["status"]) =>
    s === "Paid" ? "success" : s === "Pending" ? "warning" : s === "Overdue" ? "danger" : "neutral";

  return (
    <div className="space-y-5">
      <PageHeader
        title="Billing"
        description="Issue hosted EUR invoices and reconcile incoming SEPA and card settlements."
        actions={
          <>
            <Button variant="secondary" onClick={handleExport}>
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
            <Button variant="primary" onClick={() => setCreateOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              New invoice
            </Button>
          </>
        }
      />

      <KpiLedgerStrip
        columns={4}
        items={[
          { label: "Paid", value: formatCurrency(totals.paid), subtext: `${invoices.filter((i) => i.status === "Paid").length} settled` },
          { label: "Pending", value: formatCurrency(totals.pending), subtext: `${invoices.filter((i) => i.status === "Pending").length} open` },
          { label: "Overdue", value: formatCurrency(totals.overdue), subtext: `${invoices.filter((i) => i.status === "Overdue").length} past due` },
          { label: "Drafts", value: formatCurrency(totals.draft), subtext: `${invoices.filter((i) => i.status === "Draft").length} unsent` },
        ]}
      />

      <div className="space-y-3">
        <UnderlineTabs
          value={statusTab}
          onChange={setStatusTab}
          tabs={[
            { id: "ALL", label: "All invoices", count: invoices.length },
            { id: "Paid", label: "Paid", count: invoices.filter((i) => i.status === "Paid").length },
            { id: "Pending", label: "Pending", count: invoices.filter((i) => i.status === "Pending").length },
            { id: "Overdue", label: "Overdue", count: invoices.filter((i) => i.status === "Overdue").length },
            { id: "Draft", label: "Draft", count: invoices.filter((i) => i.status === "Draft").length },
          ]}
        />

        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7F8895]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by invoice number, customer, or memo..."
            className="h-8.5 w-full rounded-md border border-[#D5D9DF] bg-white pl-8 pr-3 text-[13px] text-[#0C1116] placeholder:text-[#7F8895] focus:border-[#0A586B] focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="border-t border-[#E6E8EC]">
          <EmptyState
            icon={<FileText className="h-4.5 w-4.5" />}
            title="No invoices found"
            description="Adjust your status tab or create a new hosted invoice."
            action={
              <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
                New invoice
              </Button>
            }
          />
        </div>
      ) : (
        <>
          {/* Mobile Rows */}
          <div className="border-t border-[#E6E8EC] sm:hidden">
            {filtered.map((inv) => (
              <button
                key={inv.id}
                type="button"
                onClick={() => setSelected(inv)}
                className="flex w-full items-center justify-between gap-3 border-b border-[#EFF1F4] py-3.5 text-left cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-medium text-[#0C1116]">{inv.customerName}</p>
                  <p className="font-mono text-[11.5px] text-[#7F8895]">
                    {inv.number} · Due {inv.due}
                  </p>
                </div>
                <div className="text-right shrink-0 space-y-1">
                  <Money amount={inv.amount} size="md" className="font-semibold" />
                  <div className="flex justify-end">
                    <StatusBadge label={inv.status} tone={tone(inv.status)} />
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Desktop Edge-to-Edge Table */}
          <div className="hidden sm:block overflow-x-auto border-t border-[#E6E8EC]">
            <table className="w-full min-w-[660px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E6E8EC] text-[11.5px] font-medium text-[#7F8895]">
                  <th className="py-2.5 pr-4 font-medium">Amount</th>
                  <th className="py-2.5 px-3 font-medium">Status</th>
                  <th className="py-2.5 px-3 font-medium">Invoice #</th>
                  <th className="py-2.5 px-3 font-medium">Customer</th>
                  <th className="py-2.5 px-3 font-medium">Issued</th>
                  <th className="py-2.5 pl-3 text-right font-medium">Due</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF1F4] text-[13px]">
                {filtered.map((inv) => (
                  <tr
                    key={inv.id}
                    onClick={() => setSelected(inv)}
                    className="hover:bg-[#F7F8F9] cursor-pointer"
                  >
                    <td className="py-3 pr-4">
                      <Money amount={inv.amount} size="md" className="font-semibold" />
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge label={inv.status} tone={tone(inv.status)} />
                    </td>
                    <td className="py-3 px-3 font-mono text-[12px] text-[#4E5764]">{inv.number}</td>
                    <td className="py-3 px-3">
                      <p className="font-medium text-[#0C1116]">{inv.customerName}</p>
                      <p className="text-[11.5px] text-[#7F8895]">{inv.description}</p>
                    </td>
                    <td className="py-3 px-3 text-[12px] text-[#525B66] tabular-nums">{inv.issued}</td>
                    <td className="py-3 pl-3 text-right text-[12px] text-[#525B66] tabular-nums">
                      {inv.due}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New Invoice"
        description="Generate a hosted PayStrax invoice payable by card or SEPA."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-[12.5px] font-medium text-[#525B66]">Customer / Entity *</label>
            <input
              required
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Krono Nord AB"
              className="mt-1 h-9 w-full rounded-md border border-[#D5D9DF] px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12.5px] font-medium text-[#525B66]">Billing Email</label>
            <input
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="accounts@company.example"
              className="mt-1 h-9 w-full rounded-md border border-[#D5D9DF] px-3 text-[13px]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12.5px] font-medium text-[#525B66]">Amount (EUR) *</label>
              <input
                required
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="mt-1 h-9 w-full rounded-md border border-[#D5D9DF] px-3 font-mono text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-medium text-[#525B66]">Due Date</label>
              <input
                type="date"
                value={due}
                onChange={(e) => setDue(e.target.value)}
                className="mt-1 h-9 w-full rounded-md border border-[#D5D9DF] px-3 text-[13px]"
              />
            </div>
          </div>
          <div>
            <label className="block text-[12.5px] font-medium text-[#525B66]">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-[#D5D9DF] px-3 text-[13px]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Create & issue
            </Button>
          </div>
        </form>
      </Modal>

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.number ?? ""}
        subtitle={selected?.customerName}
      >
        {selected && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#E6E8EC] pb-4">
              <div>
                <p className="text-[11.5px] text-[#7F8895]">Invoice total</p>
                <div className="mt-1">
                  <Money amount={selected.amount} size="lg" />
                </div>
              </div>
              <StatusBadge label={selected.status} tone={tone(selected.status)} subtle={false} />
            </div>
            <dl className="divide-y divide-[#EFF1F4] text-[13px]">
              {[
                ["Customer", selected.customerName],
                ["Email", selected.customerEmail],
                ["Memo", selected.description],
                ["Issued", selected.issued],
                ["Due date", selected.due],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3 py-2.5">
                  <dt className="text-[#7F8895]">{k}</dt>
                  <dd className="text-right font-medium text-[#0C1116]">{v}</dd>
                </div>
              ))}
            </dl>
            {selected.status !== "Paid" && (
              <Button
                variant="brand"
                className="w-full"
                onClick={() => {
                  setInvoices((prev) =>
                    prev.map((i) => (i.id === selected.id ? { ...i, status: "Paid" } : i))
                  );
                  setSelected({ ...selected, status: "Paid" });
                  showToast(`Marked ${selected.number} as Paid`, "success");
                }}
              >
                Mark as Paid (demo)
              </Button>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
}
