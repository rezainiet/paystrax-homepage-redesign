"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck, User } from "lucide-react";
import { BRAND } from "@/config/brand";
import { AUTH_CONFIG, isBackendConfigured, resolveReturnDestination } from "@/config/auth";

type AuthMode = "login" | "register";

export function PaystraxAuthView({ initialMode = "login" }: { initialMode?: AuthMode }) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const backendReady = isBackendConfigured();

  const validate = (): string | null => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      return "Enter a valid work email address.";
    }
    if (mode === "register") {
      if (company.trim().length < 2) {
        return "Enter your company or merchant name.";
      }
      if (password.length < 14 || password.length > 256) {
        return "Password must be between 14 and 256 characters.";
      }
    } else if (!password) {
      return "Enter your password.";
    }
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    if (!backendReady) {
      setError(
        "Real authentication is pending backend configuration (NEXT_PUBLIC_PAYSTRAX_API_URL is not set in this local static preview)."
      );
      return;
    }

    setLoading(true);
    try {
      const endpoint =
        mode === "login"
          ? `${AUTH_CONFIG.apiBaseUrl}${AUTH_CONFIG.routes.login}`
          : `${AUTH_CONFIG.apiBaseUrl}${AUTH_CONFIG.routes.register}`;
      const payload =
        mode === "login"
          ? { email: email.trim().toLowerCase(), password }
          : { company: company.trim(), email: email.trim().toLowerCase(), password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(
          data.error || data.message || "Authentication failed. Please check your credentials."
        );
        return;
      }

      if (mode === "register") {
        if (data.authenticated) {
          window.location.assign(AUTH_CONFIG.verifyEmailPath);
          return;
        }
        setNotice(
          data.message || "If you already have an account, sign in or reset your password."
        );
        return;
      }

      // Check /api/merchant/me to route verified merchants to their validated destination (default /dashboard) and unverified to /verify-email
      const rawNext = new URLSearchParams(window.location.search).get("next");
      const destination = resolveReturnDestination(rawNext, window.location.origin);
      const meRes = await fetch(`${AUTH_CONFIG.apiBaseUrl}${AUTH_CONFIG.routes.me}`, {
        credentials: "include",
      });
      if (meRes.ok) {
        const me = await meRes.json();
        if (me?.merchant && !me.merchant.emailVerified) {
          window.location.assign(AUTH_CONFIG.verifyEmailPath);
          return;
        }
      }
      window.location.assign(destination);
    } catch {
      setError("Unable to reach the Paystrax authentication server. Please try again.");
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
          <a href="/" className="pa-back-link">
            Back to home
          </a>
        </div>

        <main className="pa-card">
          <div role="tablist" aria-label="Authentication mode" className="pa-tabs">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              className="pa-tab"
              onClick={() => {
                setMode("login");
                setError(null);
                setNotice(null);
              }}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "register"}
              className="pa-tab"
              onClick={() => {
                setMode("register");
                setError(null);
                setNotice(null);
              }}
            >
              Create account
            </button>
          </div>

          <p className="pa-auth-kicker">
            MERCHANT PORTAL <span aria-hidden="true">/</span> SECURE ACCESS
          </p>
          <h1 className="pa-title">
            {mode === "login" ? `Sign in to ${BRAND.name}` : `Create a ${BRAND.name} account`}
          </h1>
          <p className="pa-subtitle">
            {mode === "login"
              ? "Access your Merchant Dashboard, routing setup, and settlements."
              : "Use the work email from your approved merchant application."}
          </p>

          {!backendReady && (
            <div role="status" className="pa-banner pa-banner-info">
              <strong>Backend pending:</strong> Configure <code>NEXT_PUBLIC_PAYSTRAX_API_URL</code>{" "}
              to enable live sign-in and dashboard redirect.
            </div>
          )}

          {error && (
            <div role="alert" className="pa-banner pa-banner-error">
              {error}
            </div>
          )}

          {notice && (
            <div role="status" className="pa-banner pa-banner-success">
              {notice}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="pa-form">
            {mode === "register" && (
              <div>
                <label htmlFor="auth-business" className="pa-label">
                  Company / merchant name
                </label>
                <div className="pa-input-wrap">
                  <span className="pa-input-icon" aria-hidden="true">
                    <User size={16} />
                  </span>
                  <input
                    id="auth-business"
                    type="text"
                    required
                    autoComplete="organization"
                    placeholder="Acme Commerce Ltd"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="pa-input"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="pa-label">
                Work email
              </label>
              <div className="pa-input-wrap">
                <span className="pa-input-icon" aria-hidden="true">
                  <Mail size={16} />
                </span>
                <input
                  id="auth-email"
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

            <div>
              <div className="pa-field-head">
                <label htmlFor="auth-password" className="pa-label">
                  Password
                </label>
                {mode === "login" && (
                  <a href="/app/forgot-password/" className="pa-inline-link">
                    Forgot password?
                  </a>
                )}
              </div>
              <div className="pa-input-wrap">
                <span className="pa-input-icon" aria-hidden="true">
                  <Lock size={16} />
                </span>
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  placeholder={mode === "register" ? "Minimum 14 characters" : "Your password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pa-input pa-input-pw"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="pa-pw-toggle"
                >
                  {showPassword ? (
                    <EyeOff size={16} aria-hidden="true" />
                  ) : (
                    <Eye size={16} aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="pa-btn-primary">
              <span>
                {loading ? "Submitting..." : mode === "login" ? "Sign in" : "Create account"}
              </span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </form>
        </main>

        <p className="pa-security-note">
          <ShieldCheck size={14} color="#059669" aria-hidden="true" />
          <span>
            Encrypted session · Merchant access &amp; API permissions enforced server-side
          </span>
        </p>
      </div>

      <footer className="pa-auth-footer">
        © 2026 {BRAND.copyrightOwner}. {BRAND.operatorNotice}
      </footer>
    </div>
  );
}
