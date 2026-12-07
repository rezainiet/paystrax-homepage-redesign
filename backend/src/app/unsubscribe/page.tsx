import Link from "next/link";
import { verifyUnsubscribeToken } from "@/lib/admin/contacts-store.mjs";
import { getPublishedBrand } from "@/lib/admin/store";
import { PaystraxBrandLockup } from "@/components/marketing/BrandSignature";
import { UnsubscribeForm } from "./UnsubscribeForm";
import "../login/merchant.css";

export const metadata = { title: "Unsubscribe", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token.trim().slice(0, 256) : "";
  const verified = token ? verifyUnsubscribeToken(token) : { valid: false };
  const brand = getPublishedBrand();

  return (
    <main className="merchant-entry">
      <aside className="merchant-cover">
        <Link href="/" className="merchant-wordmark">
          <PaystraxBrandLockup brand={brand} surface="light" size="md" />
        </Link>
        <div>
          <span className="merchant-eyebrow">Communication preferences</span>
          <h1>
            Marketing <br />
            opt-out.
          </h1>
          <p>
            Manage optional product update preferences without affecting security verification or
            password reset emails for active merchant portal accounts.
          </p>
        </div>
        <Link href="/">Return to {brand.name} ↗</Link>
      </aside>
      <section className="merchant-access">
        <div>
          <span className="merchant-eyebrow">Unsubscribe</span>
          <h2>Stop marketing emails</h2>
          {verified.valid ? (
            <>
              <p>
                Confirm below to opt out and add your record to the permanent marketing suppression
                list.
              </p>
              <UnsubscribeForm
                token={token}
                alreadyOptedOut={Boolean(verified.alreadyOptedOut)}
              />
            </>
          ) : (
            <div className="merchant-form">
              <p role="alert" className="merchant-status is-err">
                This unsubscribe link is missing or invalid. Use the unsubscribe link from a
                PayStrax product update message or contact operations support.
              </p>
              <div className="merchant-footlinks">
                <Link href="/">Return to homepage</Link>
                <Link href="/login">Merchant sign-in</Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
