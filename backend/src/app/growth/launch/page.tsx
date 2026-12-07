"use client";

import React, { useState } from "react";
import { ShieldCheck, CheckCircle2, Building2, FileCheck2 } from "lucide-react";
import {
  PageHeader,
  UnderlineTabs,
  Button,
  StatusBadge,
  EmptyState,
} from "@/components/ui/Primitives";
import { LAUNCH_DESTINATIONS } from "@/data/mockData";
import { cn } from "@/lib/format";
import { useWorkspace } from "@/components/layout/WorkspaceContext";

interface LaunchApplication {
  id: string;
  country: string;
  structure: string;
  companyName: string;
  submitted: string;
  stage: "Quotation Review" | "Document Verification";
}

export default function CircusLaunchPage() {
  const { showToast } = useWorkspace();
  const [tab, setTab] = useState<"destinations" | "applications" | "companies">("destinations");
  const [selectedCode, setSelectedCode] = useState(LAUNCH_DESTINATIONS[0].code);
  const [projectName, setProjectName] = useState("");
  const [activity, setActivity] = useState("Cross-border Ecommerce & SaaS");
  const [applications, setApplications] = useState<LaunchApplication[]>([
    {
      id: "app_2026_09",
      country: "United Kingdom",
      structure: "Private Company Limited (LTD)",
      companyName: "Nordique Commerce Ltd",
      submitted: "2026-11-18",
      stage: "Document Verification",
    },
  ]);

  const activeDest =
    LAUNCH_DESTINATIONS.find((d) => d.code === selectedCode) ?? LAUNCH_DESTINATIONS[0];

  const handleSubmitProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectName.trim()) return;
    setApplications((prev) => [
      {
        id: `app_${Date.now().toString().slice(-5)}`,
        country: activeDest.country,
        structure: activeDest.structure,
        companyName: projectName.trim(),
        submitted: "2026-12-03",
        stage: "Quotation Review",
      },
      ...prev,
    ]);
    setProjectName("");
    setTab("applications");
    showToast(`Created ${activeDest.country} formation dossier`, "success");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="PayStrax Launch"
        description="Incorporate an international operating company with guided filings and verified business banking."
      />

      <UnderlineTabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "destinations", label: "Destinations", count: LAUNCH_DESTINATIONS.length },
          { id: "applications", label: "My applications", count: applications.length },
          { id: "companies", label: "My companies", count: 1 },
        ]}
      />

      {tab === "destinations" && (
        <div className="space-y-8">
          {/* Interactive Master-Detail Jurisdiction Selector (Replaces 5 nested card boxes!) */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left Selectable Jurisdiction List (5 cols) */}
            <div className="lg:col-span-5 divide-y divide-[#EFF1F4] border-y border-[#E6E8EC]">
              {LAUNCH_DESTINATIONS.map((dest) => {
                const selected = dest.code === activeDest.code;
                return (
                  <button
                    key={dest.code}
                    type="button"
                    onClick={() => setSelectedCode(dest.code)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 px-3 py-3.5 text-left transition-colors cursor-pointer",
                      selected ? "bg-[#F4F5F7]" : "hover:bg-[#FAFBFB]"
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-md font-mono text-[12px] font-semibold",
                          selected
                            ? "bg-[#0C1116] text-white"
                            : "border border-[#E6E8EC] bg-white text-[#4E5764]"
                        )}
                      >
                        {dest.code}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-semibold text-[#0C1116]">
                          {dest.country}
                        </p>
                        <p className="truncate text-[12px] text-[#7F8895]">{dest.structure}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono text-[12.5px] font-semibold text-[#0C1116]">
                        {dest.priceLabel}
                      </p>
                      <p className="text-[11px] text-[#7F8895]">{dest.timeline}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right Pinned Jurisdiction Dossier & Application Composer (7 cols) */}
            <section className="lg:col-span-7 lg:border-l lg:border-[#E6E8EC] lg:pl-8 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E6E8EC] pb-5">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-[19px] font-semibold tracking-[-0.02em] text-[#0C1116]">
                      {activeDest.country}
                    </h2>
                    <span className="font-mono text-[12px] text-[#7F8895]">
                      {activeDest.timeline}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[13px] text-[#525B66]">{activeDest.structure}</p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="font-mono text-[18px] font-semibold text-[#0C1116]">
                    {activeDest.priceLabel}
                  </p>
                  <p className="text-[12px] text-[#7F8895]">{activeDest.priceCaption}</p>
                </div>
              </div>

              <p className="text-[13.5px] leading-6 text-[#4E5764]">{activeDest.summary}</p>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 text-[12.5px]">
                {activeDest.highlights.map((h) => (
                  <div key={h} className="flex items-center gap-2 text-[#0C1116]">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0A586B]" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>

              {activeDest.guaranteedBank && (
                <div className="flex items-center gap-2 rounded-md bg-[#EDF8F2] px-3.5 py-2.5 text-[12.5px] font-medium text-[#0E7A48]">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>
                    Guaranteed business bank onboarding ({activeDest.bankPartner})
                    {activeDest.recurringNote ? ` · ${activeDest.recurringNote}` : ""}
                  </span>
                </div>
              )}

              {/* Direct Inline Application Composer */}
              <form onSubmit={handleSubmitProject} className="border-t border-[#E6E8EC] pt-5 space-y-4">
                <p className="text-[13.5px] font-semibold text-[#0C1116]">
                  Prepare your {activeDest.country} project
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-[12px] font-medium text-[#525B66]">
                      Proposed entity name *
                    </label>
                    <input
                      required
                      type="text"
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      placeholder="e.g. Atelier Nordique Holdings"
                      className="mt-1 h-9 w-full rounded-md border border-[#D5D9DF] px-3 text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-[#525B66]">
                      Primary commercial activity
                    </label>
                    <input
                      type="text"
                      value={activity}
                      onChange={(e) => setActivity(e.target.value)}
                      className="mt-1 h-9 w-full rounded-md border border-[#D5D9DF] px-3 text-[13px]"
                    />
                  </div>
                </div>
                <Button type="submit" variant="primary">
                  Create application dossier
                </Button>
              </form>
            </section>
          </div>

          {/* 4-Step Process Footer */}
          <div className="grid grid-cols-2 gap-6 border-t border-[#E6E8EC] pt-6 lg:grid-cols-4 text-[12.5px]">
            {[
              ["01", "Select jurisdiction", "Choose entity structure and banking rail."],
              ["02", "Upload KYB dossier", "Share director IDs and ownership structure."],
              ["03", "Confirm quotation", "Approve fixed registry fees and scope."],
              ["04", "Receive documents", "Download certificates and connect PayStrax."],
            ].map(([n, title, desc]) => (
              <div key={n}>
                <span className="font-mono text-[11px] font-semibold text-[#0A586B]">{n}</span>
                <p className="mt-1 font-semibold text-[#0C1116]">{title}</p>
                <p className="mt-0.5 text-[#7F8895]">{desc}</p>
              </div>
            ))}
          </div>
          <p className="text-[11.5px] text-[#7F8895]">
            PayStrax merchant onboarding is subject to business verification.
          </p>
        </div>
      )}

      {tab === "applications" && (
        applications.length === 0 ? (
          <EmptyState
            icon={<FileCheck2 className="h-4.5 w-4.5" />}
            title="No active applications"
            description="Select a jurisdiction to prepare an incorporation dossier."
            action={
              <Button variant="primary" size="sm" onClick={() => setTab("destinations")}>
                Browse destinations
              </Button>
            }
          />
        ) : (
          <div className="divide-y divide-[#EFF1F4] border-y border-[#E6E8EC]">
            {applications.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div>
                  <p className="text-[14px] font-semibold text-[#0C1116]">{a.companyName}</p>
                  <p className="text-[12.5px] text-[#7F8895]">
                    {a.country} · {a.structure} · Submitted {a.submitted}
                  </p>
                </div>
                <StatusBadge label={a.stage} tone="brand" subtle={false} />
              </div>
            ))}
          </div>
        )
      )}

      {tab === "companies" && (
        <div className="flex flex-wrap items-center justify-between gap-4 border-y border-[#E6E8EC] py-5">
          <div className="flex items-start gap-3">
            <Building2 className="mt-0.5 h-5 w-5 text-[#0A586B]" />
            <div>
              <div className="flex items-center gap-2">
                <p className="text-[14.5px] font-semibold text-[#0C1116]">Nordique Commerce Ltd</p>
                <StatusBadge label="Incorporated" tone="success" />
              </div>
              <p className="mt-0.5 text-[12.5px] text-[#7F8895]">
                United Kingdom LTD · Company No. 15849201 · Linked to Revolut Business
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => showToast("Certificate download unavailable in this sandbox")}
          >
            Download registry documents
          </Button>
        </div>
      )}
    </div>
  );
}
