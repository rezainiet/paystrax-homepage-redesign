"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy } from "lucide-react";
import { BrandRuleAccent } from "./BrandSignature";
import { cn } from "@/lib/format";

type CodeLang = "curl" | "node" | "php" | "python";

const SNIPPETS: Record<CodeLang, { label: string; code: string }> = {
  curl: {
    label: "cURL",
    code: `curl --request POST "https://api.provider.example/v1/checkout/sessions" \\
  -H "Authorization: Bearer $MERCHANT_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "amount": 10000,
    "currency": "EUR",
    "orderId": "ORDER-REF-001",
    "returnUrl": "https://merchant.example/return"
  }'`,
  },
  node: {
    label: "Node.js",
    code: `const res = await fetch("https://api.provider.example/v1/checkout/sessions", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${process.env.MERCHANT_API_KEY}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    amount: 10000,
    currency: "EUR",
    orderId: "ORDER-REF-001",
    returnUrl: "https://merchant.example/return",
  }),
});
const session = await res.json();`,
  },
  php: {
    label: "PHP",
    code: `$ch = curl_init("https://api.provider.example/v1/checkout/sessions");
curl_setopt_array($ch, [
  CURLOPT_POST => true,
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_HTTPHEADER => [
    "Authorization: Bearer " . getenv("MERCHANT_API_KEY"),
    "Content-Type: application/json",
  ],
  CURLOPT_POSTFIELDS => json_encode([
    "amount" => 10000,
    "currency" => "EUR",
    "orderId" => "ORDER-REF-001",
  ]),
]);
$session = json_decode(curl_exec($ch), true);`,
  },
  python: {
    label: "Python",
    code: `import os, requests

res = requests.post(
    "https://api.provider.example/v1/checkout/sessions",
    headers={"Authorization": f"Bearer {os.environ['MERCHANT_API_KEY']}"},
    json={"amount": 10000, "currency": "EUR", "orderId": "ORDER-REF-001"},
    timeout=10,
)
session = res.json()`,
  },
};

function highlightCode(source: string): React.ReactNode {
  const tokenRegex =
    /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|\b(?:const|await|fetch|import|true|false|POST|GET|json_encode|json_decode|curl_init|curl_setopt_array|curl_exec|getenv|curl)\b|\b\d+\b)/g;

  return source.split("\n").map((line, lineIdx) => {
    const parts = line.split(tokenRegex);
    return (
      <React.Fragment key={lineIdx}>
        {parts.map((part, idx) => {
          if (!part) return null;
          if (
            (part.startsWith('"') && part.endsWith('"')) ||
            (part.startsWith("'") && part.endsWith("'")) ||
            (part.startsWith("`") && part.endsWith("`"))
          ) {
            const isKey = line.includes(`${part}:`);
            return (
              <span key={idx} className={isKey ? "text-white font-medium" : "text-[#9CD4BA]"}>
                {part}
              </span>
            );
          }
          if (
            /^(const|await|fetch|import|true|false|POST|GET|json_encode|json_decode|curl_init|curl_setopt_array|curl_exec|getenv|curl)$/.test(
              part
            )
          ) {
            return (
              <span key={idx} className="text-[#E6A995]">
                {part}
              </span>
            );
          }
          if (/^\d+$/.test(part)) {
            return (
              <span key={idx} className="text-[#E8DCC5]">
                {part}
              </span>
            );
          }
          return <React.Fragment key={idx}>{part}</React.Fragment>;
        })}
        {"\n"}
      </React.Fragment>
    );
  });
}

export function DeveloperWorkbench({ title, description }: { title?: string; description?: string }) {
  const [lang, setLang] = useState<CodeLang>("curl");
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(SNIPPETS[lang].code).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="grid grid-cols-1 gap-9 lg:grid-cols-12 lg:items-start">
      <div className="space-y-5 lg:col-span-5">
        <div className="flex items-center gap-2.5">
          <BrandRuleAccent dark />
          <span className="text-[11.5px] font-semibold uppercase tracking-[0.09em] text-[#9E9B92]">
            For Engineering Teams
          </span>
        </div>

        <h2 className="hp-display text-[28px] font-bold leading-[1.1] tracking-[-0.03em] text-white sm:text-[34px]">
          {title}
        </h2>

        <p className="text-[14.5px] leading-relaxed text-[#B4B0A8]">{description}</p>

        <dl className="divide-y divide-white/10 border-y border-white/10 text-[13px]">
          {[
            { k: "Authenticated HTTPS JSON", v: "Credentials are issued only after underwriting and provider onboarding" },
            { k: "Signed webhook events", v: "Confirm event payload format and signature headers with your connected provider" },
            { k: "Storefront connectors", v: "Confirm supported plugins and checkout options during account review" },
          ].map((row) => (
            <div key={row.k} className="py-3">
              <dt className="font-semibold text-white">{row.k}</dt>
              <dd className="mt-0.5 text-[12.5px] text-[#9E9B92]">{row.v}</dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-wrap gap-2.5 pt-1">
          <Link
            href="/register"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#F5F3EE] px-4 text-[13px] font-semibold text-[#111110] transition hover:bg-white"
          >
            Sign up
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/merchant-review"
            className="inline-flex h-10 items-center rounded-lg border border-white/16 px-4 text-[13px] font-medium text-white transition hover:border-white/40 hover:bg-white/[0.04]"
          >
            Merchant review guide
          </Link>
        </div>
      </div>

      <div className="lg:col-span-7">
        <div className="overflow-hidden rounded-xl border border-white/12 bg-[#0B0B0A]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#151412] px-4 py-2.5">
            <div className="flex items-center gap-1">
              {(["curl", "node", "php", "python"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setLang(k)}
                  className={cn(
                    "rounded px-2.5 py-1 hp-mono text-[11px] transition cursor-pointer",
                    lang === k
                      ? "bg-[#F5F3EE] font-medium text-[#111110]"
                      : "text-[#9E9B92] hover:text-white"
                  )}
                >
                  {SNIPPETS[k].label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded border border-white/14 px-2.5 py-1 text-[11px] text-[#D8D5CD] hover:border-white/35 hover:text-white cursor-pointer"
            >
              {copied ? <Check className="h-3 w-3 text-[#6FE2B3]" /> : <Copy className="h-3 w-3" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>

          <div className="overflow-x-auto p-4 sm:p-5">
            <pre className="hp-mono text-[12px] leading-[1.65] text-[#CECBC3] whitespace-pre-wrap break-words">
              <code>{highlightCode(SNIPPETS[lang].code)}</code>
            </pre>
          </div>

          <div className="border-t border-white/10 bg-[#121110] px-4 py-3 text-[12px] text-[#9E9B92] sm:px-5">
            Conceptual integration format only. Live API endpoints, credentials, and payment
            processing remain disabled until underwriting approval and verified provider setup.
          </div>
        </div>
      </div>
    </div>
  );
}
