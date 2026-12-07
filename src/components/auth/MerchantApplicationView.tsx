"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Briefcase, Globe, List, Mail, MessageCircle, NotebookPen, Send } from "lucide-react";
import { AUTH_CONFIG, isBackendConfigured } from "@/config/auth";
import { AuthCard } from "./AuthCard";
import { AuthInput, AuthPassword } from "./AuthInput";

const INDUSTRIES = [
  "CBD & Vape", "Nutra & Supplements", "Adult", "Gambling & Betting", "Forex & Prop Firms",
  "Crypto & Digital Products", "Retail & E-commerce", "SaaS & Cloud Services",
  "Other Complex / International Vertical",
];
const REGIONS = ["Europe", "North America", "LATAM", "Asia", "Middle East", "Africa"];

export function MerchantApplicationView() {
  const submission = useRef<{ email: string; id: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [accountExists, setAccountExists] = useState(false);
  const errorNotice = useRef<HTMLDivElement>(null);
  const industrySelect = useRef<HTMLSelectElement>(null);

  useEffect(() => {
    const industry = new URLSearchParams(window.location.search).get("industry");
    if (industry && INDUSTRIES.includes(industry) && industrySelect.current) {
      industrySelect.current.value = industry;
    }
  }, []);

  useEffect(() => {
    if (error) errorNotice.current?.focus();
  }, [error]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "").trim();
    const company = text("company");
    const email = text("email").toLowerCase();
    const telegram = text("telegram");
    const whatsapp = text("whatsapp");
    const password = String(form.get("password") ?? "");
    const website = text("website");
    const industry = text("industry");
    const regions = form.getAll("regions");
    setError(null);
    setAccountExists(false);

    if (company.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter your company name and a valid work email address.");
      return;
    }
    if (!telegram && !whatsapp) {
      setError("Enter a Telegram contact or WhatsApp number so we can reach you.");
      return;
    }
    if (password.length < 14 || password.length > 256) {
      setError("Create a password between 14 and 256 characters.");
      return;
    }
    if (!/^https:\/\/[^\s/]+(?:\/[^\s]*)?$/.test(website)) {
      setError("Enter a valid website address starting with https://.");
      return;
    }
    if (!INDUSTRIES.includes(industry) || regions.length === 0) {
      setError("Select your industry and at least one service region.");
      return;
    }
    if (!isBackendConfigured()) {
      setError("Merchant applications are unavailable in this preview.");
      return;
    }

    setLoading(true);
    try {
      if (submission.current?.email !== email) {
        submission.current = { email, id: crypto.randomUUID() };
      }
      const response = await fetch(`${AUTH_CONFIG.apiBaseUrl}${AUTH_CONFIG.routes.application}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          company, email, telegram, whatsapp, password, website, industry, regions,
          notes: text("notes"), requestId: submission.current.id, marketingOptIn: false,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.authenticated) {
        setError(data.error || "Could not submit your application. Please try again.");
        setAccountExists(response.status === 409 && /already exists/i.test(String(data.error)));
        return;
      }
      window.location.assign(AUTH_CONFIG.verifyEmailPath);
    } catch {
      setError("Unable to reach the PayStrax intake service. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard current="apply">
      <h1 className="pa-title">Apply &amp; create your account</h1>
      <p className="pa-subtitle">Submit your merchant application and verify your work email to open your dashboard.</p>
      {error && (
        <div ref={errorNotice} role="alert" tabIndex={-1} className="pa-banner pa-banner-error">
          {error}
          {accountExists && <div><a href={AUTH_CONFIG.loginPath} className="pa-inline-link">Sign in</a> · <a href="/app/forgot-password/" className="pa-inline-link">Reset your password</a></div>}
        </div>
      )}
      <form noValidate onSubmit={handleSubmit} className="pa-form pa-application-form">
        <AuthInput id="apply-company" name="company" label="Company / legal entity name" icon={<Briefcase size={16} />} required maxLength={160} autoComplete="organization" placeholder="Acme Commerce Ltd" />
        <AuthInput id="apply-email" name="email" label="Work email" icon={<Mail size={16} />} type="email" required maxLength={254} autoComplete="email" placeholder="you@company.com" />
        <fieldset className="pa-application-group" aria-describedby="apply-contact-help">
          <legend className="pa-label">Follow-up contact</legend>
          <p id="apply-contact-help" className="pa-application-hint">
            Enter at least one contact. We’ll reply by email within 48 hours. If you provide Telegram, we’ll also reply there within 8 hours.
          </p>
          <AuthInput id="apply-telegram" name="telegram" label="Telegram username or phone number" icon={<Send size={16} />} maxLength={40} autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="@username or +44 7700 900123" />
          <AuthInput id="apply-whatsapp" name="whatsapp" label="WhatsApp number" icon={<MessageCircle size={16} />} type="tel" maxLength={40} placeholder="+44 7700 900123" />
        </fieldset>
        <AuthPassword creating id="apply-password" label="Account password" aria-describedby="apply-password-help" />
        <p id="apply-password-help" className="pa-application-hint pa-password-hint">14–256 characters.</p>
        <AuthInput id="apply-website" name="website" label="Website (HTTPS)" icon={<Globe size={16} />} type="url" required maxLength={1000} autoComplete="url" placeholder="https://company.com" />
        <div>
          <label className="pa-label" htmlFor="apply-industry">Industry</label>
          <div className="pa-input-wrap">
            <span className="pa-input-icon" aria-hidden="true"><List size={16} /></span>
            <select ref={industrySelect} id="apply-industry" name="industry" className="pa-input pa-application-select" defaultValue="" required>
              <option value="" disabled>Select your industry</option>
              {INDUSTRIES.map((industry) => <option key={industry}>{industry}</option>)}
            </select>
          </div>
        </div>
        <fieldset className="pa-application-group">
          <legend className="pa-label">Service regions</legend>
          <div className="pa-region-list">
            {REGIONS.map((region) => (
              <label key={region} className="pa-region-option">
                <input type="checkbox" name="regions" value={region} defaultChecked={region === "Europe"} />
                {region}
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label className="pa-label" htmlFor="apply-notes">Notes (optional)</label>
          <div className="pa-input-wrap pa-textarea-wrap">
            <span className="pa-input-icon" aria-hidden="true"><NotebookPen size={16} /></span>
            <textarea id="apply-notes" name="notes" className="pa-input pa-application-notes" maxLength={1500} placeholder="Target markets, payment methods, or monthly volume" />
          </div>
        </div>
        <button type="submit" className="pa-btn-primary" disabled={loading}>
          <span>{loading ? "Submitting…" : "Submit application & create account"}</span>
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </form>
    </AuthCard>
  );
}
