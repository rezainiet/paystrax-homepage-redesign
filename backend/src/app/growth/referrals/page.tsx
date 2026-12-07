"use client";

import React, { useState } from "react";
import { Wallet, CheckCircle2 } from "lucide-react";
import {
  PageHeader,
  Money,
  Button,
  StatusBadge,
  CopyButton,
  Modal,
} from "@/components/ui/Primitives";
import { DeterministicQrSvg } from "@/components/icons/BrandMarks";
import { INITIAL_REFERRALS } from "@/data/mockData";
import { cn, formatCurrency } from "@/lib/format";
import { useWorkspace } from "@/components/layout/WorkspaceContext";

const TIERS = [
  { name: "Bronze", rate: "0.25%", threshold: 0, thresholdLabel: "Starting tier" },
  { name: "Silver", rate: "0.50%", threshold: 50000, thresholdLabel: "€50k volume" },
  { name: "Gold", rate: "1.00%", threshold: 150000, thresholdLabel: "€150k volume" },
  { name: "Platinum", rate: "2.00%", threshold: 500000, thresholdLabel: "€500k volume" },
];

export default function ReferralsPage() {
  const { showToast } = useWorkspace();
  const [withdrawOpen, setWithdrawOpen] = useState(false);

  const referralCode = "AN-8492";
  const referralUrl = `https://payments.example/r/${referralCode}`;
  const totalVolume = INITIAL_REFERRALS.reduce((s, r) => s + r.volumeCollected, 0);
  const totalEarned = INITIAL_REFERRALS.reduce((s, r) => s + r.commission + r.bonus, 0);
  const nextThreshold = 50000;
  const progressPct = Math.min(100, (totalVolume / nextThreshold) * 100);

  return (
    <div className="space-y-7">
      <PageHeader
        title="Referrals"
        description="Earn €100.00 per approved merchant plus 0.25% to 2.00% lifetime commission on their settled volume."
        actions={
          <Button variant="primary" onClick={() => setWithdrawOpen(true)}>
            <Wallet className="h-3.5 w-3.5" />
            Withdraw earnings
          </Button>
        }
      />

      {/* Clean 2-Column Partner Console */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Main: Earnings Verdict, Tier Progression & Referrals Ledger (8 cols) */}
        <div className="lg:col-span-8 space-y-7">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6E8EC] pb-5">
            <div>
              <p className="text-[12.5px] font-medium text-[#525B66]">Lifetime referral earnings</p>
              <div className="mt-1">
                <Money amount={totalEarned} size="hero" />
              </div>
              <p className="mt-1.5 text-[12.5px] text-[#7F8895] tabular-nums">
                Pending payout: <span className="font-medium text-[#4E5764]">€110.63</span> · Active merchants: <span className="font-medium text-[#4E5764]">2</span> (1 onboarding)
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-[12px] text-[#7F8895]">Current rate</p>
              <p className="font-mono text-[20px] font-semibold text-[#0A586B] tabular-nums">
                0.25% <span className="font-sans text-[13px] font-medium text-[#525B66]">Bronze</span>
              </p>
            </div>
          </div>

          {/* 4-Tier Horizontal Commission Progression */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[14.5px] font-semibold text-[#0C1116]">Commission tiers</h2>
              <span className="font-mono text-[12px] text-[#525B66] tabular-nums">
                {formatCurrency(totalVolume)} / {formatCurrency(nextThreshold)} to Silver
              </span>
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFF1F4]">
              <div className="h-full rounded-full bg-[#0A586B]" style={{ width: `${progressPct}%` }} />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 border-y border-[#E6E8EC]">
              {TIERS.map((t, idx) => (
                <div
                  key={t.name}
                  className={cn(
                    "py-3 pr-3",
                    idx > 0 && "sm:border-l sm:border-[#E6E8EC] sm:pl-4",
                    idx >= 2 && "border-t border-[#E6E8EC] sm:border-t-0",
                    idx % 2 === 1 && "border-l border-[#E6E8EC] pl-3 sm:pl-4"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "text-[12.5px] font-semibold",
                        idx === 0 ? "text-[#0A586B]" : "text-[#4E5764]"
                      )}
                    >
                      {t.name}
                    </span>
                    {idx === 0 && <span className="h-1.5 w-1.5 rounded-full bg-[#0A586B]" />}
                  </div>
                  <p className="mt-1 font-mono text-[17px] font-semibold text-[#0C1116] tabular-nums">
                    {t.rate}
                  </p>
                  <p className="text-[11.5px] text-[#7F8895]">{t.thresholdLabel}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Referred Merchants Ledger */}
          <section className="space-y-3">
            <h2 className="text-[14.5px] font-semibold text-[#0C1116]">
              Referred merchants ({INITIAL_REFERRALS.length})
            </h2>
            <div className="overflow-x-auto border-t border-[#E6E8EC]">
              <table className="w-full min-w-[540px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E6E8EC] text-[11.5px] font-medium text-[#7F8895]">
                    <th className="py-2.5 pr-3 font-medium">Merchant</th>
                    <th className="py-2.5 px-3 font-medium">Status</th>
                    <th className="py-2.5 px-3 text-right font-medium">Volume</th>
                    <th className="py-2.5 px-3 text-right font-medium">Share</th>
                    <th className="py-2.5 pl-3 text-right font-medium">Bonus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF1F4] text-[13px]">
                  {INITIAL_REFERRALS.map((r) => (
                    <tr key={r.id} className="hover:bg-[#F7F8F9]">
                      <td className="py-3 pr-3">
                        <p className="font-medium text-[#0C1116]">{r.merchant}</p>
                        <p className="text-[11.5px] text-[#7F8895]">Joined {r.joined}</p>
                      </td>
                      <td className="py-3 px-3">
                        <StatusBadge
                          label={r.status}
                          tone={r.status === "Active" ? "success" : "warning"}
                        />
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-[#4E5764]">
                        {formatCurrency(r.volumeCollected)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-[#0C1116]">
                        {formatCurrency(r.commission)}
                      </td>
                      <td className="py-3 pl-3 text-right font-mono font-semibold text-[#0E7A48] tabular-nums">
                        {formatCurrency(r.bonus)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right Share & QR Rail (4 cols) */}
        <aside className="lg:col-span-4 lg:border-l lg:border-[#E6E8EC] lg:pl-7 space-y-6">
          <div className="space-y-3">
            <h2 className="text-[14px] font-semibold text-[#0C1116]">Partner invite link</h2>
            <div className="flex items-center justify-between gap-1.5 rounded-md border border-[#D5D9DF] bg-[#F7F8F9] pl-2.5 pr-1.5 py-1.5">
              <code className="truncate font-mono text-[11.5px] text-[#0A586B]">{referralUrl}</code>
              <CopyButton
                value={referralUrl}
                label="Copy"
                variant="ghost"
                onCopied={() => showToast("Referral link copied")}
              />
            </div>
            <div className="flex items-center justify-between border-b border-[#E6E8EC] pb-3 text-[12.5px]">
              <span className="text-[#7F8895]">Referral code</span>
              <span className="flex items-center gap-2 font-mono font-semibold text-[#0C1116]">
                {referralCode}
                <CopyButton
                  value={referralCode}
                  label="Copy"
                  variant="ghost"
                  onCopied={() => showToast("Code copied")}
                />
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center rounded-lg border border-[#E6E8EC] bg-[#FAFBFB] p-4">
            <DeterministicQrSvg code={referralCode} />
            <p className="mt-2 text-[11.5px] text-[#7F8895]">Scan to register with {referralCode}</p>
          </div>

          <div className="space-y-2.5 text-[12.5px]">
            <p className="font-semibold text-[#0C1116]">Program terms</p>
            <ol className="space-y-2 text-[#525B66]">
              <li>1. Share your link or QR code with a merchant.</li>
              <li>2. They complete onboarding and collect their first payments.</li>
              <li>3. Earn €100.00 bonus plus uncapped lifetime commission.</li>
            </ol>
            <p className="flex items-center gap-1.5 pt-1 font-medium text-[#0E7A48]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              No lifetime cap on partner payouts.
            </p>
          </div>
        </aside>
      </div>

      <Modal
        open={withdrawOpen}
        onClose={() => setWithdrawOpen(false)}
        title="Withdraw Referral Earnings"
        description="Credit your available commissions directly to your EUR treasury balance."
      >
        <div className="space-y-4">
          <div className="flex justify-between border-y border-[#E6E8EC] py-3 text-[13.5px]">
            <span className="text-[#525B66]">Available to transfer</span>
            <Money amount={totalEarned} size="md" className="font-semibold" />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setWithdrawOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="brand"
              onClick={() => {
                setWithdrawOpen(false);
                showToast(`Credited ${formatCurrency(totalEarned)} to EUR balance (demo)`, "success");
              }}
            >
              Transfer to EUR balance
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
