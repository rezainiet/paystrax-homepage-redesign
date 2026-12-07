"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Circle,
  ArrowRight,
  Download,
  ExternalLink,
} from "lucide-react";
import {
  PageHeader,
  UnderlineTabs,
  Button,
  StatusBadge,
  CodeBlock,
  CopyButton,
} from "@/components/ui/Primitives";
import { useWorkspace } from "@/components/layout/WorkspaceContext";
import { cn } from "@/lib/format";

export default function IntegrationPage() {
  const { envMode, showToast } = useWorkspace();
  const [selectedPath, setSelectedPath] = useState<"api" | "woocommerce">("api");
  const [completedSteps, setCompletedSteps] = useState<string[]>(["keys", "webhook"]);
  const [testResult, setTestResult] = useState<"idle" | "verified">("idle");

  const toggleStep = (id: string) => {
    setCompletedSteps((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const steps =
    selectedPath === "api"
      ? [
          { id: "keys", title: "Generate sandbox secret key", desc: "Issue a cp_test_ key from Developers -> API." },
          { id: "webhook", title: "Register HTTPS webhook endpoint", desc: "Subscribe to payment.settled and payment.failed events." },
          { id: "checkout", title: "Create a sandbox checkout session", desc: "Send a POST request to /api/checkout/create.php." },
          { id: "live", title: "Complete final KYB review for Live mode", desc: "Unlocks live card acquiring and dedicated EUR IBAN." },
        ]
      : [
          { id: "keys", title: "Download PayStrax Payment plugin (.zip)", desc: "Verified for WordPress 6+ & WooCommerce HPOS." },
          { id: "webhook", title: "Enter sandbox API key in WooCommerce", desc: "WooCommerce -> Settings -> Payments -> PayStrax." },
          { id: "checkout", title: "Complete a €1.00 test cart checkout", desc: "Verify order transitions automatically to Processing." },
          { id: "live", title: "Switch plugin credentials to Live mode", desc: "Paste your cp_live_ secret key once KYB clears." },
        ];

  const sampleCurl = `curl --request POST "https://payments.example/api/checkout/create.php" \\
  -H "Authorization: Bearer cp_test_98a4f2c1e0b7d312" \\
  -H "Content-Type: application/json" \\
  -d '{
    "amount": 4900,
    "currency": "EUR",
    "orderId": "ORD-TEST-001",
    "productName": "Atelier Ceramic Lamp",
    "successUrl": "https://atelier-nordique.example/order/confirmed",
    "cancelUrl": "https://atelier-nordique.example/cart"
  }'`;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Go Live"
        description="Connect your storefront or backend application and verify checkout settlement before switching to live mode."
        badge={
          <StatusBadge
            label={envMode === "sandbox" ? "Sandbox" : "Live ready"}
            tone={envMode === "sandbox" ? "warning" : "success"}
            subtle={false}
          />
        }
        actions={
          <Link href="/developers/docs">
            <Button variant="secondary">
              API Reference
              <ExternalLink className="h-3.5 w-3.5" />
            </Button>
          </Link>
        }
      />

      <UnderlineTabs
        value={selectedPath}
        onChange={setSelectedPath}
        tabs={[
          { id: "api", label: "Direct REST API" },
          { id: "woocommerce", label: "WooCommerce Plugin" },
        ]}
      />

      {/* Clean Asymmetric 2-Column Onboarding Workbench (Zero Nested Cards) */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Checklist */}
        <section className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[14.5px] font-semibold text-[#0C1116]">Integration checklist</h2>
            <span className="font-mono text-[12px] text-[#7F8895] tabular-nums">
              {completedSteps.length} / {steps.length}
            </span>
          </div>

          <div className="divide-y divide-[#EFF1F4] border-y border-[#E6E8EC]">
            {steps.map((s) => {
              const done = completedSteps.includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => toggleStep(s.id)}
                  className="flex w-full items-start gap-3 py-3.5 text-left hover:bg-[#F7F8F9] cursor-pointer"
                >
                  {done ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0E7A48]" />
                  ) : (
                    <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#BFC5CE]" />
                  )}
                  <div>
                    <p
                      className={cn(
                        "text-[13.5px] font-medium",
                        done ? "text-[#7F8895] line-through" : "text-[#0C1116]"
                      )}
                    >
                      {s.title}
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#7F8895]">{s.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setTestResult("verified");
                showToast("Sample checkout response displayed", "success");
              }}
            >
              Run connection test
            </Button>
            <Link href="/developers/api">
              <Button variant="secondary" size="sm">
                Manage API keys
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          {testResult === "verified" && (
            <div className="rounded-md bg-[#EDF8F2] px-3.5 py-2.5 text-[12.5px] text-[#0E7A48]">
              Endpoint verified · Checkout session <code className="font-mono">cs_test_991a</code> created in 142ms.
            </div>
          )}
        </section>

        {/* Right Implementation Panel */}
        <section className="lg:col-span-7 lg:border-l lg:border-[#E6E8EC] lg:pl-8 space-y-5">
          {selectedPath === "api" ? (
            <>
              <div>
                <h2 className="text-[14.5px] font-semibold text-[#0C1116]">
                  Create a test checkout session
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#7F8895]">
                  Send this request from your server to receive a hosted PayStrax checkout URL.
                </p>
              </div>

              <CodeBlock
                code={sampleCurl}
                languageLabel="cURL · POST /api/checkout/create.php"
                onCopied={() => showToast("cURL command copied")}
              />

              <div className="border-t border-[#E6E8EC] pt-4 space-y-2.5">
                <p className="text-[12.5px] font-semibold text-[#0C1116]">Sandbox test cards</p>
                <div className="divide-y divide-[#EFF1F4] border-y border-[#E6E8EC]">
                  {[
                    ["4242 4242 4242 4242", "4242424242424242", "Instant approval · 3DS v2.2 pass", "text-[#0E7A48]"],
                    ["4000 0000 0000 0002", "4000000000000002", "Simulated issuer decline", "text-[#B42318]"],
                  ].map(([display, raw, note, tone]) => (
                    <div key={raw} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                      <div>
                        <p className="font-mono text-[13px] font-medium text-[#0C1116]">{display}</p>
                        <p className={cn("text-[11.5px]", tone)}>{note}</p>
                      </div>
                      <CopyButton value={raw} label="Copy" variant="ghost" />
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div>
                <h2 className="text-[14.5px] font-semibold text-[#0C1116]">
                  WooCommerce installation
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#7F8895]">
                  WordPress 6.0+ · WooCommerce 6.0+ · HPOS compatible
                </p>
              </div>
              <ol className="divide-y divide-[#EFF1F4] border-y border-[#E6E8EC] text-[13px] text-[#4E5764]">
                <li className="py-3">
                  <strong className="text-[#0C1116]">1. Download archive</strong> — Save <code className="font-mono text-[12px]">paystrax-woocommerce-2.4.1.zip</code> locally.
                </li>
                <li className="py-3">
                  <strong className="text-[#0C1116]">2. Upload in WordPress</strong> — Open <strong>Plugins → Add New → Upload Plugin</strong> and activate.
                </li>
                <li className="py-3">
                  <strong className="text-[#0C1116]">3. Connect API key</strong> — Paste your sandbox key under <strong>WooCommerce → Settings → Payments → PayStrax</strong>.
                </li>
              </ol>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="primary"
                  onClick={() => showToast("Download unavailable in this sandbox: paystrax-woocommerce-2.4.1.zip (demo)", "success")}
                >
                  <Download className="h-4 w-4" />
                  Download plugin (.zip)
                </Button>
                <Link href="/developers/tools">
                  <Button variant="secondary">Explore PayStrax Loader</Button>
                </Link>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
