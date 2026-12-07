"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, BookOpen, KeyRound, Webhook, Trash2, Send } from "lucide-react";
import {
  PageHeader,
  KpiLedgerStrip,
  Button,
  StatusBadge,
  CodeBlock,
  Modal,
  EmptyState,
} from "@/components/ui/Primitives";
import { useWorkspace } from "@/components/layout/WorkspaceContext";
import { cn } from "@/lib/format";

interface ApiKeyItem {
  id: string;
  label: string;
  prefix: string;
  mode: "live" | "sandbox";
  created: string;
  lastUsed: string;
}

interface WebhookItem {
  id: string;
  url: string;
  events: string[];
  mode: "live" | "sandbox";
  status: "Active" | "Degraded";
}

const RECENT_API_LOGS = [
  { status: 200, method: "POST", path: "/api/checkout/create.php", ms: "118ms", time: "2m ago" },
  { status: 200, method: "GET", path: "/api/transactions.php?limit=25", ms: "64ms", time: "11m ago" },
  { status: 200, method: "POST", path: "/api/webhooks/dispatch", ms: "142ms", time: "18m ago" },
  { status: 400, method: "POST", path: "/api/checkout/create.php", ms: "41ms", time: "1h ago" },
];

export default function ApiKeysPage() {
  const { envMode, setEnvMode, showToast } = useWorkspace();
  const [keys, setKeys] = useState<ApiKeyItem[]>([
    {
      id: "key_1",
      label: "WooCommerce Storefront Primary",
      prefix: "cp_live_9f2a••••••••e41c",
      mode: "live",
      created: "2026-11-12",
      lastUsed: "4 mins ago",
    },
    {
      id: "key_2",
      label: "Local Staging CI",
      prefix: "cp_test_3c8d••••••••10b9",
      mode: "sandbox",
      created: "2026-11-28",
      lastUsed: "2 hours ago",
    },
  ]);

  const [webhooks, setWebhooks] = useState<WebhookItem[]>([
    {
      id: "wh_1",
      url: "https://api.atelier-nordique.example/webhooks/circuspay",
      events: ["payment.settled", "payment.failed", "refund.completed"],
      mode: "live",
      status: "Active",
    },
  ]);

  const [keyModal, setKeyModal] = useState(false);
  const [newKeyLabel, setNewKeyLabel] = useState("");
  const [whModal, setWhModal] = useState(false);
  const [newWhUrl, setNewWhUrl] = useState("https://api.atelier-nordique.example/webhooks/v2");

  const scopedKeys = keys.filter((k) => k.mode === envMode);
  const scopedWebhooks = webhooks.filter((w) => w.mode === envMode);

  const handleCreateKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyLabel.trim()) return;
    const rand = Math.random().toString(16).slice(2, 6);
    const tail = Math.random().toString(16).slice(2, 6);
    const created: ApiKeyItem = {
      id: `key_${Date.now()}`,
      label: newKeyLabel.trim(),
      prefix: `${envMode === "live" ? "cp_live_" : "cp_test_"}${rand}••••••••${tail}`,
      mode: envMode,
      created: "2026-12-03",
      lastUsed: "Never",
    };
    setKeys((prev) => [created, ...prev]);
    setNewKeyLabel("");
    setKeyModal(false);
    showToast(`Issued ${envMode} API key "${created.label}"`, "success");
  };

  const handleCreateWebhook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWhUrl.trim()) return;
    setWebhooks((prev) => [
      {
        id: `wh_${Date.now()}`,
        url: newWhUrl.trim(),
        events: ["payment.settled", "payment.failed"],
        mode: envMode,
        status: "Active",
      },
      ...prev,
    ]);
    setWhModal(false);
    showToast("Sample endpoint added to this view", "success");
  };

  const quickstartCode = `curl --request POST "https://payments.example/api/checkout/create.php" \\
  -H "Authorization: Bearer ${envMode === "live" ? "$CIRCUSPAY_LIVE_KEY" : "$CIRCUSPAY_TEST_KEY"}" \\
  -H "Content-Type: application/json" \\
  --data-raw '{
    "amount": 14900,
    "currency": "EUR",
    "productName": "Atelier Order #4819",
    "orderId": "ORD-2026-4819",
    "successUrl": "https://atelier-nordique.example/payment/return",
    "cancelUrl": "https://atelier-nordique.example/payment/cancel"
  }'`;

  return (
    <div className="space-y-7">
      <PageHeader
        title="API & Webhooks"
        description="Manage scoped secret keys, HMAC-signed webhook listeners, and live API diagnostics."
        actions={
          <>
            <div className="inline-flex items-center rounded-md border border-[#D5D9DF] bg-[#F7F8F9] p-0.5">
              <button
                type="button"
                onClick={() => setEnvMode("sandbox")}
                className={cn(
                  "rounded px-2.5 py-1 text-[12px] font-medium cursor-pointer",
                  envMode === "sandbox"
                    ? "bg-white text-[#9A5504] font-semibold shadow-2xs"
                    : "text-[#525B66]"
                )}
              >
                Sandbox
              </button>
              <button
                type="button"
                disabled title="No live provider configured"
                className={cn(
                  "rounded px-2.5 py-1 text-[12px] font-medium cursor-pointer",
                  envMode === "live"
                    ? "bg-white text-[#0E7A48] font-semibold shadow-2xs"
                    : "text-[#525B66]"
                )}
              >
                Live
              </button>
            </div>
            <Link href="/developers/docs">
              <Button variant="secondary" size="sm">
                <BookOpen className="h-3.5 w-3.5" />
                Docs
              </Button>
            </Link>
          </>
        }
      />

      <KpiLedgerStrip
        columns={3}
        items={[
          { label: envMode === "live" ? "Live secret keys" : "Test secret keys", value: String(scopedKeys.length), subtext: "Active Bearer credentials" },
          { label: "Webhook endpoints", value: String(scopedWebhooks.length), subtext: "HMAC-SHA256 signed" },
          { label: "Delivery success (24h)", value: scopedWebhooks.length ? "99.8%" : "—", subtext: "Avg latency 118ms" },
        ]}
      />

      {/* Flush Secret Keys Table */}
      <section className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[14.5px] font-semibold text-[#0C1116]">
              {envMode === "live" ? "Live secret keys" : "Sandbox test keys"}
            </h2>
            <p className="text-[12px] text-[#7F8895]">
              Authenticate server-side API calls via Authorization: Bearer.
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={() => setKeyModal(true)}>
            <Plus className="h-3.5 w-3.5" />
            Create {envMode === "live" ? "live" : "test"} key
          </Button>
        </div>

        {scopedKeys.length === 0 ? (
          <div className="border-t border-[#E6E8EC]">
            <EmptyState
              icon={<KeyRound className="h-4.5 w-4.5" />}
              title={`No ${envMode} keys issued`}
              description="Generate a secret key to integrate PayStrax checkout and payouts."
              action={
                <Button variant="primary" size="sm" onClick={() => setKeyModal(true)}>
                  Create key
                </Button>
              }
            />
          </div>
        ) : (
          <div className="divide-y divide-[#EFF1F4] border-y border-[#E6E8EC]">
            {scopedKeys.map((k) => (
              <div key={k.id} className="flex flex-wrap items-center justify-between gap-4 py-3.5">
                <div>
                  <p className="text-[13.5px] font-medium text-[#0C1116]">{k.label}</p>
                  <p className="mt-0.5 font-mono text-[12px] text-[#525B66]">{k.prefix}</p>
                </div>
                <div className="flex items-center gap-5 text-[12px] text-[#7F8895]">
                  <span>Created {k.created}</span>
                  <span>Last used {k.lastUsed}</span>
                  <button
                    type="button"
                    aria-label={`Revoke ${k.label}`}
                    onClick={() => {
                      setKeys((prev) => prev.filter((item) => item.id !== k.id));
                      showToast(`Revoked "${k.label}"`, "warning");
                    }}
                    className="rounded p-1 text-[#7F8895] hover:bg-[#FEF2F2] hover:text-[#B42318] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Flush Webhooks Section */}
      <section className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[14.5px] font-semibold text-[#0C1116]">Webhook endpoints</h2>
            <p className="text-[12px] text-[#7F8895]">
              Real-time HTTPS callbacks for settled payments, declines, and refunds.
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => setWhModal(true)}>
            <Plus className="h-3.5 w-3.5" />
            Add endpoint
          </Button>
        </div>

        {scopedWebhooks.length === 0 ? (
          <div className="border-t border-[#E6E8EC]">
            <EmptyState
              icon={<Webhook className="h-4.5 w-4.5" />}
              title="No webhooks configured"
              description="Register an HTTPS receiver to fulfill orders automatically."
              action={
                <Button variant="secondary" size="sm" onClick={() => setWhModal(true)}>
                  Add endpoint
                </Button>
              }
            />
          </div>
        ) : (
          <div className="divide-y divide-[#EFF1F4] border-y border-[#E6E8EC]">
            {scopedWebhooks.map((w) => (
              <div key={w.id} className="flex flex-wrap items-center justify-between gap-4 py-3.5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <code className="truncate font-mono text-[12.5px] font-medium text-[#0C1116]">
                      {w.url}
                    </code>
                    <StatusBadge label={w.status} tone="success" />
                  </div>
                  <p className="mt-1 font-mono text-[11.5px] text-[#7F8895]">
                    {w.events.join(" · ")}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => showToast("Sample webhook event previewed locally", "success")}
                >
                  <Send className="h-3.5 w-3.5" />
                  Send test
                </Button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Stripe Workbench Bottom Split: Quickstart + Recent Request Log */}
      <div className="grid grid-cols-1 gap-8 border-t border-[#E6E8EC] pt-6 xl:grid-cols-12">
        <section className="xl:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[14.5px] font-semibold text-[#0C1116]">Quickstart request</h2>
            <Link href="/developers/docs" className="text-[12.5px] font-medium text-[#0A586B] hover:underline">
              Full reference →
            </Link>
          </div>
          <CodeBlock
            code={quickstartCode}
            languageLabel="cURL"
            onCopied={() => showToast("Quickstart cURL copied")}
          />
        </section>

        <section className="xl:col-span-5 xl:border-l xl:border-[#E6E8EC] xl:pl-7 space-y-3">
          <h2 className="text-[14.5px] font-semibold text-[#0C1116]">Recent API logs</h2>
          <div className="divide-y divide-[#EFF1F4] border-y border-[#E6E8EC] font-mono text-[12px]">
            {RECENT_API_LOGS.map((l, idx) => (
              <div key={idx} className="flex items-center justify-between gap-2 py-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={cn(
                      "rounded px-1.5 py-0.5 text-[11px] font-semibold",
                      l.status === 200
                        ? "bg-[#EDF8F2] text-[#0E7A48]"
                        : "bg-[#FEF2F2] text-[#B42318]"
                    )}
                  >
                    {l.status}
                  </span>
                  <span className="text-[#7F8895]">{l.method}</span>
                  <span className="truncate text-[#0C1116]">{l.path}</span>
                </div>
                <span className="shrink-0 text-[11px] text-[#7F8895] tabular-nums">
                  {l.ms} · {l.time}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <Modal
        open={keyModal}
        onClose={() => setKeyModal(false)}
        title={`Create ${envMode === "live" ? "Live" : "Sandbox"} Secret Key`}
        description="Assign a clear label identifying the service or plugin using this key."
      >
        <form onSubmit={handleCreateKey} className="space-y-4">
          <div>
            <label className="block text-[12.5px] font-medium text-[#525B66]">Key label *</label>
            <input
              required
              type="text"
              value={newKeyLabel}
              onChange={(e) => setNewKeyLabel(e.target.value)}
              placeholder="e.g. Production Checkout Worker"
              className="mt-1 h-9 w-full rounded-md border border-[#D5D9DF] px-3 text-[13px]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setKeyModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Generate key
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={whModal}
        onClose={() => setWhModal(false)}
        title="Register Webhook Endpoint"
        description="Events are signed with HMAC-SHA256 in X-CircusPay-Signature."
      >
        <form onSubmit={handleCreateWebhook} className="space-y-4">
          <div>
            <label className="block text-[12.5px] font-medium text-[#525B66]">HTTPS Endpoint URL *</label>
            <input
              required
              type="url"
              value={newWhUrl}
              onChange={(e) => setNewWhUrl(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-[#D5D9DF] px-3 font-mono text-[12.5px]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setWhModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="brand">
              Save endpoint
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
