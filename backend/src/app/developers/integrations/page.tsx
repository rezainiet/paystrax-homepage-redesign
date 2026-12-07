"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Download, LifeBuoy, ArrowUpRight, Plus } from "lucide-react";
import {
  PageHeader,
  Button,
  StatusBadge,
  CopyButton,
  Modal,
} from "@/components/ui/Primitives";
import { PartnerLogo } from "@/components/icons/BrandMarks";
import { useWorkspace } from "@/components/layout/WorkspaceContext";

const UPCOMING_CONNECTORS = [
  { id: "prestashop", name: "PrestaShop", category: "Open-source storefront", eta: "Q1 2027" },
  { id: "magento", name: "Magento / Adobe Commerce", category: "Enterprise commerce", eta: "Q1 2027" },
  { id: "wix", name: "Wix", category: "Hosted website builder", eta: "Q2 2027" },
  { id: "bigcommerce", name: "BigCommerce", category: "Headless ecommerce", eta: "Q2 2027" },
  { id: "squarespace", name: "Squarespace", category: "Creator commerce", eta: "Q2 2027" },
  { id: "zapier", name: "Zapier", category: "Workflow automation", eta: "Q2 2027" },
];

export default function IntegrationsPage() {
  const { showToast } = useWorkspace();
  const [requestOpen, setRequestOpen] = useState(false);
  const [connectorName, setConnectorName] = useState("");
  const [storeUrl, setStoreUrl] = useState("");

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!connectorName.trim()) return;
    setRequestOpen(false);
    showToast(`Connector request logged for ${connectorName.trim()}`, "success");
    setConnectorName("");
    setStoreUrl("");
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Integrations"
        description="Connect PayStrax to your ecommerce stack or build directly on the JSON REST API."
        actions={
          <Button variant="secondary" onClick={() => setRequestOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            Request connector
          </Button>
        }
      />

      {/* Active Storefront Connectors — Clean Horizontal Hairline Rows */}
      <section className="space-y-2">
        <h2 className="text-[13.5px] font-semibold text-[#0C1116]">Available connectors</h2>
        <div className="divide-y divide-[#E6E8EC] border-y border-[#E6E8EC]">
          <div className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3.5 max-w-xl">
              <PartnerLogo id="shopify" className="h-9 w-9 shrink-0" />
              <div>
                <div className="flex items-center gap-2.5">
                  <h3 className="text-[14.5px] font-semibold text-[#0C1116]">Shopify</h3>
                  <StatusBadge label="Managed onboarding" tone="brand" subtle={false} />
                </div>
                <p className="mt-1 text-[13px] leading-5 text-[#525B66]">
                  Collect Shopify orders directly in PayStrax. Private app provisioning and checkout verification are handled by our integration engineers.
                </p>
              </div>
            </div>
            <Link href="/support" className="shrink-0">
              <Button variant="primary" size="sm">
                <LifeBuoy className="h-3.5 w-3.5" />
                Contact onboarding
              </Button>
            </Link>
          </div>

          <div className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3.5 max-w-xl">
              <PartnerLogo id="woocommerce" className="h-9 w-9 shrink-0" />
              <div>
                <div className="flex items-center gap-2.5">
                  <h3 className="text-[14.5px] font-semibold text-[#0C1116]">WooCommerce</h3>
                  <StatusBadge label="Self-serve · v2.4.1" tone="success" />
                </div>
                <p className="mt-1 text-[13px] leading-5 text-[#525B66]">
                  Official HPOS-compatible payment gateway for WordPress 6+ and WooCommerce 6+. Install the archive and paste your API secret key.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Button
                variant="brand"
                size="sm"
                onClick={() => showToast("Download unavailable in this sandbox: paystrax-woocommerce-2.4.1.zip (demo)", "success")}
              >
                <Download className="h-3.5 w-3.5" />
                Download (.zip)
              </Button>
              <Link href="/developers/tools">
                <Button variant="secondary" size="sm">
                  WooCommerce Tools
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Direct API Endpoint Strip */}
      <section className="flex flex-col gap-3 rounded-lg border border-[#E6E8EC] bg-[#FAFBFB] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3 text-[13px]">
          <span className="font-medium text-[#525B66]">API Base URL</span>
          <code className="font-mono font-semibold text-[#0C1116]">https://payments.example/api</code>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/developers/api" className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#0A586B] hover:underline">
            API keys <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <Link href="/developers/docs" className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#0A586B] hover:underline">
            Documentation <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <CopyButton
            value="https://payments.example/api"
            label="Copy"
            onCopied={() => showToast("API base URL copied")}
          />
        </div>
      </section>

      {/* Upcoming Roadmap — Clean 2-Column Bordered Table */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[13.5px] font-semibold text-[#0C1116]">Connectors on the roadmap</h2>
          <span className="text-[12px] text-[#7F8895]">{UPCOMING_CONNECTORS.length} planned</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 border-t border-[#E6E8EC]">
          {UPCOMING_CONNECTORS.map((c, idx) => (
            <div
              key={c.id}
              className={
                idx % 2 === 1
                  ? "flex items-center justify-between gap-3 border-b border-[#EFF1F4] py-3.5 md:border-l md:border-[#E6E8EC] md:pl-6"
                  : "flex items-center justify-between gap-3 border-b border-[#EFF1F4] py-3.5 md:pr-6"
              }
            >
              <div className="flex items-center gap-3 min-w-0">
                <PartnerLogo id={c.id} className="h-8 w-8 shrink-0" />
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-medium text-[#0C1116]">{c.name}</p>
                  <p className="truncate text-[12px] text-[#7F8895]">{c.category}</p>
                </div>
              </div>
              <span className="font-mono text-[11.5px] text-[#7F8895] shrink-0">{c.eta}</span>
            </div>
          ))}
        </div>
      </section>

      <Modal
        open={requestOpen}
        onClose={() => setRequestOpen(false)}
        title="Request Store Connector"
        description="Submit your storefront or ERP stack to prioritize integration support."
      >
        <form onSubmit={handleRequestSubmit} className="space-y-4">
          <div>
            <label className="block text-[12.5px] font-medium text-[#525B66]">Platform Name *</label>
            <input
              required
              type="text"
              value={connectorName}
              onChange={(e) => setConnectorName(e.target.value)}
              placeholder="e.g. PrestaShop 8, Odoo, Zapier"
              className="mt-1 h-9 w-full rounded-md border border-[#D5D9DF] px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12.5px] font-medium text-[#525B66]">Storefront URL</label>
            <input
              type="url"
              value={storeUrl}
              onChange={(e) => setStoreUrl(e.target.value)}
              placeholder="https://store.example"
              className="mt-1 h-9 w-full rounded-md border border-[#D5D9DF] px-3 text-[13px]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setRequestOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="brand">
              Submit request
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
