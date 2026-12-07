"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Mail } from "lucide-react";
import { BRAND } from "@/config/brand";
import { AUTH_CONFIG, isBackendConfigured, resolveReturnDestination } from "@/config/auth";
import { AuthCard } from "./AuthCard";
import { AuthInput, AuthPassword } from "./AuthInput";

export function PaystraxAuthView() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const backendReady = isBackendConfigured();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")).trim().toLowerCase();
    const password = String(form.get("password"));
    setError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password) {
      setError("Enter a valid work email address and your password.");
      return;
    }
    if (!backendReady) {
      setError("Sign-in is unavailable in this preview.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${AUTH_CONFIG.apiBaseUrl}${AUTH_CONFIG.routes.login}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        setError(data.error || data.message || "Authentication failed. Please check your credentials.");
        return;
      }

      const rawNext = new URLSearchParams(window.location.search).get("next");
      const destination = resolveReturnDestination(rawNext, window.location.origin);
      const session = await fetch(`${AUTH_CONFIG.apiBaseUrl}${AUTH_CONFIG.routes.me}`, { credentials: "include" });
      if (session.ok) {
        const { merchant } = await session.json();
        if (merchant && !merchant.emailVerified) {
          window.location.assign(AUTH_CONFIG.verifyEmailPath);
          return;
        }
      }
      window.location.assign(destination);
    } catch {
      setError("Unable to reach the PayStrax authentication server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard current="login">
      <h1 className="pa-title">Sign in to {BRAND.name}</h1>
      <p className="pa-subtitle">Access your Merchant Dashboard, routing setup, and settlements.</p>
      {error && <div role="alert" className="pa-banner pa-banner-error">{error}</div>}
      <form onSubmit={handleSubmit} noValidate className="pa-form">
        <AuthInput id="auth-email" name="email" label="Work email" icon={<Mail size={16} />} type="email" required autoComplete="email" placeholder="you@company.com" />
        <AuthPassword
          id="auth-password"
          label="Password"
          labelAction={<a href="/app/forgot-password/" className="pa-inline-link">Forgot password?</a>}
        />
        <button type="submit" disabled={loading} className="pa-btn-primary">
          <span>{loading ? "Signing in…" : "Sign in"}</span>
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </form>
    </AuthCard>
  );
}
