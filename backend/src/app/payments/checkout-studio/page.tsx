"use client";

import React, { useState } from "react";
import {
  Undo2,
  Redo2,
  Save,
  UploadCloud,
  Monitor,
  Smartphone,
  Code2,
  Eye,
  Lock,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import {
  Button,
  SelectField,
  Modal,
  CopyButton,
  CodeBlock,
} from "@/components/ui/Primitives";
import { cn } from "@/lib/format";
import { useWorkspace } from "@/components/layout/WorkspaceContext";

interface ThemeState {
  templateName: string;
  slug: string;
  preset: "Split" | "Solo" | "Editorial" | "Compact";
  accent: string;
  surface: "white" | "mist" | "obsidian";
  blocks: {
    logo: boolean;
    merchantName: boolean;
    merchantDescription: boolean;
    productImage: boolean;
    orderBreakdown: boolean;
    trustBadge: boolean;
  };
}

const TEMPLATES: Record<string, ThemeState> = {
  "atelier-minimal": {
    templateName: "Minimal",
    slug: "atelier-minimal",
    preset: "Split",
    accent: "#0A586B",
    surface: "white",
    blocks: {
      logo: true,
      merchantName: true,
      merchantDescription: true,
      productImage: true,
      orderBreakdown: true,
      trustBadge: true,
    },
  },
  boutique: {
    templateName: "Boutique",
    slug: "editorial-boutique",
    preset: "Editorial",
    accent: "#0C1116",
    surface: "mist",
    blocks: {
      logo: true,
      merchantName: true,
      merchantDescription: true,
      productImage: true,
      orderBreakdown: false,
      trustBadge: true,
    },
  },
  obsidian: {
    templateName: "Obsidian",
    slug: "obsidian-pro",
    preset: "Solo",
    accent: "#0E7A48",
    surface: "obsidian",
    blocks: {
      logo: true,
      merchantName: true,
      merchantDescription: false,
      productImage: false,
      orderBreakdown: true,
      trustBadge: true,
    },
  },
};

const ACCENT_SWATCHES = ["#0A586B", "#0C1116", "#0E7A48", "#1D4ED8", "#9A3412", "#4C1D95"];

export default function CheckoutStudioPage() {
  const { showToast } = useWorkspace();
  const [history, setHistory] = useState<ThemeState[]>([TEMPLATES["atelier-minimal"]]);
  const [cursor, setCursor] = useState(0);
  const [inspectorTab, setInspectorTab] = useState<"style" | "blocks">("style");
  const [viewMode, setViewMode] = useState<"preview" | "html">("preview");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [previewMethod, setPreviewMethod] = useState<"card" | "sepa" | "crypto">("card");
  const [journeyState, setJourneyState] = useState<"form" | "success">("form");
  const [publishOpen, setPublishOpen] = useState(false);
  const [publishedId, setPublishedId] = useState<string>("thm_cp_8491");

  const theme = history[cursor];

  const updateTheme = (updater: (prev: ThemeState) => ThemeState) => {
    const next = updater(theme);
    const sliced = history.slice(0, cursor + 1);
    setHistory([...sliced, next]);
    setCursor(sliced.length);
  };

  const handleSaveDraft = () => {
    try {
      localStorage.setItem("circuspay_checkout_draft", JSON.stringify(theme));
    } catch {
      // ignore
    }
    showToast(`Saved draft "${theme.templateName}" locally`, "success");
  };

  const handlePublish = () => {
    const id = `thm_cp_${Math.floor(1000 + Math.random() * 9000)}`;
    setPublishedId(id);
    setPublishOpen(false);
    showToast(`Published theme ${id}`, "success");
  };

  const generatedHtml = `<!-- PayStrax Checkout Studio: ${theme.templateName} -->
<script src="https://checkout.example/v2/embed.js"></script>
<script>
  PayStrax.mount("#checkout-root", {
    theme_id: "${publishedId}",
    template: "${theme.slug}",
    layout: "${theme.preset.toLowerCase()}",
    accent: "${theme.accent}",
    surface: "${theme.surface}",
    paymentMethods: ["card", "apple_pay", "sepa", "usdt_trc20"]
  });
</script>`;

  const isDarkPreview = theme.surface === "obsidian";

  return (
    <div className="flex min-h-[calc(100vh-48px)] flex-col bg-white">
      {/* Full-Bleed Edge-to-Edge Studio Action Bar — stays single-row cleanly at 1280px+ */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E8EC] bg-white px-4 py-2 sm:px-5">
        <div className="flex items-center gap-2 shrink-0">
          <h1 className="text-[14.5px] font-semibold tracking-[-0.015em] text-[#0C1116]">
            Checkout Studio
          </h1>
          <span className="hidden 2xl:inline font-mono text-[11px] text-[#7F8895]">
            {theme.slug} · Rev {cursor + 1}
          </span>
        </div>

        {/* Center Viewport & Preview Mode Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex rounded-md border border-[#D5D9DF] bg-[#F7F8F9] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("preview")}
              className={cn(
                "inline-flex items-center gap-1 rounded px-2 py-1 text-[12px] font-medium cursor-pointer",
                viewMode === "preview" ? "bg-white text-[#0C1116] shadow-2xs" : "text-[#525B66]"
              )}
            >
              <Eye className="h-3.5 w-3.5" />
              Preview
            </button>
            <button
              type="button"
              onClick={() => setViewMode("html")}
              className={cn(
                "inline-flex items-center gap-1 rounded px-2 py-1 text-[12px] font-medium cursor-pointer",
                viewMode === "html" ? "bg-white text-[#0C1116] shadow-2xs" : "text-[#525B66]"
              )}
            >
              <Code2 className="h-3.5 w-3.5" />
              HTML
            </button>
          </div>

          {viewMode === "preview" && (
            <div className="inline-flex rounded-md border border-[#D5D9DF] bg-[#F7F8F9] p-0.5">
              <button
                type="button"
                onClick={() => setDevice("desktop")}
                aria-label="Desktop preview"
                className={cn(
                  "rounded p-1.5 cursor-pointer",
                  device === "desktop" ? "bg-white text-[#0C1116] shadow-2xs" : "text-[#7F8895]"
                )}
              >
                <Monitor className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDevice("mobile")}
                aria-label="Mobile preview"
                className={cn(
                  "rounded p-1.5 cursor-pointer",
                  device === "mobile" ? "bg-white text-[#0C1116] shadow-2xs" : "text-[#7F8895]"
                )}
              >
                <Smartphone className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <SelectField
            ariaLabel="Preview payment method"
            value={previewMethod}
            onChange={(v) => setPreviewMethod(v as "card" | "sepa" | "crypto")}
            options={[
              { value: "card", label: "Card / Apple Pay" },
              { value: "sepa", label: "SEPA Transfer" },
              { value: "crypto", label: "USDT (TRC-20)" },
            ]}
            className="w-[164px]"
          />

          <SelectField
            ariaLabel="Journey state"
            value={journeyState}
            onChange={(v) => setJourneyState(v as "form" | "success")}
            options={[
              { value: "form", label: "State: Form" },
              { value: "success", label: "State: Paid" },
            ]}
            className="w-[124px]"
          />
        </div>

        {/* Right Publish / History Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="inline-flex items-center rounded-md border border-[#D5D9DF] bg-white">
            <button
              type="button"
              disabled={cursor <= 0}
              onClick={() => setCursor((c) => Math.max(0, c - 1))}
              aria-label="Undo"
              className="inline-flex h-8 w-8 items-center justify-center border-r border-[#E6E8EC] text-[#525B66] hover:bg-[#F7F8F9] disabled:opacity-35 cursor-pointer"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={cursor >= history.length - 1}
              onClick={() => setCursor((c) => Math.min(history.length - 1, c + 1))}
              aria-label="Redo"
              className="inline-flex h-8 w-8 items-center justify-center text-[#525B66] hover:bg-[#F7F8F9] disabled:opacity-35 cursor-pointer"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <Button variant="secondary" size="sm" onClick={handleSaveDraft}>
            <Save className="h-3.5 w-3.5" />
            <span className="hidden 2xl:inline">Save draft</span>
            <span className="2xl:hidden">Save</span>
          </Button>
          <Button variant="primary" size="sm" onClick={() => setPublishOpen(true)}>
            <UploadCloud className="h-3.5 w-3.5" />
            Publish
          </Button>
        </div>
      </div>

      {/* Edge-to-Edge Split Studio: Docked 320px Inspector + Dot-Grid Stage */}
      <div className="flex flex-1 flex-col xl:flex-row">
        {/* Docked Left Property Inspector (No Nested Boxes!) */}
        <aside className="w-full xl:w-[324px] shrink-0 border-b xl:border-b-0 xl:border-r border-[#E6E8EC] bg-white">
          <div className="flex border-b border-[#E6E8EC]">
            <button
              type="button"
              onClick={() => setInspectorTab("style")}
              className={cn(
                "flex-1 py-2.5 text-[12.5px] font-medium border-b-2 transition-colors cursor-pointer",
                inspectorTab === "style"
                  ? "border-[#0C1116] text-[#0C1116] font-semibold"
                  : "border-transparent text-[#7F8895] hover:text-[#0C1116]"
              )}
            >
              Design tokens
            </button>
            <button
              type="button"
              onClick={() => setInspectorTab("blocks")}
              className={cn(
                "flex-1 py-2.5 text-[12.5px] font-medium border-b-2 transition-colors cursor-pointer",
                inspectorTab === "blocks"
                  ? "border-[#0C1116] text-[#0C1116] font-semibold"
                  : "border-transparent text-[#7F8895] hover:text-[#0C1116]"
              )}
            >
              Blocks & API
            </button>
          </div>

          <div className="divide-y divide-[#EFF1F4] text-[13px]">
            {inspectorTab === "style" ? (
              <>
                {/* Templates */}
                <div className="p-4 space-y-2.5">
                  <p className="text-[11.5px] font-medium text-[#7F8895]">Starter templates</p>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.entries(TEMPLATES).map(([key, tpl]) => {
                      const active = theme.slug === tpl.slug;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => updateTheme(() => tpl)}
                          className={cn(
                            "rounded-md border p-2 text-left transition-colors cursor-pointer",
                            active
                              ? "border-[#0A586B] bg-[#EEF6F8]/60"
                              : "border-[#E6E8EC] hover:border-[#CFD4DC]"
                          )}
                        >
                          <div
                            className="h-5 w-full rounded border border-black/10"
                            style={{
                              backgroundColor:
                                tpl.surface === "obsidian"
                                  ? "#0D1117"
                                  : tpl.surface === "mist"
                                    ? "#F4F5F7"
                                    : "#FFFFFF",
                            }}
                          >
                            <div
                              className="h-full w-1.5 rounded-l"
                              style={{ backgroundColor: tpl.accent }}
                            />
                          </div>
                          <p className="mt-1.5 truncate text-[11.5px] font-medium text-[#0C1116]">
                            {tpl.templateName}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Name & Layout */}
                <div className="p-4 space-y-3">
                  <div>
                    <label className="block text-[11.5px] font-medium text-[#7F8895]">
                      Template name
                    </label>
                    <input
                      type="text"
                      value={theme.templateName}
                      onChange={(e) => {
                        const val = e.target.value;
                        const slug = val
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, "-")
                          .replace(/(^-|-$)/g, "");
                        updateTheme((p) => ({ ...p, templateName: val, slug: slug || "custom" }));
                      }}
                      className="mt-1 h-8.5 w-full rounded-md border border-[#D5D9DF] px-2.5 text-[13px] text-[#0C1116] focus:border-[#0A586B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-medium text-[#7F8895]">
                      Layout structure
                    </label>
                    <SelectField
                      ariaLabel="Layout structure"
                      value={theme.preset}
                      onChange={(v) =>
                        updateTheme((p) => ({ ...p, preset: v as ThemeState["preset"] }))
                      }
                      options={[
                        { value: "Split", label: "Split (2-column)" },
                        { value: "Solo", label: "Solo (Centered)" },
                        { value: "Editorial", label: "Editorial" },
                        { value: "Compact", label: "Compact" },
                      ]}
                      className="mt-1 w-full"
                    />
                  </div>
                </div>

                {/* Brand Accent */}
                <div className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11.5px] font-medium text-[#7F8895]">Brand accent</span>
                    <input
                      type="text"
                      aria-label="Accent hex"
                      value={theme.accent}
                      onChange={(e) => updateTheme((p) => ({ ...p, accent: e.target.value }))}
                      className="h-7 w-20 rounded border border-[#D5D9DF] px-1.5 text-center font-mono text-[11.5px]"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    {ACCENT_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        aria-label={`Color ${hex}`}
                        onClick={() => updateTheme((p) => ({ ...p, accent: hex }))}
                        className={cn(
                          "h-6 w-6 rounded-md border cursor-pointer",
                          theme.accent === hex
                            ? "ring-2 ring-[#0A586B] ring-offset-2 border-white"
                            : "border-black/15"
                        )}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>

                {/* Surface */}
                <div className="p-4 space-y-2">
                  <span className="text-[11.5px] font-medium text-[#7F8895]">Canvas surface</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        ["white", "White"],
                        ["mist", "Mist"],
                        ["obsidian", "Obsidian"],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => updateTheme((p) => ({ ...p, surface: id }))}
                        className={cn(
                          "h-8 rounded-md border text-[12px] font-medium cursor-pointer",
                          theme.surface === id
                            ? "border-[#0C1116] bg-[#0C1116] text-white"
                            : "border-[#D5D9DF] text-[#4E5764] hover:bg-[#F7F8F9]"
                        )}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="p-4 space-y-1">
                  <p className="mb-2 text-[11.5px] font-medium text-[#7F8895]">Checkout modules</p>
                  {(
                    [
                      ["logo", "Merchant emblem"],
                      ["merchantName", "Display name"],
                      ["merchantDescription", "Order reference subtitle"],
                      ["productImage", "Product thumbnail"],
                      ["orderBreakdown", "Subtotal & VAT breakdown"],
                      ["trustBadge", "Encryption disclosure"],
                    ] as const
                  ).map(([key, label]) => (
                    <label
                      key={key}
                      className="flex items-center justify-between py-2 text-[13px] cursor-pointer"
                    >
                      <span className="text-[#0C1116]">{label}</span>
                      <input
                        type="checkbox"
                        checked={theme.blocks[key]}
                        onChange={() =>
                          updateTheme((p) => ({
                            ...p,
                            blocks: { ...p.blocks, [key]: !p.blocks[key] },
                          }))
                        }
                        className="h-4 w-4 accent-[#0A586B] cursor-pointer"
                      />
                    </label>
                  ))}
                </div>
                <div className="p-4 space-y-2">
                  <p className="text-[11.5px] font-medium text-[#7F8895]">API payload snippet</p>
                  <div className="rounded-md border border-[#E6E8EC] bg-[#F7F8F9] p-2.5 font-mono text-[11.5px] text-[#0A586B] break-all">
                    {`"template": "${theme.slug}", "theme_id": "${publishedId}"`}
                  </div>
                  <CopyButton
                    value={`"template": "${theme.slug}", "theme_id": "${publishedId}"`}
                    label="Copy snippet"
                    onCopied={() => showToast("Theme payload copied")}
                  />
                </div>
              </>
            )}
          </div>
        </aside>

        {/* Right Full-Height Dot-Grid Stage */}
        <section className="studio-dot-grid flex flex-1 items-center justify-center p-5 sm:p-8 lg:p-10">
          {viewMode === "html" ? (
            <div className="w-full max-w-2xl">
              <CodeBlock
                code={generatedHtml}
                languageLabel="HTML / JS Embed Snippet"
                onCopied={() => showToast("Embed code copied")}
              />
            </div>
          ) : (
            <div
              className={cn(
                "w-full rounded-xl border transition-all overflow-hidden shadow-[0_18px_40px_-14px_rgba(12,17,22,0.14)]",
                device === "mobile" ? "max-w-[360px]" : "max-w-[780px]",
                isDarkPreview
                  ? "border-[#232A35] bg-[#0D1117] text-[#E6EDF3]"
                  : theme.surface === "mist"
                    ? "border-[#D5D9DF] bg-[#F7F8F9] text-[#0C1116]"
                    : "border-[#D5D9DF] bg-white text-[#0C1116]"
              )}
            >
              {journeyState === "success" ? (
                <div className="p-12 text-center space-y-3">
                  <div
                    className="mx-auto flex h-11 w-11 items-center justify-center rounded-full text-white"
                    style={{ backgroundColor: theme.accent }}
                  >
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <h2 className="text-[18px] font-semibold">Payment confirmed</h2>
                  <p className={cn("text-[13px]", isDarkPreview ? "text-[#8B98A9]" : "text-[#525B66]")}>
                    €149.00 settled for Atelier Nordique · Receipt dispatched
                  </p>
                  <button
                    type="button"
                    onClick={() => setJourneyState("form")}
                    className="mt-2 inline-flex rounded-md border border-current/20 px-3 py-1.5 text-[12.5px] font-medium cursor-pointer"
                  >
                    Back to checkout form
                  </button>
                </div>
              ) : (
                <div
                  className={cn(
                    "grid",
                    device === "mobile" || theme.preset === "Solo"
                      ? "grid-cols-1"
                      : "grid-cols-1 md:grid-cols-12"
                  )}
                >
                  {/* Summary Column */}
                  <div
                    className={cn(
                      "p-6 space-y-5",
                      device !== "mobile" && theme.preset !== "Solo" && "md:col-span-5 md:border-r",
                      isDarkPreview ? "border-[#1E2530] bg-[#11161F]" : "border-[#E6E8EC] bg-[#FAFBFB]"
                    )}
                  >
                    <div className="flex items-center gap-2.5">
                      {theme.blocks.logo && (
                        <span
                          className="flex h-7 w-7 items-center justify-center rounded-md font-mono text-[11px] font-bold text-white"
                          style={{ backgroundColor: theme.accent }}
                        >
                          AN
                        </span>
                      )}
                      {theme.blocks.merchantName && (
                        <div>
                          <p className="text-[13.5px] font-semibold">Atelier Nordique</p>
                          {theme.blocks.merchantDescription && (
                            <p className={cn("text-[11px]", isDarkPreview ? "text-[#8B98A9]" : "text-[#7F8895]")}>
                              Order #ORD-2026-4819
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    <div>
                      <p className={cn("text-[11.5px]", isDarkPreview ? "text-[#8B98A9]" : "text-[#7F8895]")}>
                        Amount due
                      </p>
                      <p className="mt-0.5 text-[28px] font-semibold tracking-[-0.03em] tabular-nums">
                        €149<span className="opacity-50 text-[20px]">.00</span>
                      </p>
                    </div>

                    {theme.blocks.productImage && (
                      <div
                        className={cn(
                          "flex items-center gap-3 rounded-md border p-2.5",
                          isDarkPreview ? "border-[#1E2530] bg-[#0D1117]" : "border-[#E6E8EC] bg-white"
                        )}
                      >
                        <div
                          className="h-9 w-9 shrink-0 rounded"
                          style={{ backgroundColor: theme.accent, opacity: 0.2 }}
                        />
                        <div className="min-w-0">
                          <p className="truncate text-[12.5px] font-medium">Scandinavian Ceramic Lamp</p>
                          <p className={cn("text-[11px]", isDarkPreview ? "text-[#8B98A9]" : "text-[#7F8895]")}>
                            Qty 1 · Express EU Courier
                          </p>
                        </div>
                      </div>
                    )}

                    {theme.blocks.orderBreakdown && (
                      <div
                        className={cn(
                          "space-y-1.5 border-t pt-3 text-[12px]",
                          isDarkPreview ? "border-[#1E2530] text-[#8B98A9]" : "border-[#E6E8EC] text-[#525B66]"
                        )}
                      >
                        <div className="flex justify-between">
                          <span>Subtotal</span>
                          <span className="font-mono tabular-nums">€124.17</span>
                        </div>
                        <div className="flex justify-between">
                          <span>EU VAT (20%)</span>
                          <span className="font-mono tabular-nums">€24.83</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Payment Form Column */}
                  <div
                    className={cn(
                      "p-6 space-y-4",
                      device !== "mobile" && theme.preset !== "Solo" && "md:col-span-7",
                      isDarkPreview ? "bg-[#0D1117]" : "bg-white"
                    )}
                  >
                    <p className="text-[14px] font-semibold">
                      {previewMethod === "card"
                        ? "Pay with card"
                        : previewMethod === "sepa"
                          ? "SEPA Instant transfer"
                          : "Pay with USDT (TRC-20)"}
                    </p>

                    {previewMethod === "card" && (
                      <div className="space-y-3 text-[12.5px]">
                        <div>
                          <span className="block mb-1 opacity-70">Email</span>
                          <div
                            className={cn(
                              "h-9 rounded-md border px-3 flex items-center",
                              isDarkPreview ? "border-[#232A35] bg-[#141922]" : "border-[#D5D9DF]"
                            )}
                          >
                            client@example.com
                          </div>
                        </div>
                        <div>
                          <span className="block mb-1 opacity-70">Card information</span>
                          <div
                            className={cn(
                              "rounded-md border overflow-hidden",
                              isDarkPreview ? "border-[#232A35] bg-[#141922]" : "border-[#D5D9DF]"
                            )}
                          >
                            <div className="h-9 px-3 flex items-center font-mono border-b border-inherit">
                              •••• •••• •••• 4242
                            </div>
                            <div className="grid grid-cols-2 divide-x divide-inherit">
                              <div className="h-9 px-3 flex items-center font-mono">12 / 30</div>
                              <div className="h-9 px-3 flex items-center font-mono">•••</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {previewMethod === "sepa" && (
                      <div
                        className={cn(
                          "rounded-md border p-3.5 text-[12px] space-y-1.5 font-mono",
                          isDarkPreview ? "border-[#232A35] bg-[#141922]" : "border-[#E6E8EC] bg-[#F7F8F9]"
                        )}
                      >
                        <p className="font-sans opacity-65">Beneficiary IBAN</p>
                        <p>FR76 1741 8000 0100 0942 1882 314</p>
                        <p className="font-sans opacity-65 pt-1">Payment Reference</p>
                        <p>CP-ORD-4819</p>
                      </div>
                    )}

                    {previewMethod === "crypto" && (
                      <div
                        className={cn(
                          "rounded-md border p-3.5 text-[12px] space-y-1.5 font-mono",
                          isDarkPreview ? "border-[#232A35] bg-[#141922]" : "border-[#E6E8EC] bg-[#F7F8F9]"
                        )}
                      >
                        <p className="font-sans opacity-65">Exact transfer amount</p>
                        <p className="text-[14px] font-semibold">160.12 USDT (Tron TRC-20)</p>
                        <p className="truncate opacity-80">TX8f9K2mPq4nV7wLr3cE6yB1zA91eB</p>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => setJourneyState("success")}
                      className="flex h-10 w-full items-center justify-center gap-2 rounded-md text-[13px] font-semibold text-white hover:opacity-90 cursor-pointer"
                      style={{ backgroundColor: theme.accent }}
                    >
                      <Lock className="h-3.5 w-3.5" />
                      Pay €149.00
                    </button>

                    {theme.blocks.trustBadge && (
                      <p className="flex items-center justify-center gap-1.5 text-[11px] opacity-60">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Secured by PayStrax · Interactive preview
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      <Modal
        open={publishOpen}
        onClose={() => setPublishOpen(false)}
        title="Publish Checkout Theme"
        description="Generates an immutable theme_id for hosted checkout sessions and payment links."
      >
        <div className="space-y-4">
          <dl className="divide-y divide-[#EFF1F4] border-y border-[#E6E8EC] text-[13px]">
            <div className="flex justify-between py-2.5">
              <dt className="text-[#7F8895]">Theme name</dt>
              <dd className="font-medium text-[#0C1116]">{theme.templateName}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-[#7F8895]">Slug</dt>
              <dd className="font-mono text-[#0C1116]">{theme.slug}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-[#7F8895]">Layout · Accent</dt>
              <dd className="font-mono text-[#0C1116]">
                {theme.preset} · {theme.accent}
              </dd>
            </div>
          </dl>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setPublishOpen(false)}>
              Cancel
            </Button>
            <Button variant="brand" onClick={handlePublish}>
              Publish theme
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
