import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { MERCHANT_TELEGRAM } from "@/lib/merchant/support-channel";
import { getPublishedBrand } from "@/lib/admin/store";
import { PaystraxBrandLockup } from "./BrandSignature";

export function PublicGuide({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: string;
  sections: { title: string; text: string }[];
}) {
  const brand = getPublishedBrand();
  return (
    <div className="paystrax flex min-h-screen flex-col">
      <a
        href="#guide-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-foreground focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-background"
      >
        Skip to main content
      </a>
      <header className="border-b border-border bg-background">
        <nav
          aria-label="Guide navigation"
          className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3.5 sm:px-5"
        >
          <Link className="inline-flex min-w-0 items-center" href="/">
            <PaystraxBrandLockup
              brand={brand}
              surface="light"
              size="md"
              wordmarkClassName="truncate max-w-[140px] sm:max-w-none"
            />
          </Link>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3 text-sm">
            <Link
              className="inline-flex min-h-10 items-center rounded-full px-2.5 font-medium underline underline-offset-4 hover:text-muted-foreground"
              href="/login"
            >
              Log in
            </Link>
            <Link
              className="inline-flex min-h-10 items-center rounded-full bg-foreground px-3.5 font-medium text-background transition hover:bg-foreground/90"
              href="/register"
            >
              Sign up
            </Link>
          </div>
        </nav>
      </header>

      <main id="guide-content" className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-5 md:py-14">
        <Link
          className="inline-flex min-h-9 items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          href="/"
        >
          <ArrowLeft size={15} aria-hidden="true" /> Back to overview
        </Link>
        <h1 className="mt-6 max-w-3xl font-display text-4xl leading-[1.08] tracking-tight sm:text-5xl md:text-6xl">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          {intro}
        </p>
        <div className="mt-8 divide-y divide-border border-y border-border">
          {sections.map((section) => (
            <section
              key={section.title}
              className="grid gap-3 py-6 md:grid-cols-[1fr_2fr] md:gap-8"
            >
              <h2 className="font-display text-2xl">
                {section.title}
              </h2>
              <p className="max-w-prose leading-relaxed text-muted-foreground">{section.text}</p>
            </section>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a
            href={MERCHANT_TELEGRAM}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-sm font-medium text-background transition hover:bg-foreground/90"
          >
            Contact support on Telegram <ArrowUpRight size={15} aria-hidden="true" />
          </a>
          <Link
            href="/register"
            className="inline-flex min-h-11 items-center rounded-full border border-border bg-background px-4 py-2.5 text-sm font-medium transition hover:bg-secondary"
          >
            Create merchant account
          </Link>
        </div>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-muted-foreground sm:px-5">
          <span>
            © {new Date().getFullYear()} {brand.legalName || brand.name}
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/" className="underline underline-offset-4 hover:text-foreground">
              Overview
            </Link>
            <Link
              href="/merchant-review"
              className="underline underline-offset-4 hover:text-foreground"
            >
              Merchant review guide
            </Link>
            <Link
              href="/privacy"
              className="underline underline-offset-4 hover:text-foreground"
            >
              Information handling
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
