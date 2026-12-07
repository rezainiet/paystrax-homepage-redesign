"use client";

import React, { useState } from "react";
import { ShieldCheck, Plus, Building2, CheckCircle2 } from "lucide-react";
import {
  PageHeader,
  Button,
  StatusBadge,
  ToggleSwitch,
  SelectField,
  Modal,
} from "@/components/ui/Primitives";
import { cn } from "@/lib/format";
import { useWorkspace } from "@/components/layout/WorkspaceContext";

type TabId = "profile" | "company" | "security" | "notifications" | "linked";

export default function SettingsPage() {
  const { showToast } = useWorkspace();
  const [tab, setTab] = useState<TabId>("profile");

  const [firstName, setFirstName] = useState("Camille");
  const [lastName, setLastName] = useState("Mercier");
  const [email, setEmail] = useState("finance@atelier-nordique.example");
  const [phone, setPhone] = useState("+33 1 86 95 40 12");

  const [companyName, setCompanyName] = useState("Atelier Nordique SAS");
  const [country, setCountry] = useState("France");
  const [website, setWebsite] = useState("https://atelier-nordique.example");
  const [businessType, setBusinessType] = useState("SAS / Private Limited");
  const [industry, setIndustry] = useState("Home Design & Retail");
  const [monthlyVolume, setMonthlyVolume] = useState("€50,000 – €250,000");
  const [defaultCurrency, setDefaultCurrency] = useState("EUR");

  const [twoFaEnabled, setTwoFaEnabled] = useState(false);
  const [twoFaModal, setTwoFaModal] = useState(false);
  const [sessionTimeout, setSessionTimeout] = useState("30");
  const [rateLimit, setRateLimit] = useState("1000");

  const [notifs, setNotifs] = useState({
    emailNewPayment: true,
    emailFailedPayment: true,
    emailRefund: true,
    emailWeeklyReport: true,
    emailMonthlyReport: false,
    smsCritical: true,
    smsLargeTx: false,
  });

  const [linkedModal, setLinkedModal] = useState(false);
  const [newEntityName, setNewEntityName] = useState("");
  const [linkedAccounts, setLinkedAccounts] = useState([
    { id: "ent_1", name: "Nordique Commerce Ltd", country: "United Kingdom", status: "Approved" },
  ]);

  const navItems: Array<{ id: TabId; label: string; group: string }> = [
    { id: "profile", label: "Profile", group: "General" },
    { id: "company", label: "Legal entity", group: "General" },
    { id: "security", label: "Security & 2FA", group: "Access" },
    { id: "linked", label: "Linked entities", group: "Access" },
    { id: "notifications", label: "Notifications", group: "Preferences" },
  ];

  const handleSave = (section: string) => (e: React.FormEvent) => {
    e.preventDefault();
    showToast(`${section} settings saved`, "success");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage operator credentials, legal entity parameters, 2FA controls, and notification rules."
        bordered
      />

      {/* Linear / Stripe Vertical Settings Rail + Clean Hairline Setting Rows */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12 items-start">
        <aside className="md:col-span-3">
          <nav aria-label="Settings sections" className="flex flex-wrap gap-1 md:flex-col">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => setTab(item.id)}
                className={cn(
                  "rounded-md px-3 py-2 text-left text-[13px] font-medium transition-colors cursor-pointer",
                  tab === item.id
                    ? "bg-[#F4F5F7] font-semibold text-[#0C1116]"
                    : "text-[#525B66] hover:bg-[#FAFBFB] hover:text-[#0C1116]"
                )}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        <section className="md:col-span-9 max-w-2xl">
          {/* Profile */}
          {tab === "profile" && (
            <form onSubmit={handleSave("Profile")} className="divide-y divide-[#EFF1F4]">
              <div className="flex items-center gap-4 pb-5">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0C1116] font-mono text-[15px] font-semibold text-white">
                  {firstName[0]}
                  {lastName[0]}
                </span>
                <div>
                  <h2 className="text-[15px] font-semibold text-[#0C1116]">
                    {firstName} {lastName}
                  </h2>
                  <p className="text-[12.5px] text-[#7F8895]">{email}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 py-4 sm:grid-cols-12 sm:items-center">
                <label className="sm:col-span-4 text-[13px] font-medium text-[#4E5764]">Full name</label>
                <div className="sm:col-span-8 grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    aria-label="First name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="h-9 rounded-md border border-[#D5D9DF] px-3 text-[13px]"
                  />
                  <input
                    type="text"
                    aria-label="Last name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="h-9 rounded-md border border-[#D5D9DF] px-3 text-[13px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 py-4 sm:grid-cols-12 sm:items-center">
                <label className="sm:col-span-4 text-[13px] font-medium text-[#4E5764]">Work email</label>
                <div className="sm:col-span-8">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-9 w-full rounded-md border border-[#D5D9DF] px-3 text-[13px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 py-4 sm:grid-cols-12 sm:items-center">
                <label className="sm:col-span-4 text-[13px] font-medium text-[#4E5764]">Phone</label>
                <div className="sm:col-span-8">
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="h-9 w-full rounded-md border border-[#D5D9DF] px-3 font-mono text-[13px]"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-5">
                <Button type="submit" variant="primary">
                  Save profile
                </Button>
              </div>
            </form>
          )}

          {/* Company */}
          {tab === "company" && (
            <form onSubmit={handleSave("Legal entity")} className="divide-y divide-[#EFF1F4]">
              <div className="pb-4">
                <h2 className="text-[15px] font-semibold text-[#0C1116]">Legal entity details</h2>
                <p className="mt-0.5 text-[12.5px] text-[#7F8895]">
                  Displayed on customer checkout receipts, invoices, and SEPA statements.
                </p>
              </div>
              {(
                [
                  ["Company name", companyName, setCompanyName],
                  ["Country", country, setCountry],
                  ["Website", website, setWebsite],
                  ["Legal structure", businessType, setBusinessType],
                  ["Industry", industry, setIndustry],
                  ["Monthly volume", monthlyVolume, setMonthlyVolume],
                ] as Array<[string, string, (v: string) => void]>
              ).map(([label, val, setter]) => (
                <div key={label} className="grid grid-cols-1 gap-2 py-3.5 sm:grid-cols-12 sm:items-center">
                  <label className="sm:col-span-4 text-[13px] font-medium text-[#4E5764]">{label}</label>
                  <div className="sm:col-span-8">
                    <input
                      type="text"
                      value={val}
                      onChange={(e) => setter(e.target.value)}
                      className="h-9 w-full rounded-md border border-[#D5D9DF] px-3 text-[13px]"
                    />
                  </div>
                </div>
              ))}
              <div className="grid grid-cols-1 gap-2 py-3.5 sm:grid-cols-12 sm:items-center">
                <label className="sm:col-span-4 text-[13px] font-medium text-[#4E5764]">
                  Settlement currency
                </label>
                <div className="sm:col-span-8">
                  <SelectField
                    ariaLabel="Default currency"
                    value={defaultCurrency}
                    onChange={setDefaultCurrency}
                    options={[
                      { value: "EUR", label: "EUR — Euro" },
                      { value: "USD", label: "USD — US Dollar" },
                      { value: "GBP", label: "GBP — British Pound" },
                    ]}
                    className="w-full"
                  />
                </div>
              </div>
              <div className="flex justify-end pt-5">
                <Button type="submit" variant="primary">
                  Save entity details
                </Button>
              </div>
            </form>
          )}

          {/* Security */}
          {tab === "security" && (
            <div className="divide-y divide-[#EFF1F4]">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 text-[#0A586B] shrink-0" />
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-[14.5px] font-semibold text-[#0C1116]">
                        Two-factor authentication (2FA)
                      </h2>
                      <StatusBadge
                        label={twoFaEnabled ? "Enabled" : "Not configured"}
                        tone={twoFaEnabled ? "success" : "warning"}
                        subtle={false}
                      />
                    </div>
                    <p className="mt-0.5 text-[12.5px] text-[#7F8895]">
                      Required before initiating SEPA withdrawals, TRC-20 transfers, or creating live API keys.
                    </p>
                  </div>
                </div>
                <Button
                  variant={twoFaEnabled ? "secondary" : "brand"}
                  size="sm"
                  onClick={() => setTwoFaModal(true)}
                >
                  {twoFaEnabled ? "Manage 2FA" : "Enable 2FA"}
                </Button>
              </div>

              <form onSubmit={handleSave("Security")} className="divide-y divide-[#EFF1F4]">
                <div className="grid grid-cols-1 gap-3 py-4 sm:grid-cols-12 sm:items-start">
                  <div className="sm:col-span-5">
                    <label className="text-[13px] font-medium text-[#0C1116]">Session timeout</label>
                    <p className="text-[12px] text-[#7F8895]">Auto-locks idle operator sessions.</p>
                  </div>
                  <div className="sm:col-span-7 flex items-center rounded-md border border-[#D5D9DF] bg-white focus-within:border-[#0A586B]">
                    <input
                      type="number"
                      min={5}
                      max={480}
                      value={sessionTimeout}
                      onChange={(e) => setSessionTimeout(e.target.value)}
                      className="h-9 w-full bg-transparent px-3 font-mono text-[13px] focus:outline-none"
                    />
                    <span className="border-l border-[#E6E8EC] bg-[#F7F8F9] px-3 py-2 text-[12px] text-[#525B66]">
                      minutes
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 py-4 sm:grid-cols-12 sm:items-start">
                  <div className="sm:col-span-5">
                    <label className="text-[13px] font-medium text-[#0C1116]">API rate limit</label>
                    <p className="text-[12px] text-[#7F8895]">Sustained cap per key before HTTP 429.</p>
                  </div>
                  <div className="sm:col-span-7 flex items-center rounded-md border border-[#D5D9DF] bg-white focus-within:border-[#0A586B]">
                    <input
                      type="number"
                      min={60}
                      max={10000}
                      value={rateLimit}
                      onChange={(e) => setRateLimit(e.target.value)}
                      className="h-9 w-full bg-transparent px-3 font-mono text-[13px] focus:outline-none"
                    />
                    <span className="border-l border-[#E6E8EC] bg-[#F7F8F9] px-3 py-2 text-[12px] text-[#525B66] whitespace-nowrap">
                      req / min
                    </span>
                  </div>
                </div>

                <div className="flex justify-end pt-5">
                  <Button type="submit" variant="primary">
                    Save security controls
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* Notifications */}
          {tab === "notifications" && (
            <div className="space-y-7">
              <section>
                <h2 className="text-[14.5px] font-semibold text-[#0C1116]">Email notifications</h2>
                <p className="text-[12px] text-[#7F8895]">Delivered to {email}</p>
                <div className="mt-2 divide-y divide-[#EFF1F4] border-t border-[#E6E8EC]">
                  <ToggleSwitch
                    label="New payment"
                    description="Instant summary when a checkout or invoice settles."
                    checked={notifs.emailNewPayment}
                    onChange={(v) => setNotifs((n) => ({ ...n, emailNewPayment: v }))}
                  />
                  <ToggleSwitch
                    label="Failed payment"
                    description="Immediate alert on card declines or expired SEPA references."
                    checked={notifs.emailFailedPayment}
                    onChange={(v) => setNotifs((n) => ({ ...n, emailFailedPayment: v }))}
                  />
                  <ToggleSwitch
                    label="Refund"
                    description="Confirmation when a partial or full refund completes."
                    checked={notifs.emailRefund}
                    onChange={(v) => setNotifs((n) => ({ ...n, emailRefund: v }))}
                  />
                  <ToggleSwitch
                    label="Weekly report"
                    description="Monday morning settlement digest and approval benchmark."
                    checked={notifs.emailWeeklyReport}
                    onChange={(v) => setNotifs((n) => ({ ...n, emailWeeklyReport: v }))}
                  />
                  <ToggleSwitch
                    label="Monthly report"
                    description="End-of-month reconciliation export for accounting teams."
                    checked={notifs.emailMonthlyReport}
                    onChange={(v) => setNotifs((n) => ({ ...n, emailMonthlyReport: v }))}
                  />
                </div>
              </section>

              <section>
                <h2 className="text-[14.5px] font-semibold text-[#0C1116]">SMS alerts</h2>
                <p className="text-[12px] text-[#7F8895]">Delivered to {phone}</p>
                <div className="mt-2 divide-y divide-[#EFF1F4] border-t border-[#E6E8EC]">
                  <ToggleSwitch
                    label="Critical security alerts"
                    description="API key creation, payout IBAN changes, and unrecognized sign-ins."
                    checked={notifs.smsCritical}
                    onChange={(v) => setNotifs((n) => ({ ...n, smsCritical: v }))}
                  />
                  <ToggleSwitch
                    label="Large transactions"
                    description="Real-time SMS for single payments above €5,000.00."
                    checked={notifs.smsLargeTx}
                    onChange={(v) => setNotifs((n) => ({ ...n, smsLargeTx: v }))}
                  />
                </div>
              </section>
            </div>
          )}

          {/* Linked Accounts */}
          {tab === "linked" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-[14.5px] font-semibold text-[#0C1116]">
                    Linked merchant entities
                  </h2>
                  <p className="text-[12px] text-[#7F8895]">
                    Operate multiple companies under one login with isolated balances and API keys.
                  </p>
                </div>
                <Button variant="primary" size="sm" onClick={() => setLinkedModal(true)}>
                  <Plus className="h-3.5 w-3.5" />
                  Create linked account
                </Button>
              </div>
              <div className="divide-y divide-[#EFF1F4] border-y border-[#E6E8EC]">
                {linkedAccounts.map((acc) => (
                  <div key={acc.id} className="flex items-center justify-between gap-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <Building2 className="h-4.5 w-4.5 text-[#0A586B]" />
                      <div>
                        <p className="text-[13.5px] font-medium text-[#0C1116]">{acc.name}</p>
                        <p className="text-[12px] text-[#7F8895]">{acc.country}</p>
                      </div>
                    </div>
                    <StatusBadge
                      label={acc.status}
                      tone={acc.status === "Approved" ? "success" : "warning"}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      <Modal
        open={twoFaModal}
        onClose={() => setTwoFaModal(false)}
        title="Configure Two-Factor Authentication"
        description="Pair any TOTP authenticator app (1Password, Google Authenticator, Authy)."
      >
        <div className="space-y-4">
          <div className="rounded-md border border-[#E6E8EC] bg-[#F7F8F9] p-3.5 text-[13px] text-[#4E5764]">
            Setup secret: <code className="font-mono font-semibold text-[#0C1116]">JBSW Y3DP EHPK 3PXP</code>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setTwoFaModal(false)}>
              Cancel
            </Button>
            <Button
              variant="brand"
              onClick={() => {
                setTwoFaEnabled(!twoFaEnabled);
                setTwoFaModal(false);
                showToast(twoFaEnabled ? "2FA disabled (demo)" : "2FA enabled", "success");
              }}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {twoFaEnabled ? "Disable 2FA" : "Confirm & enable"}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={linkedModal}
        onClose={() => setLinkedModal(false)}
        title="Create Linked Merchant Entity"
        description="Submit a secondary legal entity for independent clearing and API keys."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newEntityName.trim()) return;
            setLinkedAccounts((prev) => [
              ...prev,
              { id: `ent_${Date.now()}`, name: newEntityName.trim(), country: "European Union", status: "KYB Pending" },
            ]);
            setNewEntityName("");
            setLinkedModal(false);
            showToast("Linked entity created — KYB review queued", "success");
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-[12.5px] font-medium text-[#525B66]">Legal entity name *</label>
            <input
              required
              type="text"
              value={newEntityName}
              onChange={(e) => setNewEntityName(e.target.value)}
              placeholder="e.g. Nordique Iberia SL"
              className="mt-1 h-9 w-full rounded-md border border-[#D5D9DF] px-3 text-[13px]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setLinkedModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Create entity
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
