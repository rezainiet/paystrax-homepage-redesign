"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutGrid,
  ArrowLeftRight,
  Users,
  BarChart3,
  Link2,
  Palette,
  Smartphone,
  FileText,
  RefreshCw,
  Landmark,
  Bitcoin,
  WalletCards,
  Gift,
  Building2,
  Blocks,
  Wrench,
  KeyRound,
  BookOpen,
  Settings,
  LifeBuoy,
  Search,
  Bell,
  Globe,
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  LogOut,
  Check,
  Plus,
  Rocket,
  ChevronsUpDown,
} from "lucide-react";
import { PaystraxMark } from "@/components/icons/BrandMarks";
import { WorkspaceProvider, useWorkspace, type LocaleCode } from "@/components/layout/WorkspaceContext";
import { MERCHANT_ACCOUNTS, TRANSACTIONS, CUSTOMERS } from "@/data/mockData";
import { cn, formatCurrency } from "@/lib/format";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  tag?: "Pro" | "Beta";
}

const CORE_NAV: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutGrid },
  { label: "Transactions", href: "/transactions", icon: ArrowLeftRight },
  { label: "Customers", href: "/customers", icon: Users },
  { label: "Reports", href: "/reports", icon: BarChart3 },
];

const PAYMENTS_NAV: NavItem[] = [
  { label: "Payment methods", href: "/payments/methods", icon: Link2 },
  { label: "Go Live", href: "/payments/integration", icon: Rocket },
  { label: "Checkout Studio", href: "/payments/checkout-studio", icon: Palette, tag: "Pro" },
  { label: "POS Terminal", href: "/payments/pos", icon: Smartphone, tag: "Beta" },
  { label: "Billing", href: "/payments/billing", icon: FileText },
  { label: "Subscriptions", href: "/payments/subscriptions", icon: RefreshCw },
];

const FUNDS_NAV: NavItem[] = [
  { label: "Bank Transfer", href: "/funds/transfers", icon: Landmark },
  { label: "Crypto", href: "/funds/crypto", icon: Bitcoin },
  { label: "Virtual Cards", href: "/funds/cards", icon: WalletCards },
];

const GROWTH_NAV: NavItem[] = [
  { label: "Referrals", href: "/growth/referrals", icon: Gift },
  { label: "PayStrax Launch", href: "/growth/launch", icon: Building2 },
];

const DEV_NAV: NavItem[] = [
  { label: "Integrations", href: "/developers/integrations", icon: Blocks },
  { label: "Tools", href: "/developers/tools", icon: Wrench },
  { label: "API", href: "/developers/api", icon: KeyRound },
  { label: "Documentation", href: "/developers/docs", icon: BookOpen },
];

const FOOTER_NAV: NavItem[] = [
  { label: "Settings", href: "/settings", icon: Settings },
  { label: "Support", href: "/support", icon: LifeBuoy },
];

const ALL_NAV_ITEMS: Array<NavItem & { group: string }> = [
  ...CORE_NAV.map((i) => ({ ...i, group: "Core" })),
  ...PAYMENTS_NAV.map((i) => ({ ...i, group: "Payments" })),
  ...FUNDS_NAV.map((i) => ({ ...i, group: "Treasury" })),
  ...GROWTH_NAV.map((i) => ({ ...i, group: "Growth" })),
  ...DEV_NAV.map((i) => ({ ...i, group: "Developers" })),
  ...FOOTER_NAV.map((i) => ({ ...i, group: "Account" })),
];

const LOCALES: LocaleCode[] = ["EN", "FR", "ES", "DE", "IT", "PT"];

const QUICK_CREATE_LINKS = [
  { label: "New invoice", desc: "Issue a hosted EUR invoice", href: "/payments/billing", icon: FileText },
  { label: "Move funds / SEPA", desc: "Withdraw or convert to USDT", href: "/funds/transfers", icon: Landmark },
  { label: "Customize checkout", desc: "Open Checkout Studio", href: "/payments/checkout-studio", icon: Palette },
  { label: "Generate API key", desc: "Preview a test credential", href: "/developers/api", icon: KeyRound },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/dashboard" || !ALL_NAV_ITEMS.some(item => item.href === pathname)) return children;
  return <WorkspaceProvider><SandboxShell>{children}</SandboxShell></WorkspaceProvider>;
}

function SandboxShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    envMode,
    setEnvMode,
    locale,
    setLocale,
    activeAccount,
    activeAccountId,
    setActiveAccountId,
    notifications,
    markAllNotificationsRead,
    commandOpen,
    setCommandOpen,
    showToast,
    toasts,
  } = useWorkspace();

  const [desktopCollapsed, setDesktopCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [paymentsOpen, setPaymentsOpen] = useState(true);
  const [devOpen, setDevOpen] = useState(true);
  const [notifOpen, setNotifOpen] = useState(false);
  const [localeOpen, setLocaleOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");

  const isFullBleedPage = pathname === "/payments/checkout-studio";

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen(!commandOpen);
      }
      if (e.key === "Escape") {
        setCommandOpen(false);
        setNotifOpen(false);
        setLocaleOpen(false);
        setAccountOpen(false);
        setCreateMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [commandOpen, setCommandOpen]);

  useEffect(() => {
    setMobileMenuOpen(false);
    setCreateMenuOpen(false);
    setAccountOpen(false);
  }, [pathname]);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const activeBreadcrumb = useMemo(() => {
    const match = ALL_NAV_ITEMS.find(
      (i) => i.href === pathname || (i.href === "/dashboard" && pathname === "/")
    );
    if (!match) return { group: "Workspace", label: "Dashboard" };
    return { group: match.group, label: match.label };
  }, [pathname]);

  const filteredCommandResults = useMemo(() => {
    const q = cmdQuery.trim().toLowerCase();
    const pages = ALL_NAV_ITEMS.filter(
      (i) => !q || i.label.toLowerCase().includes(q) || i.group.toLowerCase().includes(q)
    ).slice(0, 7);
    const txMatches = q
      ? TRANSACTIONS.filter(
          (t) =>
            t.id.toLowerCase().includes(q) ||
            t.customerName.toLowerCase().includes(q) ||
            t.orderRef.toLowerCase().includes(q)
        ).slice(0, 3)
      : [];
    const cusMatches = q
      ? CUSTOMERS.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.company.toLowerCase().includes(q) ||
            c.email.toLowerCase().includes(q)
        ).slice(0, 3)
      : [];
    return { pages, txMatches, cusMatches };
  }, [cmdQuery]);

  const renderNavLink = (item: NavItem, collapsed: boolean) => {
    const isActive =
      pathname === item.href || (item.href === "/dashboard" && pathname === "/");
    const Icon = item.icon;
    return (
      <Link
        key={item.href}
        href={item.href}
        title={collapsed ? item.label : undefined}
        className={cn(
          "group flex items-center gap-2 rounded-md px-2.5 py-[4.5px] text-[12.5px] transition-colors",
          collapsed && "justify-center px-2 py-2",
          isActive
            ? "bg-[#E9ECF0] font-semibold text-[#0C1116]"
            : "font-medium text-[#4E5764] hover:bg-[#EFF1F4] hover:text-[#0C1116]"
        )}
      >
        <Icon
          className={cn(
            "h-[15px] w-[15px] shrink-0 stroke-[1.75]",
            isActive ? "text-[#0A586B]" : "text-[#7F8895] group-hover:text-[#0C1116]"
          )}
        />
        {!collapsed && (
          <>
            <span className="truncate">{item.label}</span>
            {item.tag && (
              <span className="ml-auto shrink-0 font-mono text-[10px] font-medium text-[#7F8895]">
                {item.tag}
              </span>
            )}
          </>
        )}
      </Link>
    );
  };

  const SidebarContent = ({
    collapsed,
    onCloseMobile,
  }: {
    collapsed: boolean;
    onCloseMobile?: () => void;
  }) => (
    <div className="flex h-full flex-col bg-[#F7F8F9]">
      {/* Linear / Mercury Workspace Switcher Header */}
      <div className={cn("relative shrink-0 px-2.5 pt-2.5 pb-2", collapsed && "px-2")}>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setAccountOpen(!accountOpen)}
            aria-label="Switch merchant workspace"
            className={cn(
              "flex min-w-0 flex-1 items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-[#EFF1F4] cursor-pointer",
              collapsed && "justify-center px-1"
            )}
          >
            <PaystraxMark className="h-6 w-6 shrink-0" />
            {!collapsed && (
              <>
                <div className="min-w-0 flex-1 leading-tight">
                  <p className="truncate text-[12.5px] font-semibold tracking-[-0.01em] text-[#0C1116]">
                    {activeAccount.name.replace(" SAS", "")}
                  </p>
                  <p className="truncate text-[11px] text-[#7F8895]">
                    Merchant sandbox
                  </p>
                </div>
                <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-[#7F8895]" />
              </>
            )}
          </button>
          {onCloseMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#525B66] hover:bg-[#EFF1F4] hover:text-[#0C1116] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            !collapsed && (
              <button
                type="button"
                onClick={() => setDesktopCollapsed(true)}
                aria-label="Collapse sidebar"
                className="hidden lg:inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#7F8895] hover:bg-[#EFF1F4] hover:text-[#0C1116] cursor-pointer"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            )
          )}
        </div>

        {/* Workspace Switcher Popover */}
        {accountOpen && (
          <div className="absolute left-2.5 top-[52px] z-50 w-[236px] rounded-lg border border-[#D5D9DF] bg-white shadow-[0_12px_28px_-8px_rgba(12,17,22,0.16)]">
            <div className="border-b border-[#E6E8EC] p-2">
              <p className="px-2 py-1 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#7F8895]">
                Merchant Entities
              </p>
              {MERCHANT_ACCOUNTS.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => {
                    setActiveAccountId(acc.id);
                    setAccountOpen(false);
                    showToast(`Switched workspace to ${acc.name}`, "success");
                  }}
                  className={cn(
                    "mt-0.5 flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left cursor-pointer",
                    activeAccountId === acc.id
                      ? "bg-[#F4F5F7] text-[#0C1116]"
                      : "text-[#4E5764] hover:bg-[#F7F8F9]"
                  )}
                >
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-semibold text-[#0C1116]">{acc.name}</p>
                    <p className="truncate text-[11px] text-[#7F8895]">{acc.role}</p>
                  </div>
                  {activeAccountId === acc.id && (
                    <Check className="h-3.5 w-3.5 shrink-0 text-[#0A586B]" />
                  )}
                </button>
              ))}
            </div>
            <div className="p-1.5 text-[12.5px]">
              <Link
                href="/settings"
                onClick={() => setAccountOpen(false)}
                className="flex items-center gap-2 rounded-md px-2 py-1.5 text-[#4E5764] hover:bg-[#F4F5F7] hover:text-[#0C1116]"
              >
                <Settings className="h-3.5 w-3.5" />
                Workspace settings
              </Link>
              <Link
                href="/login"
                onClick={() => setAccountOpen(false)}
                className="flex items-center gap-2 rounded-md px-2 py-1.5 text-[#B42318] hover:bg-[#FEF2F2]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out / Login screen
              </Link>
            </div>
          </div>
        )}

        {/* Linear-style Sidebar Command Trigger */}
        {!collapsed && (
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            className="mt-2 flex h-8 w-full items-center justify-between rounded-md border border-[#E6E8EC] bg-white px-2.5 text-[12.5px] text-[#7F8895] hover:border-[#CFD4DC] hover:text-[#4E5764] cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5" />
              <span>Search</span>
            </span>
            <kbd className="font-mono text-[10.5px] text-[#7F8895]">⌘K</kbd>
          </button>
        )}
      </div>

      {/* Compact Scannable Navigation — fits all 21 links cleanly on 900px displays */}
      <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-2.5 pt-1 pb-3 space-y-2">
        <div className="space-y-0.5">{CORE_NAV.map((i) => renderNavLink(i, collapsed))}</div>

        {/* Payments */}
        <div>
          {!collapsed ? (
            <button
              type="button"
              onClick={() => setPaymentsOpen(!paymentsOpen)}
              className="mb-0.5 flex w-full items-center justify-between px-2.5 py-0.5 text-[11px] font-medium text-[#7F8895] hover:text-[#0C1116] cursor-pointer"
            >
              <span>Payments</span>
              {paymentsOpen ? (
                <ChevronDown className="h-3 w-3" />
              ) : (
                <ChevronRight className="h-3 w-3" />
              )}
            </button>
          ) : (
            <div className="my-1.5 border-t border-[#E6E8EC]" />
          )}
          {(paymentsOpen || collapsed) && (
            <div className="space-y-0.5">{PAYMENTS_NAV.map((i) => renderNavLink(i, collapsed))}</div>
          )}
        </div>

        {/* Treasury / Funds */}
        <div>
          {!collapsed ? (
            <p className="mb-0.5 px-2.5 py-0.5 text-[11px] font-medium text-[#7F8895]">Treasury</p>
          ) : (
            <div className="my-1.5 border-t border-[#E6E8EC]" />
          )}
          <div className="space-y-0.5">{FUNDS_NAV.map((i) => renderNavLink(i, collapsed))}</div>
        </div>

        {/* Growth */}
        <div>
          {!collapsed ? (
            <p className="mb-0.5 px-2.5 py-0.5 text-[11px] font-medium text-[#7F8895]">Growth</p>
          ) : (
            <div className="my-1.5 border-t border-[#E6E8EC]" />
          )}
          <div className="space-y-0.5">{GROWTH_NAV.map((i) => renderNavLink(i, collapsed))}</div>
        </div>

        {/* Developers */}
        <div>
          {!collapsed ? (
            <button
              type="button"
              onClick={() => setDevOpen(!devOpen)}
              className="mb-0.5 flex w-full items-center justify-between px-2.5 py-0.5 text-[11px] font-medium text-[#7F8895] hover:text-[#0C1116] cursor-pointer"
            >
              <span>Developers</span>
              {devOpen ? (
                <ChevronDown className="h-3 w-3" />
              ) : (
                <ChevronRight className="h-3 w-3" />
              )}
            </button>
          ) : (
            <div className="my-1.5 border-t border-[#E6E8EC]" />
          )}
          {(devOpen || collapsed) && (
            <div className="space-y-0.5">{DEV_NAV.map((i) => renderNavLink(i, collapsed))}</div>
          )}
        </div>
      </nav>

      {/* Compact Footer */}
      <div className="shrink-0 border-t border-[#E6E8EC] px-2.5 py-2 space-y-0.5">
        {FOOTER_NAV.map((i) => renderNavLink(i, collapsed))}
        {collapsed && (
          <button
            type="button"
            onClick={() => setDesktopCollapsed(false)}
            aria-label="Expand sidebar"
            className="mt-1 flex w-full items-center justify-center rounded-md py-1.5 text-[#7F8895] hover:bg-[#EFF1F4] hover:text-[#0C1116] cursor-pointer"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="merchant-shell flex min-h-screen w-full bg-white">
      {/* Desktop Quiet Recessed Sidebar */}
      <aside
        className={cn(
          "hidden lg:block shrink-0 border-r border-[#E6E8EC] bg-[#F7F8F9] sticky top-0 h-screen transition-[width] duration-150",
          desktopCollapsed ? "w-[58px]" : "w-[248px]"
        )}
      >
        <SidebarContent collapsed={desktopCollapsed} />
      </aside>

      {/* Mobile Full-Height Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden bg-[#0C1116]/35"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="relative flex h-full w-[280px] max-w-[85vw] flex-col border-r border-[#E6E8EC] bg-[#F7F8F9] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <SidebarContent collapsed={false} onCloseMobile={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      )}

      {/* Right Main Operational Column */}
      <div className="flex min-w-0 flex-1 flex-col bg-white">
        {/* Ultra-Clean Slim 48px Operational Topbar */}
        <header className="sticky top-0 z-30 flex h-12 items-center justify-between gap-2 border-b border-[#E6E8EC] bg-white/95 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#0C1116] hover:bg-[#F4F5F7] lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>

            {/* Clean Breadcrumb Path */}
            <div className="flex min-w-0 items-center gap-1.5 text-[13px]">
              <span className="hidden sm:inline text-[#7F8895]">{activeBreadcrumb.group}</span>
              <span className="hidden sm:inline text-[#CFD4DC]">/</span>
              <span className="truncate font-medium text-[#0C1116]">{activeBreadcrumb.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Mobile Quick Search Button */}
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Open search"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#525B66] hover:bg-[#F4F5F7] lg:hidden cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </button>

            <span className="inline-flex items-center rounded border border-[#ded5c9] bg-[#f5f3ee] px-2 py-1 font-mono text-[11px] text-[#584431]">Sample data</span>
            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen(!notifOpen);
                  setLocaleOpen(false);
                  setCreateMenuOpen(false);
                }}
                aria-label="Notifications"
                className="relative inline-flex h-8 w-8 items-center justify-center rounded-md text-[#525B66] hover:bg-[#F4F5F7] hover:text-[#0C1116] cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#0A586B]" />
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-lg border border-[#D5D9DF] bg-white shadow-[0_12px_28px_-8px_rgba(12,17,22,0.14)] z-40">
                  <div className="flex items-center justify-between border-b border-[#E6E8EC] px-4 py-2.5">
                    <span className="text-[13px] font-semibold text-[#0C1116]">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-[12px] font-medium text-[#0A586B] hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="divide-y divide-[#E6E8EC] max-h-72 overflow-y-auto">
                    {notifications.map((n) => (
                      <div key={n.id} className={cn("px-4 py-3", n.unread && "bg-[#F7F8F9]")}>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12.5px] font-semibold text-[#0C1116]">{n.title}</span>
                          <span className="text-[11px] text-[#7F8895]">{n.time}</span>
                        </div>
                        <p className="mt-0.5 text-[12px] leading-4.5 text-[#525B66]">{n.body}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Mercury / Stripe Quick Action Button */}
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => {
                  setCreateMenuOpen(!createMenuOpen);
                  setNotifOpen(false);
                  setLocaleOpen(false);
                }}
                className="inline-flex h-7.5 items-center gap-1 rounded-md bg-[#0C1116] px-2.5 text-[12px] font-medium text-white hover:bg-[#222933] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Quick action</span>
              </button>
              {createMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-lg border border-[#D5D9DF] bg-white p-1.5 shadow-[0_12px_28px_-8px_rgba(12,17,22,0.16)] z-40">
                  {QUICK_CREATE_LINKS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setCreateMenuOpen(false)}
                        className="flex items-start gap-2.5 rounded-md px-2.5 py-2 hover:bg-[#F7F8F9]"
                      >
                        <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#0A586B]" />
                        <div>
                          <p className="text-[12.5px] font-semibold text-[#0C1116]">{item.label}</p>
                          <p className="text-[11.5px] text-[#7F8895]">{item.desc}</p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="border-b border-[#dedbd4] bg-[#f5f3ee] px-4 py-2 text-xs text-[#4a453d] sm:px-6 lg:px-8">
          Merchant sandbox · Payments and payouts are simulated. <Link className="underline underline-offset-2" href="/login">Merchant sign-in</Link>
        </div>
        {/* Main Workspace Viewport (Direct on Pure White Canvas, Bottom-Padded for Mobile Tab Bar) */}
        <main
          className={cn(
            "w-full flex-1 pb-20 lg:pb-8",
            isFullBleedPage
              ? "p-0"
              : "mx-auto max-w-[1380px] px-4 pt-5 sm:px-6 sm:pt-6 lg:px-8"
          )}
        >
          {children}
        </main>
      </div>

      {/* Purpose-Built Solid Opaque Mobile Bottom Navigation Bar (< 1024px) */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed inset-x-0 bottom-0 z-30 flex h-14 items-center justify-around border-t border-[#E6E8EC] bg-white shadow-[0_-4px_12px_rgba(12,17,22,0.04)] px-2 lg:hidden"
      >
        {[
          { label: "Home", href: "/dashboard", icon: LayoutGrid },
          { label: "Ledger", href: "/transactions", icon: ArrowLeftRight },
          { label: "Treasury", href: "/funds/transfers", icon: Landmark },
          { label: "API", href: "/developers/api", icon: KeyRound },
        ].map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-w-[56px] flex-col items-center justify-center gap-0.5 py-1 text-[10.5px] font-medium",
                active ? "text-[#0A586B] font-semibold" : "text-[#7F8895]"
              )}
            >
              <Icon className="h-4.5 w-4.5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex min-w-[56px] flex-col items-center justify-center gap-0.5 py-1 text-[10.5px] font-medium text-[#7F8895] cursor-pointer"
        >
          <Menu className="h-4.5 w-4.5" />
          <span>More</span>
        </button>
      </nav>

      {/* Command Palette (Cmd+K) */}
      {commandOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#0C1116]/35 px-4 pt-[12vh]"
          onClick={() => setCommandOpen(false)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-lg border border-[#D5D9DF] bg-white shadow-[0_24px_48px_-12px_rgba(12,17,22,0.2)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 border-b border-[#E6E8EC] px-4 py-3">
              <Search className="h-4 w-4 text-[#7F8895]" />
              <input
                autoFocus
                type="text"
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Jump to page, transaction ID, or customer..."
                className="w-full bg-transparent text-[13.5px] text-[#0C1116] placeholder:text-[#7F8895] focus:outline-none"
              />
              <kbd className="rounded border border-[#E6E8EC] bg-[#F7F8F9] px-1.5 py-0.5 font-mono text-[10.5px] text-[#7F8895]">
                ESC
              </kbd>
            </div>
            <div className="max-h-[60vh] overflow-y-auto p-2 space-y-2">
              <div>
                <p className="px-2.5 py-1 text-[11px] font-medium text-[#7F8895]">Pages</p>
                {filteredCommandResults.pages.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.href}
                      type="button"
                      onClick={() => {
                        router.push(item.href);
                        setCommandOpen(false);
                        setCmdQuery("");
                      }}
                      className="flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-[13px] text-[#0C1116] hover:bg-[#F4F5F7] cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 text-[#7F8895]" />
                        <span className="font-medium">{item.label}</span>
                      </span>
                      <span className="text-[11.5px] text-[#7F8895]">{item.group}</span>
                    </button>
                  );
                })}
              </div>

              {filteredCommandResults.txMatches.length > 0 && (
                <div>
                  <p className="px-2.5 py-1 text-[11px] font-medium text-[#7F8895]">Transactions</p>
                  {filteredCommandResults.txMatches.map((tx) => (
                    <button
                      key={tx.id}
                      type="button"
                      onClick={() => {
                        router.push("/transactions");
                        setCommandOpen(false);
                        setCmdQuery("");
                      }}
                      className="flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-[13px] hover:bg-[#F4F5F7] cursor-pointer"
                    >
                      <span>
                        <span className="font-mono font-medium text-[#0C1116]">{tx.id}</span>
                        <span className="ml-2 text-[#525B66]">{tx.customerName}</span>
                      </span>
                      <span className="font-mono font-medium text-[#0C1116] tabular-nums">
                        {formatCurrency(tx.amount)}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {filteredCommandResults.cusMatches.length > 0 && (
                <div>
                  <p className="px-2.5 py-1 text-[11px] font-medium text-[#7F8895]">Customers</p>
                  {filteredCommandResults.cusMatches.map((cus) => (
                    <button
                      key={cus.id}
                      type="button"
                      onClick={() => {
                        router.push("/customers");
                        setCommandOpen(false);
                        setCmdQuery("");
                      }}
                      className="flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-[13px] hover:bg-[#F4F5F7] cursor-pointer"
                    >
                      <span className="font-medium text-[#0C1116]">{cus.name}</span>
                      <span className="text-[12px] text-[#7F8895]">{cus.company}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Subtle Toast Notifications */}
      <div className="fixed bottom-16 lg:bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cn(
              "pointer-events-auto flex items-center gap-2 rounded-md border px-3.5 py-2 text-[12.5px] font-medium shadow-md",
              t.tone === "success" && "border-[#B9E2CC] bg-[#EDF8F2] text-[#0E7A48]",
              t.tone === "warning" && "border-[#F3D19C] bg-[#FEF6E7] text-[#9A5504]",
              (!t.tone || t.tone === "default") && "border-[#1E2530] bg-[#0C1116] text-white"
            )}
          >
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
