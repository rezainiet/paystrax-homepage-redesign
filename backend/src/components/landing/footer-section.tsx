import Link from "next/link";
import { MERCHANT_TELEGRAM } from "@/lib/merchant/support-channel";

export function FooterSection({ name }: { name: string }) {
  return (
    <footer className="mh-footer">
      <div className="mh-wrap mh-footer-inner">
        <Link className="mh-footer-name" href="/">{name}</Link>
        <nav aria-label="Footer">
          <a href="#features">Platform</a>
          <a href="#how-it-works">How it works</a>
          <Link href="/merchant-review">Merchant review guide</Link>
          <Link href="/privacy">Privacy</Link>
          <a href={MERCHANT_TELEGRAM}>Telegram support</a>
        </nav>
      </div>
    </footer>
  );
}
