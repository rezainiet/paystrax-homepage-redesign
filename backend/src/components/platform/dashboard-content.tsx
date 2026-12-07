"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, FileText, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { listTickets } from "@/lib/merchant/store.mjs";
import type { SandboxCredential } from "@/lib/merchant/developer-store.mjs";
import { DeveloperCredentials } from "./developer-credentials";
import { AccountForm } from "./account-forms";
import { CheckoutPreview, type CheckoutSettings } from "./checkout-preview";
import { sections, type DashboardSection, type MerchantProfile } from "./dashboard-sections";
import { Overview, PaymentVolume, TransactionTable } from "./overview";

type Tickets = ReturnType<typeof listTickets>;
const checkoutDefaults: Omit<CheckoutSettings, "name"> = { card: true, wallet: true, device: "desktop" };
const unavailable: Partial<Record<DashboardSection, string>> = {
  accounts: "A processing provider has not been connected to your workspace.",
  payments: "Payment processing must be connected before this activity is available.",
  methods: "Payment methods depend on your approved provider configuration.",
  payouts: "Balances, payouts and settlements require an active processing account.",
  analytics: "Reporting becomes available once payment processing is connected.",
};

function EmptyState({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="flex min-h-56 flex-col items-center justify-center rounded-xl border border-border bg-card p-6 text-center">
    <span className="grid size-12 place-items-center rounded-lg border border-border bg-background"><FileText className="size-5 text-muted-foreground" /></span>
    <h2 className="mt-4 text-base font-medium">{title}</h2>
    <div className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{children}</div>
  </div>;
}

function Profile({ merchant }: { merchant: MerchantProfile }) {
  return <dl className="max-w-2xl rounded-xl border border-border bg-card px-5 sm:px-6">
    <div className="grid gap-1 border-b border-border py-5"><dt className="text-sm text-muted-foreground">Business name</dt><dd className="break-words font-medium">{merchant.company}</dd></div>
    <div className="grid gap-1 py-5"><dt className="text-sm text-muted-foreground">Work email</dt><dd className="break-all font-medium">{merchant.email}</dd></div>
  </dl>;
}

function TelegramSupport({ telegramUrl, supportEmail }: { telegramUrl?: string; supportEmail?: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
      {telegramUrl ? (
        <a
          href={telegramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1.5 font-medium underline underline-offset-4 hover:bg-secondary"
        >
          Contact support on Telegram
        </a>
      ) : (
        <span className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1.5 text-muted-foreground">
          Telegram support unavailable
        </span>
      )}
      {supportEmail ? (
        <a
          href={`mailto:${supportEmail}`}
          className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1.5 font-medium underline underline-offset-4 hover:bg-secondary"
        >
          {supportEmail}
        </a>
      ) : (
        <span className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1.5 text-muted-foreground">
          Support email unavailable
        </span>
      )}
    </div>
  );
}

function Verification({ verified, businessVerified, telegramUrl, supportEmail }: { verified: boolean; businessVerified: boolean; telegramUrl?: string; supportEmail?: string }) {
  const [kycOpen, setKycOpen] = useState(false);
  const kycTriggerRef = useRef<HTMLButtonElement>(null);
  return <div className="divide-y divide-border rounded-xl border border-border bg-card">
    <section className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6">
      <div><h2 className="font-medium">Email verification</h2><p className="mt-1 text-sm text-muted-foreground">{verified ? "Verified" : "Not Verified Yet"}</p></div>
      {!verified && <Button asChild variant="outline" className="rounded-full"><Link href="/verify-email">Verify account</Link></Button>}
    </section>
    <section className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6">
      <div><h2 className="font-medium">Business verification (KYC)</h2><p className="mt-1 text-sm text-muted-foreground">{businessVerified ? "Business verification complete" : "Business verification incomplete"}</p></div>
      <Button ref={kycTriggerRef} type="button" variant="outline" className="rounded-full" onClick={() => setKycOpen(true)}>Submit KYC</Button>
      <Dialog open={kycOpen} onOpenChange={setKycOpen}>
        <DialogContent
          className="paystrax"
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            kycTriggerRef.current?.focus();
          }}
        >
          <DialogHeader><DialogTitle>Not available yet</DialogTitle><DialogDescription>Online KYC submission is not available. Contact customer support for next steps. Do not send identity documents in chat.</DialogDescription></DialogHeader>
          <TelegramSupport telegramUrl={telegramUrl} supportEmail={supportEmail} />
        </DialogContent>
      </Dialog>
    </section>
  </div>;
}

