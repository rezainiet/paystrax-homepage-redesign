"use client";

import React, { useState } from "react";
import Link from "next/link";
import { KeyRound, Copy, Check, FileCode2 } from "lucide-react";
import { PageHeader, Button, CodeBlock, CopyButton } from "@/components/ui/Primitives";
import { cn } from "@/lib/format";
import { useWorkspace } from "@/components/layout/WorkspaceContext";

const DOC_SECTIONS = [
  { id: "introduction", label: "Introduction" },
  { id: "authentication", label: "Authentication" },
  { id: "sandbox", label: "Test mode (sandbox)" },
  { id: "create-payment", label: "Create a payment" },
  { id: "payment-links", label: "Payment links" },
  { id: "transactions", label: "Transactions" },
  { id: "webhooks", label: "Webhooks" },
  { id: "billing", label: "Subscriptions & invoices" },
  { id: "payouts", label: "Payouts & statistics" },
  { id: "errors", label: "Error codes" },
  { id: "integrations", label: "Integrations" },
];

const CODE_SNIPPETS: Record<"curl" | "node" | "php" | "python", string> = {
  curl: `curl -X POST https://payments.example/api/checkout/create.php \\
  -H "Authorization: Bearer cp_live_9f2a88c4e1b0..." \\
  -H "Content-Type: application/json" \\
  -d '{
    "amount": 14900,
    "currency": "EUR",
    "productName": "Scandinavian Ceramic Lamp",
    "orderId": "ORD-2026-4819",
    "customerEmail": "client@atelier-nordique.example",
    "successUrl": "https://atelier-nordique.example/thank-you",
    "cancelUrl": "https://atelier-nordique.example/cart",
    "paymentMethods": ["card", "apple_pay", "sepa"]
  }'`,
  node: `const res = await fetch("https://payments.example/api/checkout/create.php", {
  method: "POST",
  headers: {
    "Authorization": \`Bearer \${process.env.CIRCUSPAY_SECRET_KEY}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    amount: 14900,
    currency: "EUR",
    productName: "Scandinavian Ceramic Lamp",
    orderId: "ORD-2026-4819",
    successUrl: "https://atelier-nordique.example/thank-you",
    cancelUrl: "https://atelier-nordique.example/cart",
  }),
});
const checkout = await res.json();`,
  php: `<?php
$ch = curl_init("https://payments.example/api/checkout/create.php");
curl_setopt_array($ch, [
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_POST => true,
  CURLOPT_HTTPHEADER => [
    "Authorization: Bearer " . getenv("CIRCUSPAY_SECRET_KEY"),
    "Content-Type: application/json"
  ],
  CURLOPT_POSTFIELDS => json_encode([
    "amount" => 14900,
    "currency" => "EUR",
    "orderId" => "ORD-2026-4819",
    "successUrl" => "https://atelier-nordique.example/thank-you"
  ])
]);
$response = json_decode(curl_exec($ch), true);`,
  python: `import os, requests

response = requests.post(
    "https://payments.example/api/checkout/create.php",
    headers={"Authorization": f"Bearer {os.environ['CIRCUSPAY_SECRET_KEY']}"},
    json={
        "amount": 14900,
        "currency": "EUR",
        "productName": "Scandinavian Ceramic Lamp",
        "orderId": "ORD-2026-4819",
        "successUrl": "https://atelier-nordique.example/thank-you",
    },
    timeout=15,
)
checkout = response.json()`,
};

const SAMPLE_RESPONSE = `{
  "success": true,
  "token": "cp_chk_3f9c1a7e0b2d4c68a1e5f7b9",
  "url": "https://checkout.example/session/cp_chk_3f9c1a",
  "orderId": "ORD-2026-4819",
  "amount": 14900,
  "currency": "EUR",
  "expiresAt": "2026-12-03T18:30:00Z"
}`;

