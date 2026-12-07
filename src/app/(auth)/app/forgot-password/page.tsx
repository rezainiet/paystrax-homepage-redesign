"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, Mail } from "lucide-react";
import { BRAND } from "@/config/brand";
import { AUTH_CONFIG, isBackendConfigured } from "@/config/auth";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const backendReady = isBackendConfigured();

  useEffect(() => {
    document.title = `Reset your password · ${BRAND.name}`;
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatus(null);

    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError("Enter a valid business email address.");
      return;
    }

    if (!backendReady) {
      setError(
        "Password reset is pending backend configuration (NEXT_PUBLIC_PAYSTRAX_API_URL is not set)."
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        `${AUTH_CONFIG.apiBaseUrl}${AUTH_CONFIG.routes.forgotPassword}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: trimmed }),
        }
      );
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || data.message || "Unable to send password reset email.");
        return;
      }
      setStatus(
        `If ${trimmed} is registered with ${BRAND.name}, check your inbox and spam folder for the reset link.`
      );
    } catch {
      setError("Unable to reach the PayStrax authentication server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pa-shell pa-auth-page">
      <div className="pa-auth-wrap">
        <div className="pa-auth-top">
          <a href="/" className="pa-wordmark">
            <span className="pa-brand-symbol" aria-hidden="true">
              {BRAND.mark}
            </span>
            <span>
              {BRAND.wordmarkLead}
              <span className="pa-wordmark-accent">{BRAND.wordmarkAccent}</span>
            </span>
          </a>
        </div>

        <main className="pa-card">
          <h1 className="pa-title">Reset your password</h1>
          <p className="pa-subtitle">
            Enter the email address associated with your {BRAND.name} merchant account.
          </p>

          {!backendReady && (
            <div role="status" className="pa-banner pa-banner-info">
              <strong>Backend pending:</strong> Configure{" "}
              <code>NEXT_PUBLIC_PAYSTRAX_API_URL</code> to enable live password reset emails.
            </div>
          )}

          {error && (
            <div role="alert" className="pa-banner pa-banner-error">
              {error}
            </div>
          )}

          {status && (
            <div role="status" className="pa-banner pa-banner-success">
              {status}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="pa-form">
            <div>
              <label htmlFor="recovery-email" className="pa-label">
                Work email
              </label>
              <div className="pa-input-wrap">
                <span className="pa-input-icon" aria-hidden="true">
                  <Mail size={16} />
                </span>
                <input
                  id="recovery-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pa-input"
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="pa-btn-primary">
              {loading ? "Sending..." : "Send reset link"}
            </button>
          </form>

          <a
            href="/app/login/"
            className="pa-inline-link"
            style={{ display: "inline-flex", alignItems: "center", gap: 6, marginTop: 18 }}
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Back to sign in</span>
          </a>
        </main>
      </div>

      <footer className="pa-auth-footer">
        © 2026 {BRAND.copyrightOwner}. {BRAND.operatorNotice}
      </footer>
    </div>
  );
}
