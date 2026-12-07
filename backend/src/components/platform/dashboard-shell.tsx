"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Blocks, BookOpen, ChartNoAxesCombined, CheckCircle2, ChevronDown, CircleHelp, Clock3, Code2, CreditCard, Landmark, LayoutDashboard, Menu, PanelLeftClose, PanelLeftOpen, Search, Settings2, ShieldAlert, ShieldCheck, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { PaystraxAssistant } from "@/components/landing/paystrax-assistant";
import { cn } from "@/lib/utils";
import { navItems, sections, type DashboardSection, type MerchantProfile } from "./dashboard-sections";
import { merchantRequest } from "./merchant-request";

const icons = { overview: LayoutDashboard, payments: CreditCard, accounts: Landmark, methods: Blocks, payouts: Wallet, checkout: BookOpen, verification: ShieldCheck, analytics: ChartNoAxesCombined, developers: Code2, settings: Settings2, support: CircleHelp };

function Sidebar({ page, company, collapsed, onNavigate }: { page: DashboardSection; company: string; collapsed?: boolean; onNavigate?: () => void }) {
  const [query, setQuery] = useState("");
  return <div className="merchant-sidebar flex h-full min-h-0 flex-col">
    <Link href="/" onClick={onNavigate} className={cn("flex h-20 shrink-0 items-center gap-3 border-b border-border px-6 text-base font-semibold tracking-tight", collapsed && "justify-center px-2")} aria-label="PayStrax home">
      <span aria-hidden="true" className="merchant-brand-mark">P</span>
      {!collapsed && <span>PayStrax</span>}
    </Link>
    <div className={cn("px-4 pt-5", collapsed && "px-2")}>
      {!collapsed && <p className="mb-2 px-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Workspace</p>}
      <div title={company} className={cn("truncate border border-border px-3 py-3 text-sm font-medium", collapsed && "px-1 text-center")}>{collapsed ? company.slice(0, 2).toUpperCase() : company}</div>
    </div>
    {onNavigate && <div className="px-4 pt-4"><label htmlFor="mobile-search" className="sr-only">Search workspace pages</label><input id="mobile-search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search workspace" className="h-10 w-full border border-border bg-background px-3 text-base" /></div>}
    <nav aria-label="Merchant dashboard" className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-6">
      {!collapsed && <p className="px-3 pb-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Manage</p>}
      {navItems.filter(item => item.label.toLowerCase().includes(query.toLowerCase())).map(({ key, href, label }) => {
        const Icon = icons[key];
        return <Link key={key} href={href} onClick={onNavigate} aria-current={page === key ? "page" : undefined} title={collapsed ? label : undefined} className={cn("merchant-nav-link flex min-h-10 shrink-0 items-center gap-3 rounded-lg px-3 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground", collapsed && "justify-center px-2")}>
          <Icon className="size-4 shrink-0" strokeWidth={1.5} /><span className={collapsed ? "sr-only" : undefined}>{label}</span>
        </Link>;
      })}
    </nav>
  </div>;
}

export function DashboardShell({ merchant, advisorEnabled, children }: { merchant: MerchantProfile; advisorEnabled: boolean; children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const page = navItems.find(item => item.href === pathname)?.key || "overview";
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState(false);
  const results = navItems.filter(item => item.label.toLowerCase().includes(search.toLowerCase()));
  const verificationLabel = merchant.emailVerified ? "Verified" : "Not Verified Yet";

  useEffect(() => {
    if (merchant.emailVerified) return;
    const refresh = () => router.refresh();
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, [merchant.emailVerified, router]);

  async function logout() {
    setSignOutError(false);
    setSigningOut(true);
    try {
      await merchantRequest("logout", {});
      window.location.assign("/app/login/");
    } catch {
      setSignOutError(true);
      setSigningOut(false);
    }
  }

  return <div className="paystrax merchant-workspace min-h-screen">
    <aside className={cn("fixed inset-y-0 left-0 z-30 hidden border-r border-border transition-[width] duration-200 lg:block", collapsed ? "w-20" : "w-64")}>
      <Sidebar page={page} collapsed={collapsed} company={merchant.company} />
    </aside>
    <div className={cn("min-w-0 transition-[margin] duration-200", collapsed ? "lg:ml-20" : "lg:ml-64")}>
      <header className="sticky top-0 z-20 flex min-h-16 items-center gap-1.5 border-b border-border bg-card px-3 sm:gap-3 sm:px-8">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild><Button variant="ghost" size="icon" className="shrink-0 lg:hidden" aria-label="Open navigation"><Menu /></Button></SheetTrigger>
          <SheetContent side="left" className="paystrax merchant-workspace w-72 max-w-[calc(100vw-2rem)] gap-0 p-0">
            <SheetTitle className="sr-only">Dashboard navigation</SheetTitle>
            <SheetDescription className="sr-only">Navigate your merchant workspace</SheetDescription>
            <Sidebar page={page} onNavigate={() => setMobileOpen(false)} company={merchant.company} />
          </SheetContent>
        </Sheet>
        <Link href="/" className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-md text-sm font-semibold lg:hidden" aria-label="PayStrax home">
          <span aria-hidden="true" className="merchant-brand-mark">P</span>
          <span className="hidden min-[380px]:inline">PayStrax</span>
        </Link>
        <Button variant="ghost" size="icon" onClick={() => setCollapsed(!collapsed)} className="hidden lg:inline-flex" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>{collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}</Button>
        <div className="hidden min-w-0 items-center gap-2 text-sm text-muted-foreground sm:flex"><span className="max-w-40 truncate">{merchant.company}</span><span>/</span><span className="text-foreground">{sections[page].title}</span></div>
        <div className="relative ml-auto hidden w-48 shrink-0 md:block">
          <label htmlFor="global-search" className="sr-only">Search workspace</label>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input id="global-search" value={search} onChange={event => { setSearch(event.target.value); setSearchOpen(true); }} onFocus={() => setSearchOpen(true)} onKeyDown={event => { if (event.key === "Escape") setSearchOpen(false); }} placeholder="Search workspace" className="h-9 w-full border border-border bg-background pl-9 pr-3 text-sm" />
          {searchOpen && search && <div className="absolute top-full z-40 mt-1 w-full border border-border bg-popover p-1 shadow-lg">
            {results.length ? results.map(item => <Link key={item.key} href={item.href} onClick={() => { setSearch(""); setSearchOpen(false); }} className="block px-3 py-2 text-sm hover:bg-secondary">{item.label}</Link>) : <p className="px-3 py-2 text-sm text-muted-foreground">No matching pages</p>}
          </div>}
        </div>
        <Link href="/dashboard/verification" aria-label={merchant.emailVerified ? "Email verified. View verification status" : "Not Verified Yet. Verify account"} className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border px-2.5 py-1.5 text-xs hover:bg-secondary md:ml-0">
          <ShieldCheck className="size-3.5" /><span className="text-muted-foreground">Email</span><span>{verificationLabel}</span>
        </Link>
        {advisorEnabled && <PaystraxAssistant dashboard />}
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="ghost" className="shrink-0 gap-2 px-1" aria-label="Profile menu"><span className="flex size-8 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground">{merchant.company.slice(0, 2).toUpperCase()}</span><ChevronDown className="hidden sm:block" /></Button></DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="paystrax merchant-workspace w-64 max-w-[calc(100vw-1rem)]">
            <DropdownMenuLabel className="break-words">{merchant.company}<span className="block break-all text-xs font-normal text-muted-foreground">{merchant.email}</span></DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild><Link href="/dashboard/settings">Account settings</Link></DropdownMenuItem>
            <DropdownMenuItem asChild><Link href="/dashboard/verification">{merchant.emailVerified ? "Verification status" : "Verify account"}</Link></DropdownMenuItem>
            <DropdownMenuItem disabled={signingOut} onSelect={logout}>Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>
      {signOutError && <p role="alert" className="px-4 pt-3 text-sm text-destructive">Couldn’t sign out. Please try again.</p>}
      <main className={cn("mx-auto min-w-0 max-w-[1500px] px-4 pt-8 pb-16 sm:px-8 lg:px-10 lg:pt-10", advisorEnabled && "lg:pr-28")}>
        {(merchant.applicationStatus || !merchant.businessVerified) && (
          <section aria-label="Onboarding status" className="mb-6 grid gap-3 sm:grid-cols-2">
            {merchant.applicationStatus && (
              <div className="flex items-start justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3.5 text-sm">
                <div className="flex min-w-0 items-start gap-2.5">
                  {merchant.applicationStatus === "Approved" ? (
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-700" aria-hidden="true" />
                  ) : (
                    <Clock3 className="mt-0.5 size-4 shrink-0 text-amber-700" aria-hidden="true" />
                  )}
                  <div className="min-w-0">
                    <p className="font-medium text-foreground">
                      {merchant.applicationStatus === "Approved"
                        ? "Merchant application approved"
                        : merchant.applicationStatus === "Closed"
                          ? "Merchant application closed"
                          : "Merchant application under review"}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {merchant.applicationStatus === "Approved"
                        ? "Underwriting review is approved."
                        : merchant.applicationStatus === "Closed"
                          ? "This application has been closed by operations."
                          : "Admin approval is pending. You can explore dashboard previews in the meantime."}
                      {merchant.applicationReference ? ` Ref: ${merchant.applicationReference}` : ""}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full border border-border bg-background px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                  {merchant.applicationStatus}
                </span>
              </div>
            )}
            <div className="flex items-start justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3.5 text-sm">
              <div className="flex min-w-0 items-start gap-2.5">
                {merchant.businessVerified ? (
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-700" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="mt-0.5 size-4 shrink-0 text-amber-700" aria-hidden="true" />
                )}
                <div className="min-w-0">
                  <p className="font-medium text-foreground">
                    {merchant.businessVerified ? "Business verification complete" : "Business verification incomplete"}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {merchant.businessVerified
                      ? "Business verification checks are complete."
                      : "KYB verification is pending. Payments, payouts, and live API access remain restricted."}
                  </p>
                </div>
              </div>
              <Link href="/dashboard/verification" className="shrink-0 rounded-full border border-border bg-background px-2.5 py-0.5 text-[11px] font-medium text-foreground hover:bg-secondary">
                {merchant.businessVerified ? "Verified" : "Details"}
              </Link>
            </div>
          </section>
        )}
        {children}
      </main>
    </div>
  </div>;
}
