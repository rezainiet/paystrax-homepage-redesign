"use client";

import React, { useState } from "react";
import { ShieldCheck } from "lucide-react";
import {
  PageHeader,
  Money,
  Button,
  StatusBadge,
  CopyButton,
} from "@/components/ui/Primitives";
import { CRYPTO_OPERATIONS, type CryptoOperation } from "@/data/mockData";
import { cn, formatCurrency } from "@/lib/format";
import { useWorkspace } from "@/components/layout/WorkspaceContext";

export default function CryptoWalletPage() {
  const { showToast } = useWorkspace();
  const [ops, setOps] = useState<CryptoOperation[]>(CRYPTO_OPERATIONS);
  const [usdtBalance, setUsdtBalance] = useState(6494.3);
  const [deskTab, setDeskTab] = useState<"withdraw" | "convert">("withdraw");

  const [destAddress, setDestAddress] = useState("TX8f9K2mPq4nV7wLr3cE6yB1zA91eB4m");
  const [withdrawUsdt, setWithdrawUsdt] = useState("500");
  const [convertUsdt, setConvertUsdt] = useState("1000");

  const eurValue = usdtBalance / 1.074;

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.min(usdtBalance, Math.max(10, parseFloat(withdrawUsdt) || 0));
    setUsdtBalance((b) => Math.max(0, b - amt));
    setOps((prev) => [
      {
        id: `cry_${Date.now()}`,
        operation: "TRC-20 Withdrawal",
        asset: "USDT",
        network: "Tron (TRC-20)",
        amountUsdt: amt,
        eurEquivalent: amt / 1.074,
        txHash: `0x${Math.random().toString(16).slice(2, 6)}...${Math.random().toString(16).slice(2, 6)}`,
        status: "Processing",
        date: "2026-12-03 Just now",
      },
      ...prev,
    ]);
    showToast(`Queued TRC-20 withdrawal of ${formatCurrency(amt, "USDT")} (demo)`, "success");
  };

  const handleConvert = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.min(usdtBalance, Math.max(10, parseFloat(convertUsdt) || 0));
    setUsdtBalance((b) => Math.max(0, b - amt));
    setOps((prev) => [
      {
        id: `cry_${Date.now()}`,
        operation: "EUR -> USDT Conversion",
        asset: "USDT",
        network: "Tron (TRC-20)",
        amountUsdt: amt,
        eurEquivalent: amt / 1.074,
        txHash: "Internal Ledger",
        status: "Confirmed",
        date: "2026-12-03 Just now",
      },
      ...prev,
    ]);
    showToast(`Converted ${formatCurrency(amt, "USDT")} to EUR balance (demo)`, "success");
  };

  return (
    <div className="space-y-7">
      <PageHeader
        title="Crypto treasury"
        description="Internal PayStrax stablecoin balances, auto-settlement rails, and Tron (TRC-20) withdrawals."
      />

      {/* Portfolio Verdict */}
      <section className="flex flex-col gap-3 border-b border-[#E6E8EC] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[12.5px] font-medium text-[#525B66]">Portfolio value (EUR equivalent)</p>
          <div className="mt-1">
            <Money amount={eurValue} size="hero" />
          </div>
          <p className="mt-1.5 font-mono text-[12.5px] text-[#7F8895] tabular-nums">
            {formatCurrency(usdtBalance, "USDT")} · Default settlement on Tron (TRC-20)
          </p>
        </div>
        <span className="text-[12px] text-[#7F8895]">
          1 EUR = 1.074 USDT indicative · 1.50 USDT network fee
        </span>
      </section>

      {/* Split 2-Column Stablecoin Desk */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-7">
          {/* Assets & Networks */}
          <section className="space-y-3">
            <h2 className="text-[14.5px] font-semibold text-[#0C1116]">Assets and networks</h2>
            <div className="divide-y divide-[#EFF1F4] border-y border-[#E6E8EC]">
              <div className="flex items-center justify-between gap-4 py-3.5">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#0E7A48] font-mono text-[13px] font-bold text-white">
                    ₮
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[13.5px] font-semibold text-[#0C1116]">USDT</span>
                      <StatusBadge label="Default rail" tone="success" />
                    </div>
                    <p className="text-[12px] text-[#7F8895]">Tron (TRC-20) · ~1 min finality</p>
                  </div>
                </div>
                <div className="text-right">
                  <Money amount={usdtBalance} currency="USDT" size="md" className="font-semibold" />
                  <p className="font-mono text-[11.5px] text-[#7F8895] tabular-nums">
                    {formatCurrency(eurValue)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 py-3.5 text-[#7F8895]">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E6E8EC] bg-[#F7F8F9] font-mono text-[12px] font-bold text-[#0A586B]">
                    $
                  </span>
                  <div>
                    <p className="text-[13.5px] font-medium text-[#0C1116]">USDC</p>
                    <p className="text-[12px] text-[#7F8895]">Polygon PoS · Available on request</p>
                  </div>
                </div>
                <div className="text-right font-mono text-[13px] tabular-nums">
                  <p>0.00 USDC</p>
                  <p className="text-[11.5px]">€0.00</p>
                </div>
              </div>
            </div>
          </section>

          {/* Operation History */}
          <section className="space-y-3">
            <h2 className="text-[14.5px] font-semibold text-[#0C1116]">
              Operation ledger ({ops.length})
            </h2>
            <div className="overflow-x-auto border-t border-[#E6E8EC]">
              <table className="w-full min-w-[540px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E6E8EC] text-[11.5px] font-medium text-[#7F8895]">
                    <th className="py-2.5 pr-3 font-medium">Operation</th>
                    <th className="py-2.5 px-3 font-medium">Tx Hash</th>
                    <th className="py-2.5 px-3 font-medium">Status</th>
                    <th className="py-2.5 pl-3 text-right font-medium">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF1F4] text-[13px]">
                  {ops.map((op) => (
                    <tr key={op.id} className="hover:bg-[#F7F8F9]">
                      <td className="py-3 pr-3">
                        <p className="font-medium text-[#0C1116]">{op.operation}</p>
                        <p className="text-[11.5px] text-[#7F8895]">{op.date}</p>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[12px] text-[#4E5764]">{op.txHash}</span>
                          {op.txHash.startsWith("0x") && (
                            <CopyButton value={op.txHash} label="Copy" variant="ghost" />
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <StatusBadge
                          label={op.status}
                          tone={op.status === "Confirmed" ? "success" : "warning"}
                        />
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <Money amount={op.amountUsdt} currency="USDT" size="sm" className="font-semibold" />
                        <p className="font-mono text-[11px] text-[#7F8895] tabular-nums">
                          {formatCurrency(op.eurEquivalent)}
                        </p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right Interactive Withdraw / Convert Desk (5 cols) */}
        <aside className="lg:col-span-5 lg:border-l lg:border-[#E6E8EC] lg:pl-8 space-y-5">
          <div className="inline-flex w-full rounded-md border border-[#E6E8EC] bg-[#F7F8F9] p-0.5">
            <button
              type="button"
              onClick={() => setDeskTab("withdraw")}
              className={cn(
                "flex-1 rounded py-1.5 text-[12.5px] font-medium cursor-pointer",
                deskTab === "withdraw"
                  ? "bg-white text-[#0C1116] font-semibold shadow-2xs"
                  : "text-[#525B66]"
              )}
            >
              Withdraw TRC-20
            </button>
            <button
              type="button"
              onClick={() => setDeskTab("convert")}
              className={cn(
                "flex-1 rounded py-1.5 text-[12.5px] font-medium cursor-pointer",
                deskTab === "convert"
                  ? "bg-white text-[#0C1116] font-semibold shadow-2xs"
                  : "text-[#525B66]"
              )}
            >
              Convert to EUR
            </button>
          </div>

          {deskTab === "withdraw" ? (
            <form onSubmit={handleWithdraw} className="space-y-4">
              <div>
                <h2 className="text-[14px] font-semibold text-[#0C1116]">External TRC-20 withdrawal</h2>
                <p className="mt-0.5 text-[12px] text-[#7F8895]">
                  Send USDT directly to a whitelisted Tron treasury wallet.
                </p>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#525B66]">
                  Destination Tron Address
                </label>
                <input
                  required
                  type="text"
                  value={destAddress}
                  onChange={(e) => setDestAddress(e.target.value)}
                  className="mt-1 h-9 w-full rounded-md border border-[#D5D9DF] px-3 font-mono text-[12px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#525B66]">Amount (USDT)</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  max={usdtBalance}
                  value={withdrawUsdt}
                  onChange={(e) => setWithdrawUsdt(e.target.value)}
                  className="mt-1 h-9 w-full rounded-md border border-[#D5D9DF] px-3 font-mono text-[13.5px]"
                />
              </div>
              <div className="flex items-center gap-2 rounded-md bg-[#F7F8F9] px-3 py-2 text-[12px] text-[#525B66]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#0A586B] shrink-0" />
                Network fee: 1.50 USDT · Finality under 2 minutes.
              </div>
              <Button type="submit" variant="primary" className="w-full" disabled={usdtBalance <= 0}>
                Confirm withdrawal (demo)
              </Button>
            </form>
          ) : (
            <form onSubmit={handleConvert} className="space-y-4">
              <div>
                <h2 className="text-[14px] font-semibold text-[#0C1116]">Convert USDT to EUR</h2>
                <p className="mt-0.5 text-[12px] text-[#7F8895]">
                  Credits your EUR SEPA operating account immediately.
                </p>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#525B66]">Amount (USDT)</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  max={usdtBalance}
                  value={convertUsdt}
                  onChange={(e) => setConvertUsdt(e.target.value)}
                  className="mt-1 h-9 w-full rounded-md border border-[#D5D9DF] px-3 font-mono text-[13.5px]"
                />
              </div>
              <dl className="divide-y divide-[#EFF1F4] border-y border-[#E6E8EC] text-[12.5px]">
                <div className="flex justify-between py-2">
                  <dt className="text-[#7F8895]">Estimated EUR credit</dt>
                  <dd className="font-mono font-semibold text-[#0A586B]">
                    {formatCurrency((parseFloat(convertUsdt) || 0) / 1.074)}
                  </dd>
                </div>
              </dl>
              <Button type="submit" variant="brand" className="w-full" disabled={usdtBalance <= 0}>
                Convert to EUR (demo)
              </Button>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
}
