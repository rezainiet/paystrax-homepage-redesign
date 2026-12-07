"use client";

import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, CalendarDays, ChevronDown, CreditCard, Menu,
  Rocket, Search, Wallet, X,
} from "lucide-react";
import magazine from "./assets/magazine.webp";
import styles from "./preview.module.css";

const DialogOpenContext = createContext<() => void>(() => {});

export function PreviewActions({ children, contactUrl }: { children: ReactNode; contactUrl: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  function openDialog() {
    dialog.current?.showModal();
  }

  return (
    <DialogOpenContext.Provider value={openDialog}>
      {children}
      <dialog ref={dialog} className={styles.dialog} aria-labelledby="preview-dialog-title">
        <button className={styles.closeDialog} aria-label="Close dialog" onClick={() => dialog.current?.close()}>
          <X size={20} aria-hidden="true" />
        </button>
        <h2 id="preview-dialog-title">Contact sales</h2>
        <p>For information about PayStrax, visit the sales contact page.</p>
        <a className={styles.primaryButton} href={contactUrl}>Visit sales contact <ArrowUpRight size={16} aria-hidden="true" /></a>
      </dialog>
    </DialogOpenContext.Provider>
  );
}

export function BrandLogo({ src, alt = "Company logo" }: { src?: string; alt?: string }) {
  if (!src) return <span className={styles.brandSlot} aria-hidden="true" />;

  return (
    <Link className={styles.brandSlot} href="/financial-preview">
      <Image src={src} alt={alt} width={120} height={34} unoptimized />
    </Link>
  );
}

export function Navbar() {
  const openDialog = useContext(DialogOpenContext);
  const [expanded, setExpanded] = useState(false);
  const dismiss = () => setExpanded(false);

  function showSales() {
    dismiss();
    openDialog();
  }

  return (
    <header className={styles.header}>
      <a className={styles.skipLink} href="#financial-main">Skip to content</a>
      <div className={styles.navbar} onKeyDown={(event) => {
        if (event.key === "Escape" && expanded) {
          dismiss();
          event.currentTarget.querySelector<HTMLButtonElement>(`button.${styles.mobileToggle}`)?.focus();
        }
      }}>
        <BrandLogo />
        <button className={styles.mobileToggle} aria-label={expanded ? "Close menu" : "Open menu"}
          aria-controls="financial-nav" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? <X size={23} aria-hidden="true" /> : <Menu size={23} aria-hidden="true" />}
        </button>
        <nav id="financial-nav" aria-label="Main navigation" data-expanded={expanded}>
          <div className={styles.navLinks}>
            <a href="#products" onClick={dismiss}>Products</a>
            <a href="#payment-methods" onClick={dismiss}>Solutions</a>
            <a href="https://pay-strax.com/developers/" onClick={dismiss}>Developers</a>
            <a href="#journal" onClick={dismiss}>Resources</a>
            <a href="https://pay-strax.com/pricing/" onClick={dismiss}>Pricing</a>
          </div>
          <div className={styles.navActions}>
            <button onClick={showSales}>Contact sales <ArrowUpRight size={13} aria-hidden="true" /></button>
            <Link className={styles.signIn} href="/login" onClick={dismiss}>Sign in <ArrowRight size={14} aria-hidden="true" /></Link>
          </div>
        </nav>
      </div>
    </header>
  );
}

