"use client";

import React, { useState } from "react";
import {
  Smartphone,
  Download,
  HelpCircle,
  Plus,
  Minus,
  RefreshCw,
  CheckCircle2,
  Coins,
} from "lucide-react";
import {
  PageHeader,
  KpiLedgerStrip,
  Button,
  StatusBadge,
  Modal,
  CopyButton,
} from "@/components/ui/Primitives";
import { formatCurrency } from "@/lib/format";
import { useWorkspace } from "@/components/layout/WorkspaceContext";

interface TerminalDevice {
  id: string;
  label: string;
  model: string;
  status: "Active" | "Pending payment";
  lastSeen: string;
}

export default function PosTerminalPage() {
  const { showToast } = useWorkspace();
  const [qty, setQty] = useState(1);
  const [pairingCode, setPairingCode] = useState("CP-482-917");
  const [installModal, setInstallModal] = useState(false);
  const [orderModal, setOrderModal] = useState(false);
  const [terminals, setTerminals] = useState<TerminalDevice[]>([
    {
      id: "pos_01",
      label: "Paris Showroom Desk 1",
      model: "Pixel 8 Pro · Android 15 NFC",
      status: "Active",
      lastSeen: "2 mins ago",
    },
  ]);

  const activationFee = 150;
  const monthlyPerTerminal = 50;
  const dueToday = activationFee;
  const recurringMonthly = qty * monthlyPerTerminal;

  const regenerateCode = () => {
    const a = Math.floor(100 + Math.random() * 900);
    const b = Math.floor(100 + Math.random() * 900);
    setPairingCode(`CP-${a}-${b}`);
    showToast("Generated fresh pairing code");
  };

  const confirmOrder = () => {
    const newItems: TerminalDevice[] = Array.from({ length: qty }, (_, i) => ({
      id: `pos_0${terminals.length + i + 1}`,
      label: `Tap-to-Pay Terminal #${terminals.length + i + 1}`,
      model: "Pending Android pairing",
      status: "Pending payment",
      lastSeen: "Awaiting USDT settlement",
    }));
    setTerminals((prev) => [...newItems, ...prev]);
    setOrderModal(false);
    showToast(`Previewed ${qty} terminal license(s) in the sandbox`, "success");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="POS Terminal"
        description="Accept contactless Tap-to-Pay Visa, Mastercard, Apple Pay, and Google Pay on Android handsets."
        badge={<StatusBadge label="Beta" tone="warning" dot={false} subtle={false} />}
        actions={
          <>
            <Button variant="secondary" onClick={() => setInstallModal(true)}>
              <HelpCircle className="h-3.5 w-3.5" />
              Install guide
            </Button>
            <Button
              variant="secondary"
              onClick={() => showToast("Downloading PayStrax-POS-v2.1.apk (demo)", "success")}
            >
              <Download className="h-3.5 w-3.5" />
              Download Android APK
            </Button>
          </>
        }
      />

      <KpiLedgerStrip
        columns={3}
        items={[
          {
            label: "Active terminals",
            value: String(terminals.filter((t) => t.status === "Active").length),
            subtext: `of ${terminals.length} registered`,
          },
          {
            label: "One-time access fee",
            value: formatCurrency(activationFee),
            subtext: "Per merchant account",
          },
          {
            label: "Terminal license",
            value: `${formatCurrency(monthlyPerTerminal)}/mo`,
            subtext: "Settled in USDT (TRC-20)",
          },
        ]}
      />

      {/* Split 2-Column Hardware Fleet & Order Desk */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Pairing Code Strip + Fleet Ledger */}
        <div className="lg:col-span-7 space-y-7">
          <section className="space-y-3">
            <h2 className="text-[14.5px] font-semibold text-[#0C1116]">Pair an Android handset</h2>
            <p className="text-[13px] text-[#525B66]">
              Open the <strong>PayStrax POS</strong> app on any NFC-enabled Android 11+ device and enter this code to bind it to your merchant account.
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E6E8EC] bg-[#F7F8F9] px-4 py-3">
              <div className="flex items-center gap-3">
                <Smartphone className="h-4.5 w-4.5 text-[#0A586B]" />
                <span className="font-mono text-[20px] font-semibold tracking-widest text-[#0C1116] tabular-nums">
                  {pairingCode}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <CopyButton
                  value={pairingCode}
                  label="Copy"
                  onCopied={() => showToast("Pairing code copied")}
                />
                <Button variant="ghost" size="sm" onClick={regenerateCode} aria-label="Refresh pairing code">
                  <RefreshCw className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-[14.5px] font-semibold text-[#0C1116]">
              Registered terminals ({terminals.length})
            </h2>
            <div className="divide-y divide-[#EFF1F4] border-y border-[#E6E8EC]">
              {terminals.map((t) => (
                <div key={t.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                  <div>
                    <p className="text-[13.5px] font-medium text-[#0C1116]">{t.label}</p>
                    <p className="text-[12px] text-[#7F8895]">
                      {t.model} · {t.lastSeen}
                    </p>
                  </div>
                  <StatusBadge
                    label={t.status}
                    tone={t.status === "Active" ? "success" : "warning"}
                  />
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right: Sticky Order & Crypto Settlement Desk */}
        <aside className="lg:col-span-5 lg:border-l lg:border-[#E6E8EC] lg:pl-8 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[14.5px] font-semibold text-[#0C1116]">Order terminal licenses</h2>
              <p className="text-[12px] text-[#7F8895]">Instant provisioning after confirmation</p>
            </div>
            <div className="inline-flex items-center rounded-md border border-[#D5D9DF] bg-white">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="inline-flex h-8 w-8 items-center justify-center border-r border-[#E6E8EC] hover:bg-[#F7F8F9] cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-10 text-center font-mono text-[13px] font-semibold tabular-nums">
                {qty}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => Math.min(25, q + 1))}
                className="inline-flex h-8 w-8 items-center justify-center border-l border-[#E6E8EC] hover:bg-[#F7F8F9] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <dl className="divide-y divide-[#EFF1F4] border-y border-[#E6E8EC] text-[13px]">
            <div className="flex justify-between py-2.5">
              <dt className="text-[#525B66]">Today · access fee (one-time)</dt>
              <dd className="font-mono font-medium tabular-nums">{formatCurrency(dueToday)}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-[#525B66]">
                Recurring · {qty} × {formatCurrency(monthlyPerTerminal)}
              </dt>
              <dd className="font-mono font-medium tabular-nums">
                {formatCurrency(recurringMonthly)}/mo
              </dd>
            </div>
            <div className="flex justify-between py-3 font-semibold text-[#0C1116]">
              <dt>Due today (USDT equiv.)</dt>
              <dd className="font-mono text-[#0A586B] tabular-nums">{formatCurrency(dueToday)}</dd>
            </div>
          </dl>

          <div className="flex items-start gap-2 rounded-md bg-[#FEF6E7] px-3 py-2.5 text-[12px] text-[#9A5504]">
            <Coins className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              Illustrative quote. This sandbox cannot accept payment or issue licenses.
            </span>
          </div>

          <Button variant="primary" className="w-full" onClick={() => setOrderModal(true)}>
            <Plus className="h-4 w-4" />
            Order {qty} {qty === 1 ? "terminal" : "terminals"}
          </Button>
        </aside>
      </div>

      <Modal
        open={installModal}
        onClose={() => setInstallModal(false)}
        title="Install PayStrax POS (Android)"
        description="Enable Tap-to-Pay on any NFC-capable Android handset."
      >
        <ol className="space-y-3 text-[13px] text-[#4E5764]">
          <li className="flex gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0A586B]" />
            <span>Download the signed PayStrax POS APK and allow installation in Android settings.</span>
          </li>
          <li className="flex gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0A586B]" />
            <span>Verify NFC is enabled under Connected Devices.</span>
          </li>
          <li className="flex gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0A586B]" />
            <span>Open PayStrax POS and enter pairing code <code className="font-mono">{pairingCode}</code>.</span>
          </li>
        </ol>
      </Modal>

      <Modal
        open={orderModal}
        onClose={() => setOrderModal(false)}
        title="Confirm Terminal Order"
        description="Simulates queueing a crypto-settled POS activation order."
      >
        <div className="space-y-4">
          <dl className="divide-y divide-[#EFF1F4] border-y border-[#E6E8EC] text-[13px]">
            <div className="flex justify-between py-2">
              <dt className="text-[#7F8895]">Quantity</dt>
              <dd className="font-mono font-semibold">{qty}</dd>
            </div>
            <div className="flex justify-between py-2">
              <dt className="text-[#7F8895]">Due today (TRC-20 USDT)</dt>
              <dd className="font-mono font-semibold">{formatCurrency(dueToday)}</dd>
            </div>
            <div className="flex justify-between py-2">
              <dt className="text-[#7F8895]">Monthly recurring</dt>
              <dd className="font-mono font-semibold">{formatCurrency(recurringMonthly)}/mo</dd>
            </div>
          </dl>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setOrderModal(false)}>
              Cancel
            </Button>
            <Button variant="brand" onClick={confirmOrder}>
              Confirm order
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
