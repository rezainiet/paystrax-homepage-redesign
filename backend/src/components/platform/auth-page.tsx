"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Eye, EyeOff } from "lucide-react";
import { merchantRequest } from "./merchant-request";

const copy = {
  login: { eyebrow: "WELCOME BACK", title: "Good to see you again.", description: "Sign in to your PayStrax workspace.", button: "Continue to dashboard" },
  register: { eyebrow: "GET STARTED", title: "Create your merchant account.", description: "Use the work email from your approved merchant application.", button: "Create account" },
  "verify-email": { eyebrow: "EMAIL VERIFICATION", title: "Check your inbox.", description: "Enter the six-digit code sent to your work email.", button: "Verify email" },
  "forgot-password": { eyebrow: "ACCOUNT RECOVERY", title: "Reset your password.", description: "Enter your work email to request a reset link.", button: "Send reset link" },
  "reset-password": { eyebrow: "ACCOUNT RECOVERY", title: "A fresh start.", description: "Choose a new password for your account.", button: "Reset password" },
};

type Props = {
  flow: keyof typeof copy;
  destination?: string;
  email?: string;
  token?: string;
  accountMismatch?: boolean;
};

export function AuthPage({ flow, destination = "/dashboard", email, token, accountMismatch }: Props) {
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState<{ text: string; error?: boolean }>();
  const [showPassword, setShowPassword] = useState(false);
  const [complete, setComplete] = useState(false);
  const { eyebrow, title, description, button } = copy[flow];
  const needsEmail = flow === "login" || flow === "register" || flow === "forgot-password";
  const needsPassword = flow === "login" || flow === "register" || flow === "reset-password";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields: Record<string, unknown> = Object.fromEntries(new FormData(event.currentTarget));
    if (flow === "reset-password" && fields.password !== fields.confirm) {
      setStatus({ text: "Passwords do not match.", error: true });
      return;
    }
    delete fields.confirm;
    if (flow === "reset-password") fields.token = token;
    if (flow === "verify-email") fields.email = email;

    setStatus(undefined);
    setPending(true);
    try {
      const result = await merchantRequest(flow, fields);
      if (flow === "login") {
        window.location.assign(destination);
        return;
      }
      if (flow === "register" && result.authenticated) {
        window.location.assign("/verify-email");
        return;
      }
      if (flow === "verify-email") {
        window.location.assign("/dashboard");
        return;
      }
      setStatus({ text: result.message || "" });
      setComplete(flow === "reset-password");
    } catch (error) {
      setStatus({ text: error instanceof Error ? error.message : "Please try again.", error: true });
    } finally {
      setPending(false);
    }
  }

  async function switchAccount() {
    setPending(true);
    setStatus(undefined);
    try {
      await merchantRequest("logout", {});
      window.location.assign("/app/login/");
    } catch (error) {
      setStatus({ text: error instanceof Error ? error.message : "Please try again.", error: true });
      setPending(false);
    }
  }

  async function resend() {
    setPending(true);
    setStatus(undefined);
    try {
      const result = await merchantRequest("resend-verification", { email });
      setStatus({ text: result.message || "" });
    } catch (error) {
      setStatus({ text: error instanceof Error ? error.message : "Please try again.", error: true });
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="pa-shell pa-auth-page">
      <div className="pa-auth-wrap">
        <div className="pa-auth-top">
          <Link href="/" className="pa-wordmark" aria-label="PayStrax home">
            <span className="pa-brand-symbol" aria-hidden="true">P</span>
            <span>PAY<span className="pa-wordmark-accent">STRAX</span></span>
          </Link>
          <Link href="/" className="pa-back-link"><ArrowLeft size={14} aria-hidden="true" /> Back to website</Link>
        </div>
        <div className="pa-card">
          <p className="pa-eyebrow">{eyebrow}</p>
          <h1 className="pa-title">{title}</h1>
          <p className="pa-subtitle">{description}</p>
          {accountMismatch ? <p className="pa-banner pa-banner-error" role="alert">This code is for a different account. Sign in with the email that received the code.</p>
          : flow === "reset-password" && !token ? <Link href="/app/forgot-password/" className="pa-inline-link">Request a new reset link</Link>
          : !complete && <form onSubmit={submit} className="pa-form">
            {flow === "register" && <label className="pa-label">Business name<input className="pa-input pa-input-plain" name="company" autoComplete="organization" maxLength={120} required /></label>}
            {needsEmail && <label className="pa-label">Work email<input className="pa-input pa-input-plain" name="email" type="email" autoComplete={flow === "login" ? "username" : "email"} maxLength={254} required /></label>}
            {needsPassword && <div className="pa-label">
              <label htmlFor="password">{flow === "reset-password" ? "New password" : "Password"}</label>
              <div className="pa-input-wrap">
                <input className="pa-input pa-input-plain" id="password" name="password" type={showPassword ? "text" : "password"} autoComplete={flow === "login" ? "current-password" : "new-password"} minLength={flow === "login" ? undefined : 14} maxLength={256} required />
                <button type="button" className="pa-input-action" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button>
              </div>
              {flow === "login" && <Link href="/app/forgot-password/" className="pa-inline-link">Forgot password?</Link>}
              {flow !== "login" && <small>Use at least 14 characters.</small>}
            </div>}
            {flow === "reset-password" && <label className="pa-label">Confirm password<input className="pa-input pa-input-plain" name="confirm" type="password" autoComplete="new-password" minLength={14} maxLength={256} required /></label>}
            {flow === "verify-email" && <label className="pa-label">Verification code<input className="pa-input pa-input-plain" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} aria-describedby="verification-email" required /><small id="verification-email" className="break-all">{email}</small></label>}
            <button type="submit" disabled={pending} className="pa-btn-primary">{button}<ArrowRight size={16} aria-hidden="true" /></button>
            {flow === "verify-email" && <button type="button" disabled={pending} onClick={resend} className="pa-btn-text">Resend verification code</button>}
          </form>}
          {flow === "verify-email" && <button type="button" disabled={pending} onClick={switchAccount} className="pa-btn-text">Sign in with a different email</button>}
          {status?.text && <p role={status.error ? "alert" : "status"} className={`pa-banner ${status.error ? "pa-banner-error" : "pa-banner-success"}`}>{status.text}</p>}
          {flow !== "verify-email" && <p className="pa-subtitle">
            {flow === "login" ? <>New to PayStrax? <Link className="pa-inline-link" href="/app/apply/">Apply as a merchant</Link></> : <>Already have an account? <Link className="pa-inline-link" href="/app/login/">Sign in</Link></>}
          </p>}
        </div>
        <footer className="pa-footer"><Link href="/privacy">Privacy</Link></footer>
      </div>
    </main>
  );
}