export function HeroContent() {
  const openDialog = useContext(DialogOpenContext);

  return (
    <div className={styles.heroCopy}>
      <h1 id="financial-headline">
        <span>Financial</span>{" "}<span className={styles.spectrumText}>infrastructure</span>{" "}<span>for the internet</span>
      </h1>
      <p>Millions of companies of all sizes—from startups to Fortune 500s—use Stripe’s software and APIs to accept payments, send payouts, and manage their businesses online.</p>
      <div className={styles.heroActions}>
        <a className={styles.primaryButton} href="#demo-checkout">Start now <ArrowRight size={16} aria-hidden="true" /></a>
        <button className={styles.secondaryButton} onClick={openDialog}>
          Contact sales <ArrowUpRight size={15} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

const postalCodes = { "United States": "10001", Canada: "M5V 2T6", "United Kingdom": "SW1A 1AA" } as const;
type Country = keyof typeof postalCodes;

export function CheckoutPreview() {
  const [filled, setFilled] = useState(false);
  const [country, setCountry] = useState<Country>("United States");
  const [paidWith, setPaidWith] = useState<"card" | "wallet" | null>(null);

  function reset() {
    setPaidWith(null);
    setFilled(false);
    setCountry("United States");
  }

  return (
    <section id="demo-checkout" tabIndex={-1} className={styles.checkout} aria-labelledby="checkout-title">
      <div className={styles.checkoutTop}>
        <span id="checkout-title">Checkout</span>
        <span className={styles.demoLabel}>Demo</span>
      </div>
      <div className={styles.item}>
        <Image src={magazine} alt="Increment Magazine cover" width={48} height={62} unoptimized />
        <div><h2>Increment Magazine</h2><p><strong>$14.00</strong> per quarter</p></div>
      </div>
      {paidWith ? (
        <div className={styles.receipt} role="status">
          <h3>Demo payment complete</h3>
          <p>$14.00 simulated by {paidWith === "wallet" ? "wallet" : "sample card"}. No money moved.</p>
          <button className={styles.payButton} onClick={reset}>Reset checkout</button>
        </div>
      ) : (
        <>
          <button className={styles.walletButton} onClick={() => setPaidWith("wallet")}>
            <Wallet size={15} aria-hidden="true" /> Pay with demo wallet
          </button>
          <div className={styles.divider}>Or pay with card</div>
          <form className={styles.checkoutForm} onSubmit={(event) => {
            event.preventDefault();
            if (filled) setPaidWith("card");
            else setFilled(true);
          }}>
            <div className={styles.field}>
              <label htmlFor="demo-email">Email</label>
              <input id="demo-email" placeholder="Email address" value={filled ? "shopper@example.test" : ""} readOnly />
            </div>
            <fieldset className={styles.field}>
              <legend>Card information</legend>
              <div className={styles.cardFields}>
                <div className={styles.cardNumber}>
                  <input aria-label="Sample card number" placeholder="Card number" value={filled ? "4242 4242 4242 4242" : ""} readOnly />
                  <CreditCard size={15} aria-hidden="true" />
                </div>
                <div className={styles.fieldPair}>
                  <input aria-label="Sample expiry date" placeholder="MM / YY" value={filled ? "12 / 39" : ""} readOnly />
                  <input aria-label="Sample security code" placeholder="CVC" value={filled ? "123" : ""} readOnly />
                </div>
              </div>
            </fieldset>
            <div className={styles.field}>
              <label htmlFor="demo-country">Country or region</label>
              <div className={styles.cardFields}>
                <div className={styles.countrySelect}>
                  <select id="demo-country" value={country} onChange={(event) => setCountry(event.target.value as Country)}>
                    {Object.keys(postalCodes).map((label) => <option key={label}>{label}</option>)}
                  </select>
                  <ChevronDown size={13} aria-hidden="true" />
                </div>
                <input aria-label="Sample postal code" placeholder={country === "United States" ? "ZIP" : "Postal code"}
                  value={filled ? postalCodes[country] : ""} readOnly />
              </div>
            </div>
            <button type="submit" className={styles.payButton}>{filled ? "Pay $14.00" : "Use sample card"}</button>
          </form>
        </>
      )}
    </section>
  );
}

const reportPeriods = {
  "Last 4 weeks": { total: "$4,542,345.45", change: "+4.6%", net: "$4,182,321.09", from: "Jul 18", to: "Aug 18" },
  "Last 7 days": { total: "$1,032,871.20", change: "+2.1%", net: "$950,241.63", from: "Aug 12", to: "Aug 18" },
} as const;
type Period = keyof typeof reportPeriods;

function TrendChart() {
  const path = "M0 79 C26 78 44 61 73 62 S104 77 135 60 S177 35 201 45 S240 55 266 38 S307 47 331 25 S374 33 400 11";

  return (
    <svg className={styles.trendChart} viewBox="0 0 400 100" role="img" aria-label="Today's gross volume trends upward" preserveAspectRatio="none">
      <defs>
        <linearGradient id="report-area-fill" x1="0" x2="0" y1="0" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor="#8d62ea" stopOpacity=".35" /><stop offset="1" stopColor="#8d62ea" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M0 10H400 M0 36H400 M0 62H400 M0 88H400" fill="none" stroke="#e9e5f0" />
      <path d={`${path} L400 100 H0 Z`} fill="url(#report-area-fill)" />
      <path d="M0 84 C36 83 45 78 78 79 S127 64 161 66 S204 72 240 57 S285 53 313 49 S366 41 400 38"
        fill="none" stroke="#bdafda" strokeWidth="1.3" vectorEffect="non-scaling-stroke" />
      <path d={path} fill="none" stroke="#653acc" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function DashboardPreview() {
  const [period, setPeriod] = useState<Period>("Last 4 weeks");
  const [query, setQuery] = useState("");
  const results = ["Today", "Reports summary"].filter((name) => name.toLowerCase().includes(query.trim().toLowerCase()));
  const report = reportPeriods[period];

  return (
    <section className={styles.dashboard} aria-labelledby="dashboard-title">
      <div className={styles.dashboardHeader}>
        <h2 id="dashboard-title"><span><Rocket size={15} aria-hidden="true" /></span> Rocket Rides</h2>
        <div className={styles.dashboardSearch}>
          <Search size={15} aria-hidden="true" />
          <input type="search" aria-label="Search demo dashboard" placeholder="Search" value={query} onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => { if (event.key === "Escape") setQuery(""); }} />
          {query.trim() && (
            <ul className={styles.searchResults} aria-label="Search results">
              {results.length ? results.map((name) => (
                <li key={name}><a href={name === "Today" ? "#dashboard-today" : "#dashboard-reports"} onClick={() => setQuery("")}>{name}</a></li>
              )) : <li>No reports found</li>}
            </ul>
          )}
        </div>
      </div>
      <div className={styles.dashboardBody}>
        <section id="dashboard-today" className={styles.today} tabIndex={-1} aria-labelledby="dashboard-today-title">
          <div className={styles.dashSectionHeading}>
            <h3 id="dashboard-today-title">Today</h3>
            <span><CalendarDays size={13} aria-hidden="true" /> August 18</span>
          </div>
          <div className={styles.stats}>
            <div><p>Gross volume</p><strong>$3,528,198.72</strong><small>1:00 PM</small></div>
            <div><p>Previous period</p><strong>$2,931,556.34</strong><small>1:00 PM</small></div>
          </div>
          <TrendChart />
          <div className={styles.chartDates}><span>12:00 AM</span><span>6:00 AM</span><span>12:00 PM</span></div>
        </section>
        <section id="dashboard-reports" className={styles.reports} tabIndex={-1} aria-labelledby="dashboard-reports-title">
          <div className={styles.dashSectionHeading}>
            <h3 id="dashboard-reports-title">Reports summary</h3>
            <div className={styles.periodSelect}>
              <select aria-label="Report period" value={period} onChange={(event) => setPeriod(event.target.value as Period)}>
                {Object.keys(reportPeriods).map((label) => <option key={label}>{label}</option>)}
              </select>
              <ChevronDown size={11} aria-hidden="true" />
            </div>
          </div>
          <div className={styles.reportMetrics}>
            <div><p>Gross volume <span>{report.change}</span></p><strong>{report.total}</strong></div>
            <div><p>Net volume</p><strong>{report.net}</strong></div>
          </div>
          <svg className={styles.sparkline} viewBox="0 0 320 26" preserveAspectRatio="none" aria-hidden="true">
            <path d={period === "Last 7 days" ? "M0 20 L30 15 55 18 80 11 105 13 128 18 154 8 176 14 201 12 223 8 247 14 275 9 302 12 320 4" : "M0 13 L30 20 55 18 80 22 105 16 128 21 154 20 176 12 201 18 223 10 247 14 275 6 302 8 320 2"} />
          </svg>
          <div className={styles.chartDates}><span>{report.from}</span><span>{report.to}</span></div>
        </section>
      </div>
    </section>
  );
}
