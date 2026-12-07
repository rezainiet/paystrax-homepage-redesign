import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { applicationReceipt } from "@/lib/admin/applications";
import { MERCHANT_TELEGRAM } from "@/lib/merchant/support-channel";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Merchant application submitted",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function ApplicationSubmitted({ params }: { params: Promise<{ reference: string }> }) {
  const reference = applicationReceipt((await params).reference);
  if (!reference) notFound();

  return (
    <main className="paystrax grid min-h-dvh place-items-center px-6 py-12">
      <section className="w-full max-w-xl rounded-2xl border border-border bg-background p-6 sm:p-10">
        <h1 className="font-display text-3xl sm:text-4xl">Merchant application submitted</h1>
        <p className="mt-4 text-muted-foreground">We received your application. Sign in with the work email you used and verify it to track your application in the merchant dashboard.</p>
        <p className="mt-4 break-all text-sm">Application reference <strong>{reference}</strong></p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <a href={MERCHANT_TELEGRAM} target="_blank" rel="noopener noreferrer" className="rounded-full bg-foreground px-5 py-3 text-sm font-medium text-background">Contact support on Telegram</a>
          <Link href="/" className="text-sm underline underline-offset-4">Back to homepage</Link>
        </div>
      </section>
    </main>
  );
}