export default function DocumentationPage() {
  const { showToast } = useWorkspace();
  const [activeSec, setActiveSec] = useState("introduction");
  const [lang, setLang] = useState<"curl" | "node" | "php" | "python">("curl");
  const [llmCopied, setLlmCopied] = useState(false);

  const handleCopyLlm = async () => {
    const bundle = `# PayStrax REST API Reference\nBase URL: https://payments.example/api\nAuth: Authorization: Bearer cp_live_... (or cp_test_...)\nCreate Checkout: POST /checkout/create.php (amounts in integer cents).\n`;
    try {
      await navigator.clipboard.writeText(bundle);
    } catch {
      // noop
    }
    setLlmCopied(true);
    showToast("Copied LLM-ready API specification", "success");
    setTimeout(() => setLlmCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Documentation"
        description="HTTPS JSON REST reference, webhook verification, and AI-ready plain-text specifications."
        actions={
          <>
            {["llms.txt", "llms-full.txt", "Claude Skill"].map((item) => (
              <Button
                key={item}
                variant="ghost"
                size="sm"
                onClick={() => showToast(`Opened ${item} plain-text reference (demo)`)}
              >
                <FileCode2 className="h-3.5 w-3.5" />
                {item}
              </Button>
            ))}
            <Button variant="secondary" size="sm" onClick={handleCopyLlm}>
              {llmCopied ? <Check className="h-3.5 w-3.5 text-[#0E7A48]" /> : <Copy className="h-3.5 w-3.5" />}
              {llmCopied ? "Copied" : "Copy for LLM"}
            </Button>
            <Link href="/developers/api">
              <Button variant="primary" size="sm">
                <KeyRound className="h-3.5 w-3.5" />
                API keys
              </Button>
            </Link>
          </>
        }
        bordered
      />

      {/* True Stripe 3-Column Editorial Docs Layout: Sticky Left TOC | Center Spec | Sticky Right Dark Code Rail */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Sticky Left Section Outline (2 cols) */}
        <aside className="lg:col-span-2 lg:sticky lg:top-16">
          <nav aria-label="API reference sections" className="flex flex-wrap gap-1 lg:flex-col">
            {DOC_SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                onClick={() => setActiveSec(s.id)}
                className={cn(
                  "rounded-md px-2.5 py-1.5 text-[12.5px] transition-colors",
                  activeSec === s.id
                    ? "bg-[#F4F5F7] font-semibold text-[#0C1116]"
                    : "text-[#525B66] hover:text-[#0C1116]"
                )}
              >
                {s.label}
              </a>
            ))}
          </nav>
        </aside>

        {/* Center Specification Prose (5 cols on xl, 10 on lg) */}
        <article className="lg:col-span-10 xl:col-span-5 space-y-8 text-[13.5px] leading-6 text-[#4E5764]">
          <section id="introduction" className="scroll-mt-16 space-y-3">
            <h2 className="text-[16.5px] font-semibold text-[#0C1116]">Introduction</h2>
            <p>
              The PayStrax API is a JSON REST interface (<code className="rounded bg-[#F4F5F7] px-1.5 py-0.5 font-mono text-[12px] text-[#0C1116]">Content-Type: application/json</code>). All endpoints return a boolean <code className="font-mono text-[#0C1116]">success</code> field alongside standard HTTP codes. Amounts are passed as integer minor units (<code className="font-mono text-[#0C1116]">14900</code> = €149.00).
            </p>
            <div className="flex items-center justify-between gap-2 rounded-md border border-[#E6E8EC] bg-[#F7F8F9] px-3.5 py-2">
              <code className="font-mono text-[12.5px] font-semibold text-[#0C1116]">
                https://payments.example/api
              </code>
              <CopyButton value="https://payments.example/api" label="Copy" variant="ghost" />
            </div>
          </section>

          <section id="authentication" className="scroll-mt-16 border-t border-[#E6E8EC] pt-6 space-y-2">
            <h2 className="text-[16px] font-semibold text-[#0C1116]">Authentication</h2>
            <p>
              Pass your secret key in the <code className="rounded bg-[#F4F5F7] px-1.5 py-0.5 font-mono text-[12px] text-[#0C1116]">Authorization: Bearer</code> header. Keys use <code className="font-mono text-[#0E7A48]">cp_live_...</code> for production and <code className="font-mono text-[#9A5504]">cp_test_...</code> for sandbox.
            </p>
          </section>

          <section id="sandbox" className="scroll-mt-16 border-t border-[#E6E8EC] pt-6 space-y-2">
            <h2 className="text-[16px] font-semibold text-[#0C1116]">Test mode (sandbox)</h2>
            <p>
              Authenticating with <code className="font-mono text-[#9A5504]">cp_test_</code> or passing <code className="font-mono text-[#0C1116]">testMode: true</code> runs the complete checkout and webhook cycle without settling live funds.
            </p>
          </section>

          <section id="create-payment" className="scroll-mt-16 border-t border-[#E6E8EC] pt-6 space-y-3">
            <div>
              <h2 className="text-[16px] font-semibold text-[#0C1116]">Create a payment</h2>
              <p className="font-mono text-[12px] text-[#0A586B]">POST /api/checkout/create.php</p>
            </div>
            <div className="divide-y divide-[#EFF1F4] border-y border-[#E6E8EC] text-[12.5px]">
              {[
                ["amount", "integer · required", "Order total in integer cents (e.g. 14900)."],
                ["currency", "string · required", "ISO-4217 currency code (EUR, USD, GBP)."],
                ["orderId", "string · required", "Unique merchant reconciliation ID."],
                ["theme_id", "string · optional", "Published Checkout Studio theme ID or slug."],
                ["testMode", "boolean · optional", "Forces sandbox checkout execution."],
              ].map(([field, type, desc]) => (
                <div key={field} className="py-2.5">
                  <div className="flex items-center gap-2">
                    <code className="font-mono font-semibold text-[#0C1116]">{field}</code>
                    <span className="font-mono text-[11px] text-[#0A586B]">{type}</span>
                  </div>
                  <p className="mt-0.5 text-[#525B66]">{desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section id="payment-links" className="scroll-mt-16 border-t border-[#E6E8EC] pt-6 space-y-2">
            <h2 className="text-[16px] font-semibold text-[#0C1116]">Payment links</h2>
            <p>
              Create reusable links via <code className="font-mono text-[12px] text-[#0C1116]">POST /api/payment-links.php</code> and attach any published <code className="font-mono text-[12px]">theme_id</code>.
            </p>
          </section>

          <section id="transactions" className="scroll-mt-16 border-t border-[#E6E8EC] pt-6 space-y-2">
            <h2 className="text-[16px] font-semibold text-[#0C1116]">Transactions</h2>
            <p>
              Query settlements via <code className="font-mono text-[12px] text-[#0C1116]">GET /api/transactions.php?status=settled&amp;limit=50</code> or inspect by <code className="font-mono text-[12px]">orderId</code>.
            </p>
          </section>

          <section id="webhooks" className="scroll-mt-16 border-t border-[#E6E8EC] pt-6 space-y-2">
            <h2 className="text-[16px] font-semibold text-[#0C1116]">Webhooks</h2>
            <p>
              Verify the <code className="font-mono text-[12px] text-[#0C1116]">X-CircusPay-Signature</code> HMAC-SHA256 digest before fulfillment. Events: <code className="font-mono text-[12px]">payment.settled</code>, <code className="font-mono text-[12px]">payment.failed</code>, <code className="font-mono text-[12px]">refund.completed</code>.
            </p>
          </section>

          <section id="billing" className="scroll-mt-16 border-t border-[#E6E8EC] pt-6 space-y-2">
            <h2 className="text-[16px] font-semibold text-[#0C1116]">Subscriptions & invoices</h2>
            <p>
              Automate recurring billing and hosted invoices via <code className="font-mono text-[12px] text-[#0C1116]">/api/subscriptions.php</code> and <code className="font-mono text-[12px] text-[#0C1116]">/api/invoices.php</code>.
            </p>
          </section>

          <section id="payouts" className="scroll-mt-16 border-t border-[#E6E8EC] pt-6 space-y-2">
            <h2 className="text-[16px] font-semibold text-[#0C1116]">Payouts & statistics</h2>
            <p>
              Inspect EUR SEPA payouts (<code className="font-mono text-[12px]">/api/payouts.php</code>), USDT TRC-20 balances (<code className="font-mono text-[12px]">/api/crypto-wallet.php</code>), and reports (<code className="font-mono text-[12px]">/api/reports.php</code>).
            </p>
          </section>

          <section id="errors" className="scroll-mt-16 border-t border-[#E6E8EC] pt-6 space-y-2.5">
            <h2 className="text-[16px] font-semibold text-[#0C1116]">Error codes</h2>
            <dl className="divide-y divide-[#EFF1F4] border-y border-[#E6E8EC] text-[12.5px]">
              {[
                ["400 Bad Request", "Invalid currency, amount <= 0, or missing required field."],
                ["401 Unauthorized", "Missing, revoked, or malformed Bearer secret key."],
                ["403 Forbidden", "Live endpoint called prior to KYB activation."],
                ["429 Too Many Requests", "Exceeded configured API rate limit."],
              ].map(([code, msg]) => (
                <div key={code} className="py-2">
                  <dt className="font-mono font-semibold text-[#B42318]">{code}</dt>
                  <dd className="text-[#525B66]">{msg}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section id="integrations" className="scroll-mt-16 border-t border-[#E6E8EC] pt-6 space-y-2">
            <h2 className="text-[16px] font-semibold text-[#0C1116]">Storefront integrations</h2>
            <p>
              Use <Link href="/developers/tools" className="font-medium text-[#0A586B] underline">PayStrax Payment</Link> for WooCommerce HPOS, <Link href="/developers/tools" className="font-medium text-[#0A586B] underline">PayStrax Loader</Link> for multi-PSP routing, or request managed <Link href="/developers/integrations" className="font-medium text-[#0A586B] underline">Shopify onboarding</Link>.
            </p>
          </section>
        </article>

        {/* Sticky Right Multi-Language Code Column (Stripe Docs Standard — 5 cols on xl) */}
        <aside className="lg:col-span-10 lg:col-start-3 xl:col-span-5 xl:col-start-auto xl:sticky xl:top-16 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-[#0C1116]">Interactive examples</span>
            <div className="inline-flex rounded-md border border-[#D5D9DF] bg-[#F7F8F9] p-0.5">
              {(
                [
                  ["curl", "cURL"],
                  ["node", "Node.js"],
                  ["php", "PHP"],
                  ["python", "Python"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setLang(id)}
                  className={cn(
                    "rounded px-2 py-1 text-[11.5px] font-medium cursor-pointer",
                    lang === id
                      ? "bg-white text-[#0C1116] font-semibold shadow-2xs"
                      : "text-[#525B66] hover:text-[#0C1116]"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <CodeBlock
            code={CODE_SNIPPETS[lang]}
            languageLabel={`Request · ${lang.toUpperCase()}`}
            onCopied={() => showToast("Request snippet copied")}
          />
          <CodeBlock
            code={SAMPLE_RESPONSE}
            languageLabel="Response · 200 OK JSON"
            onCopied={() => showToast("Response JSON copied")}
          />
        </aside>
      </div>
    </div>
  );
}
