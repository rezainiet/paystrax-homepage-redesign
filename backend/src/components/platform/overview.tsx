import { Activity, Building2, KeyRound, Lock, ShieldCheck } from "lucide-react";
import type { SandboxCredential } from "@/lib/merchant/developer-store.mjs";
import { DeveloperCredentials } from "./developer-credentials";
import type { MerchantProfile } from "./dashboard-sections";

export function TransactionTable() {
  return <div className="min-w-0">
    <table className="hidden w-full table-fixed text-left text-sm md:table">
      <thead><tr className="border-b border-border text-xs text-muted-foreground">
        {["Customer", "Date", "Payment method", "Status", "Amount"].map(label =>
          <th key={label} scope="col" className="px-1 py-4 font-normal last:text-right">{label}</th>
        )}
      </tr></thead>
    </table>
    <p className="py-12 text-center text-sm text-muted-foreground">Transactions will appear once payment processing is connected.</p>
  </div>;
}

export function PaymentVolume() {
  return <section className="min-w-0 rounded-xl border border-border bg-card p-5 sm:p-6">
    <h2 className="text-lg font-medium">Payment volume</h2>
    <div className="mt-6 grid h-56 place-items-center border-b border-l border-border bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_calc(25%-1px),var(--border)_calc(25%-1px),var(--border)_25%)] p-3 text-center">
      <p className="bg-background px-3 py-2 text-sm text-muted-foreground">Payment data is unavailable.</p>
    </div>
  </section>;
}

export function Overview({ merchant, credentials }: { merchant: MerchantProfile; credentials: SandboxCredential[] }) {
  const enabled = merchant.apiKeyCreationEnabled;
  const stats = [
    { title: "Merchant account", value: merchant.company, note: merchant.email, icon: Building2 },
    { title: "Checkout & routing", value: "Ready for review", note: "Explore your payment methods and checkout preview.", icon: Activity },
    { title: "API key permission", value: enabled ? "Enabled" : "Denied by default", note: enabled ? "Authorized by an administrator." : "Requires an explicit admin grant.", icon: KeyRound },
  ];

  return (
    <div className="pa-shell merchant-overview">
      <div className="pa-dash-head">
        <div>
          <p className="pa-eyebrow">Merchant Dashboard</p>
          <h1 className="pa-dash-title">PayStrax Merchant Workspace</h1>
          <p className="pa-subtitle">Account overview and admin-governed sandbox credentials.</p>
        </div>
        <div className={`pa-status-pill ${enabled ? "is-granted" : "is-restricted"}`}>
          {enabled ? <ShieldCheck size={15} aria-hidden="true" /> : <Lock size={15} aria-hidden="true" />}
          {enabled ? "API key access granted" : "Admin approval required"}
        </div>
      </div>
      <div className="pa-grid-3">
        {stats.map(({ title, value, note, icon: Icon }) => (
          <section className="pa-stat-card" key={title}>
            <h2 className="pa-stat-label"><Icon size={16} aria-hidden="true" />{title}</h2>
            <p className="pa-stat-value break-words">{value}</p>
            <p className="pa-stat-note">{note}</p>
          </section>
        ))}
      </div>
      <DeveloperCredentials kind="api" credentials={credentials} apiKeyCreationEnabled={enabled} />
    </div>
  );
}
