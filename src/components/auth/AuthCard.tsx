import type { ReactNode } from "react";
import { ShieldCheck } from "lucide-react";
import { AUTH_CONFIG } from "@/config/auth";
import { BRAND } from "@/config/brand";
import { BrandWordmark } from "@/components/BrandWordmark";

export function AuthCard({ current, children }: { current: "login" | "apply"; children: ReactNode }) {
  return (
    <div className="pa-shell pa-auth-page">
      <div className="pa-auth-wrap">
        <div className="pa-auth-top">
          <a href="/" className="pa-wordmark" aria-label={`${BRAND.name} home`}>
            <span className="pa-brand-symbol" aria-hidden="true">{BRAND.mark}</span>
            <BrandWordmark />
          </a>
          <a href="/" className="pa-back-link">Back to home</a>
        </div>

        <main className="pa-card">
          <nav className="pa-tabs" aria-label="Merchant account">
            <a href={AUTH_CONFIG.loginPath} className="pa-tab" aria-current={current === "login" ? "page" : undefined}>Sign in</a>
            <a href={AUTH_CONFIG.applyPath} className="pa-tab" aria-current={current === "apply" ? "page" : undefined}>Create account</a>
          </nav>
          <p className="pa-auth-kicker">MERCHANT PORTAL <span aria-hidden="true">/</span> SECURE ACCESS</p>
          {children}
        </main>

        <p className="pa-security-note">
          <ShieldCheck size={14} color="#059669" aria-hidden="true" />
          <span>Encrypted session · Merchant access &amp; API permissions enforced server-side</span>
        </p>
      </div>
      <footer className="pa-auth-footer">© 2026 {BRAND.copyrightOwner}. {BRAND.operatorNotice}</footer>
    </div>
  );
}
