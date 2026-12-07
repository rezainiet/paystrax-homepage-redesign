"use client";

import React, { useState } from "react";
import { ArrowRightLeft, Landmark, AlertCircle, Send } from "lucide-react";
import {
  PageHeader,
  UnderlineTabs,
  Money,
  Button,
  StatusBadge,
  CopyButton,
} from "@/components/ui/Primitives";
import { SEPA_TRANSFERS, type SepaTransfer } from "@/data/mockData";
import { cn, formatCurrency } from "@/lib/format";
import { useWorkspace } from "@/components/layout/WorkspaceContext";

export default function BankTransferPage() {
  const { envMode, setEnvMode, showToast } = useWorkspace();
  const [ledgerTab, setLedgerTab] = useState<"receive" | "withdraw">("receive");
  const [deskTab, setDeskTab] = useState<"iban" | "payout" | "fx">("iban");
  const [transfers, setTransfers] = useState<SepaTransfer[]>(SEPA_TRANSFERS);

  const [beneficiary, setBeneficiary] = useState("Atelier Nordique Treasury · FR76 •••• 9104");
  const [withdrawAmount, setWithdrawAmount] = useState("1500.00");
  const [convertEur, setConvertEur] = useState("2500");

  const available = 28640.5;
  const pending = 2950.0;
  const inTransit = 4200.0;
  const eurRateToUsdt = 1.074;
  const parsedConvert = Math.max(0, parseFloat(convertEur) || 0);

  const visibleTransfers = transfers.filter((t) =>
    ledgerTab === "receive" ? t.direction === "Incoming" : t.direction === "Withdrawal"
  );

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.max(10, parseFloat(withdrawAmount) || 0);
    const created: SepaTransfer = {
      id: `sep_${Date.now()}`,
      reference: `CP-WD-${Date.now().toString().slice(-4)}`,
      counterparty: beneficiary.split(" ·")[0],
      ibanMasked: "FR76 •••• 9104",
      amount: amt,
      date: "2026-12-03",
      direction: "Withdrawal",
      status: "In transit",
    };
    setTransfers((prev) => [created, ...prev]);
    setLedgerTab("withdraw");
    showToast(`SEPA payout of ${formatCurrency(amt)} queued (demo)`, "success");
  };

  const handleConvert = (e: React.FormEvent) => {
    e.preventDefault();
    showToast(
      `Converted ${formatCurrency(parsedConvert)} -> ${formatCurrency(parsedConvert * eurRateToUsdt, "USDT")} (demo)`,
      "success"
    );
  };

  return (
    <div className="space-y-7">
      <PageHeader
        title="Bank transfers"
        description="EUR SEPA treasury, incoming wire reconciliation, outgoing payouts, and instant stablecoin FX."
      />

      {/* Mercury / Wise Editorial Balance Verdict */}
      <section className="flex flex-col gap-4 border-b border-[#E6E8EC] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[12.5px] font-medium text-[#525B66]">Available EUR balance</p>
          <div className="mt-1">
            <Money amount={available} size="hero" />
          </div>
          <p className="mt-1.5 text-[12.5px] text-[#7F8895] tabular-nums">
            Pending clearing: <span className="font-medium text-[#4E5764]">{formatCurrency(pending)}</span> · In transit: <span className="font-medium text-[#4E5764]">{formatCurrency(inTransit)}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={deskTab === "payout" ? "primary" : "secondary"}
            size="sm"
            onClick={() => setDeskTab("payout")}
          >
            <Send className="h-3.5 w-3.5" />
            Withdraw SEPA
          </Button>
          <Button
            variant={deskTab === "fx" ? "primary" : "secondary"}
            size="sm"
            onClick={() => setDeskTab("fx")}
          >
            <ArrowRightLeft className="h-3.5 w-3.5" />
            Convert to crypto
          </Button>
        </div>
      </section>

      {/* 2-Column Treasury Desk Split (Left: Ledger, Right: Live IBAN / Payout / FX Desk) */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Transfer Ledger (7 cols) */}
        <section className="lg:col-span-7 space-y-4">
          <UnderlineTabs
            value={ledgerTab}
            onChange={setLedgerTab}
            tabs={[
              {
                id: "receive",
                label: "Incoming SEPA",
                count: transfers.filter((t) => t.direction === "Incoming").length,
              },
              {
                id: "withdraw",
                label: "Withdrawals",
                count: transfers.filter((t) => t.direction === "Withdrawal").length,
              },
            ]}
          />

          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E6E8EC] text-[11.5px] font-medium text-[#7F8895]">
                  <th className="py-2.5 pr-3 font-medium">Reference</th>
                  <th className="py-2.5 px-3 font-medium">Counterparty</th>
                  <th className="py-2.5 px-3 font-medium">Status</th>
                  <th className="py-2.5 px-3 font-medium">Date</th>
                  <th className="py-2.5 pl-3 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF1F4] text-[13px]">
                {visibleTransfers.map((tr) => (
                  <tr key={tr.id} className="hover:bg-[#F7F8F9]">
                    <td className="py-3 pr-3 font-mono text-[12px] font-medium text-[#0C1116]">
                      {tr.reference}
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-medium text-[#0C1116]">{tr.counterparty}</p>
                      <p className="font-mono text-[11px] text-[#7F8895]">{tr.ibanMasked}</p>
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge
                        label={tr.status}
                        tone={
                          tr.status === "Completed"
                            ? "success"
                            : tr.status === "In transit"
                              ? "brand"
                              : "warning"
                        }
                      />
                    </td>
                    <td className="py-3 px-3 text-[12px] text-[#525B66] tabular-nums">{tr.date}</td>
                    <td className="py-3 pl-3 text-right">
                      <Money amount={tr.amount} size="md" className="font-semibold" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Right Interactive Treasury Action Desk (5 cols, vertical divider) */}
        <aside className="lg:col-span-5 lg:border-l lg:border-[#E6E8EC] lg:pl-8 space-y-5">
          <div className="inline-flex w-full rounded-md border border-[#E6E8EC] bg-[#F7F8F9] p-0.5">
            {(
              [
                ["iban", "SEPA IBAN"],
                ["payout", "Withdraw"],
                ["fx", "EUR → USDT"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setDeskTab(id)}
                className={cn(
                  "flex-1 rounded py-1.5 text-[12px] font-medium transition-colors cursor-pointer",
                  deskTab === id
                    ? "bg-white text-[#0C1116] font-semibold shadow-2xs"
                    : "text-[#525B66] hover:text-[#0C1116]"
                )}
              >
                {label}
              </button>
            ))}
          </div>

          {deskTab === "iban" && (
            envMode === "sandbox" ? (
              <div className="space-y-3 rounded-lg border border-[#F3D19C] bg-[#FEF6E7] p-4">
                <div className="flex items-start gap-2.5 text-[#9A5504]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    <p className="text-[13px] font-semibold">Live mode required for receiving IBAN</p>
                    <p className="mt-1 text-[12.5px] leading-5">
                      Incoming EUR SEPA accounts are provisioned once live payments are active on this merchant entity.
                    </p>
                  </div>
                </div>
                <Button variant="primary" size="sm" disabled>
                  Bank provisioning unavailable
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Landmark className="h-4 w-4 text-[#0A586B]" />
                    <h2 className="text-[14px] font-semibold text-[#0C1116]">
                      EUR Receiving Account
                    </h2>
                  </div>
                  <StatusBadge label="SEPA Instant" tone="success" />
                </div>

                <dl className="divide-y divide-[#EFF1F4] border-y border-[#E6E8EC] text-[13px]">
                  <div className="py-2.5">
                    <dt className="text-[11.5px] text-[#7F8895]">IBAN</dt>
                    <dd className="mt-0.5 flex items-center justify-between gap-2 font-mono font-medium text-[#0C1116]">
                      <span>FR76 1741 8000 0100 0942 1882 314</span>
                      <CopyButton
                        value="FR7617418000010009421882314"
                        label="Copy"
                        variant="ghost"
                        onCopied={() => showToast("SEPA IBAN copied")}
                      />
                    </dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-[#7F8895]">BIC / SWIFT</dt>
                    <dd className="font-mono font-medium text-[#0C1116]">CRPYFRPPXXX</dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-[#7F8895]">Beneficiary</dt>
                    <dd className="font-medium text-[#0C1116]">Atelier Nordique SAS</dd>
                  </div>
                </dl>

                <p className="text-[12px] leading-5 text-[#7F8895]">
                  Ask buyers to include their unique payment reference (e.g. <code className="font-mono text-[#0C1116]">CP-IN-2026-...</code>) for automatic ledger reconciliation.
                </p>
              </div>
            )
          )}

          {deskTab === "payout" && (
            <form onSubmit={handleWithdraw} className="space-y-4">
              <div>
                <h2 className="text-[14px] font-semibold text-[#0C1116]">Send SEPA withdrawal</h2>
                <p className="mt-0.5 text-[12px] text-[#7F8895]">
                  Same-day SEPA settlement to your verified corporate account.
                </p>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#525B66]">Beneficiary IBAN</label>
                <input
                  type="text"
                  value={beneficiary}
                  onChange={(e) => setBeneficiary(e.target.value)}
                  className="mt-1 h-9 w-full rounded-md border border-[#D5D9DF] bg-[#F7F8F9] px-3 text-[13px] text-[#0C1116]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#525B66]">Amount (EUR)</label>
                <input
                  type="number"
                  step="0.01"
                  max={available}
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  className="mt-1 h-9 w-full rounded-md border border-[#D5D9DF] bg-white px-3 font-mono text-[13.5px]"
                />
              </div>
              <Button type="submit" variant="primary" className="w-full">
                <Send className="h-3.5 w-3.5" />
                Queue SEPA payout (demo)
              </Button>
            </form>
          )}

          {deskTab === "fx" && (
            <form onSubmit={handleConvert} className="space-y-4">
              <div>
                <h2 className="text-[14px] font-semibold text-[#0C1116]">Convert EUR to USDT</h2>
                <p className="mt-0.5 text-[12px] text-[#7F8895]">
                  Instant internal treasury bridge to Tron (TRC-20) with zero gas fee.
                </p>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#525B66]">Amount (EUR)</label>
                <input
                  type="number"
                  value={convertEur}
                  onChange={(e) => setConvertEur(e.target.value)}
                  className="mt-1 h-9 w-full rounded-md border border-[#D5D9DF] px-3 font-mono text-[14px]"
                />
              </div>
              <dl className="divide-y divide-[#EFF1F4] border-y border-[#E6E8EC] text-[12.5px]">
                <div className="flex justify-between py-2">
                  <dt className="text-[#7F8895]">Indicative rate</dt>
                  <dd className="font-mono">1 EUR = {eurRateToUsdt} USDT</dd>
                </div>
                <div className="flex justify-between py-2.5 font-semibold text-[#0C1116]">
                  <dt>You receive (TRC-20)</dt>
                  <dd className="font-mono text-[#0A586B] tabular-nums">
                    {formatCurrency(parsedConvert * eurRateToUsdt, "USDT")}
                  </dd>
                </div>
              </dl>
              <Button type="submit" variant="brand" className="w-full">
                Confirm conversion (demo)
              </Button>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
}