function VerifyToContinue({ children }: { children: string }) {
  return <div className="rounded-xl border border-border bg-card p-5 text-sm">
    <p className="text-muted-foreground">{children}</p>
    <Link href="/verify-email" className="mt-3 inline-block font-medium underline underline-offset-4">Verify account</Link>
  </div>;
}

function SupportTickets({ tickets }: { tickets: Tickets }) {
  if (!tickets.length) return <EmptyState title="No support tickets">Your support requests and replies will appear here.</EmptyState>;
  return <div className="divide-y divide-border rounded-xl border border-border bg-card">
    {tickets.map(ticket => <details key={ticket.id} className="p-5 sm:p-6">
      <summary className="cursor-pointer break-words font-medium">{ticket.subject}<span className="ml-2 text-xs font-normal text-muted-foreground">{ticket.created.slice(0, 10)}</span></summary>
      <div className="mt-4 grid gap-3">{ticket.messages.map((message, index) =>
        <article key={index} className="min-w-0 border border-border p-4 text-sm"><p className="font-medium">{message.author}</p><p className="mt-1 break-words whitespace-pre-wrap text-muted-foreground">{message.body}</p></article>
      )}</div>
    </details>)}
  </div>;
}

export function DashboardContent({ page, merchant, tickets, credentials }: { page: DashboardSection; merchant: MerchantProfile; tickets: Tickets; credentials: SandboxCredential[] }) {
  const { title, tabs } = sections[page];
  const [checkout, setCheckout] = useState<CheckoutSettings>({ name: merchant.company, ...checkoutDefaults });
  const [tab, setTab] = useState(tabs[0]);
  const [ticketOpen, setTicketOpen] = useState(false);
  const [ticketSent, setTicketSent] = useState(false);
  const ticketTriggerRef = useRef<HTMLButtonElement>(null);
  const tabScrollRef = useRef<HTMLDivElement>(null);
  const [tabScroll, setTabScroll] = useState({ left: false, right: false });

  const updateTabScroll = useCallback(() => {
    const el = tabScrollRef.current;
    if (!el) return;
    const left = el.scrollLeft > 4;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    setTabScroll((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
  }, []);

  useEffect(() => {
    const el = tabScrollRef.current;
    if (!el) return;
    updateTabScroll();
    const active = el.querySelector<HTMLElement>('[aria-selected="true"]');
    active?.scrollIntoView({ block: "nearest", inline: "nearest" });
    const ro = new ResizeObserver(updateTabScroll);
    ro.observe(el);
    window.addEventListener("resize", updateTabScroll);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateTabScroll);
    };
  }, [tab, tabs.length, updateTabScroll]);

  if (page === "overview") return <Overview merchant={merchant} credentials={credentials} />;

  function panel(current: string) {
    if (page === "checkout") return <CheckoutPreview tab={current} settings={checkout} update={changes => setCheckout(existing => ({ ...existing, ...changes }))} />;
    if (page === "accounts" && current === "Overview") return <Profile merchant={merchant} />;
    if (page === "payments" && current === "Transactions") return <div className="rounded-xl border border-border bg-card px-5"><TransactionTable /></div>;
    if (page === "analytics" && (current === "Overview" || current === "Revenue")) return <PaymentVolume />;
    if (page === "analytics" && current === "Transactions") return <div className="rounded-xl border border-border bg-card px-5"><TransactionTable /></div>;
    if (page === "verification") {
      if (current === "Overview") return <Verification verified={merchant.emailVerified} businessVerified={merchant.businessVerified} telegramUrl={merchant.telegramUrl} supportEmail={merchant.supportEmail} />;
      if (current === "Business information") return <Profile merchant={merchant} />;
      return <EmptyState title="Company documents">Not available yet. <TelegramSupport telegramUrl={merchant.telegramUrl} supportEmail={merchant.supportEmail} /></EmptyState>;
    }
    if (page === "settings") {
      if (current === "Business profile" || current === "Personal profile") return <Profile merchant={merchant} />;
      if (current === "Security") return merchant.emailVerified
        ? <section className="max-w-2xl rounded-xl border border-border bg-card p-5 sm:p-6"><h2 className="mb-5 font-medium">Change password</h2><AccountForm action="change-password" /></section>
        : <VerifyToContinue>Verify your email to change your password.</VerifyToContinue>;
      return <EmptyState title={current}>{current === "Team" ? "This workspace has one account holder. Team management is unavailable." : "Notification preferences are unavailable."}</EmptyState>;
    }
    if (page === "support") {
      if (current === "Support tickets") return merchant.emailVerified ? <SupportTickets tickets={tickets} /> : <VerifyToContinue>Verify your email to open support requests and view replies.</VerifyToContinue>;
      return <div className="rounded-xl border border-border bg-card px-5 sm:px-6">
        <Link href="/merchant-review" className="block border-b border-border py-5 text-sm underline underline-offset-4">Merchant review guide</Link>
        <Link href="/privacy" className="block py-5 text-sm underline underline-offset-4">Privacy and account information</Link>
      </div>;
    }
    if (page === "developers") {
      if (current === "Documentation") return <div className="rounded-xl border border-border bg-card p-5"><Link href="/#developers" className="text-sm underline underline-offset-4">Explore the developer guide</Link></div>;
      if (current === "Overview") return <EmptyState title="Developer tools">Use API keys and Webhooks to set up sandbox credentials. Live API access and event delivery are not enabled.</EmptyState>;
      return merchant.emailVerified ? <DeveloperCredentials key={current} kind={current === "Webhooks" ? "webhook" : "api"} credentials={credentials} apiKeyCreationEnabled={merchant.apiKeyCreationEnabled} /> : <VerifyToContinue>Verify your email to generate sandbox credentials.</VerifyToContinue>;
    }
    return <EmptyState title={current}>{unavailable[page]}</EmptyState>;
  }

  return <div className="flex min-w-0 flex-col gap-8">
    <header className="flex flex-wrap items-end justify-between gap-4">
      <h1 className="merchant-page-title">{title}<span className="text-muted-foreground">.</span></h1>
      {page === "support" && <div className="flex flex-wrap items-center gap-3"><TelegramSupport telegramUrl={merchant.telegramUrl} supportEmail={merchant.supportEmail} />{merchant.emailVerified && <Button ref={ticketTriggerRef} onClick={() => setTicketOpen(true)} variant="outline" className="h-10 rounded-full"><Plus />New support ticket</Button>}</div>}
    </header>
    {ticketSent && <p role="status" className="text-sm text-muted-foreground">Support request sent.</p>}
    <Tabs value={tab} onValueChange={setTab} className="min-w-0 gap-6">
      <div className="relative border-b border-border">
        <div
          ref={tabScrollRef}
          onScroll={updateTabScroll}
          className="merchant-tabs-scroll max-w-full overflow-x-auto"
        >
          <TabsList aria-label={title} className="h-auto w-max min-w-full flex-nowrap justify-start gap-2 rounded-none bg-transparent px-0 pt-0 pb-2">
            {tabs.map(value => (
              <TabsTrigger
                key={value}
                value={value}
                onFocus={(e) => e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" })}
                className="merchant-section-tab min-h-10 shrink-0 whitespace-nowrap rounded-md px-3 text-sm text-muted-foreground data-[state=active]:shadow-none"
              >
                {value}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {tabScroll.left && (
          <div aria-hidden="true" className="merchant-tabs-fade-left pointer-events-none absolute inset-y-0 left-0 flex items-center pr-3 pl-0.5 text-muted-foreground">
            <ChevronLeft className="size-4" />
          </div>
        )}
        {tabScroll.right && (
          <div aria-hidden="true" className="merchant-tabs-fade-right pointer-events-none absolute inset-y-0 right-0 flex items-center pl-4 pr-0.5 text-muted-foreground">
            <ChevronRight className="size-4" />
          </div>
        )}
      </div>
      {tabs.map(value => <TabsContent key={value} value={value} className="min-w-0">{tab === value && panel(value)}</TabsContent>)}
    </Tabs>
    {page === "support" && merchant.emailVerified && <Dialog open={ticketOpen} onOpenChange={setTicketOpen}>
      <DialogContent
        className="paystrax max-h-[calc(100dvh-2rem)] overflow-y-auto"
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          ticketTriggerRef.current?.focus();
        }}
      >
        <DialogHeader><DialogTitle>New support ticket</DialogTitle><DialogDescription>Send a message to merchant operations.</DialogDescription></DialogHeader>
        <AccountForm action="support" onComplete={() => { setTicketOpen(false); setTicketSent(true); setTab("Support tickets"); }} />
      </DialogContent>
    </Dialog>}
  </div>;
}
