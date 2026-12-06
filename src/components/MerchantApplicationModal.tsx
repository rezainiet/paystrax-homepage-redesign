"use client";

import { useEffect, useRef, useState, type FocusEvent, type FormEvent } from "react";
import { ArrowRight, CheckCircle2, Eye, EyeOff, X } from "lucide-react";

const INDUSTRIES = [
  "CBD & Vape",
  "Nutra & Supplements",
  "Adult",
  "Gambling & Betting",
  "Forex & Prop Firms",
  "Crypto & Digital Products",
  "Retail & E-commerce",
  "SaaS & Cloud Services",
  "Other Complex / International Vertical",
];

const REGIONS = ["Europe", "North America", "LATAM", "Asia", "Middle East", "Africa"];

export function MerchantApplicationModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const requestIdRef = useRef("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [website, setWebsite] = useState("");
  const [industry, setIndustry] = useState(INDUSTRIES[0]);
  const [regions, setRegions] = useState<string[]>(["Europe"]);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [accountExists, setAccountExists] = useState(false);
  const [reference, setReference] = useState<string | null>(null);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  useEffect(() => {
    const el = dialogRef.current;
    if (!open || !el || typeof window === "undefined") return;
    const vv = window.visualViewport;
    if (!vv) return;
    const syncViewport = () => {
      el.style.setProperty("--vv-height", `${Math.round(vv.height)}px`);
      el.style.setProperty("--vv-offset-top", `${Math.max(0, Math.round(vv.offsetTop))}px`);
    };
    syncViewport();
    vv.addEventListener("resize", syncViewport);
    vv.addEventListener("scroll", syncViewport);
    return () => {
      vv.removeEventListener("resize", syncViewport);
      vv.removeEventListener("scroll", syncViewport);
      el.style.removeProperty("--vv-height");
      el.style.removeProperty("--vv-offset-top");
    };
  }, [open]);

  const handleFieldFocus = (e: FocusEvent<HTMLFormElement>) => {
    const target = e.target as HTMLElement | null;
    if (!target || !["INPUT", "SELECT", "TEXTAREA", "BUTTON"].includes(target.tagName)) return;
    window.setTimeout(() => {
      target.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }, 120);
  };

  const toggleRegion = (reg: string) => {
    setRegions((prev) =>
      prev.includes(reg)
        ? prev.length > 1
          ? prev.filter((r) => r !== reg)
          : prev
        : [...prev, reg]
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setAccountExists(false);
    if (!company.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter your company name and a valid business email address.");
      return;
    }
    if (!website.trim().startsWith("https://")) {
      setError("Enter a valid HTTPS website address (starting with https://).");
      return;
    }
    if (password.length < 14 || password.length > 256) {
      setError("Create a password between 14 and 256 characters for your Paystrax account.");
      return;
    }

    setSubmitting(true);
    try {
      requestIdRef.current ||= crypto.randomUUID();
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company: company.trim(),
          email: email.trim().toLowerCase(),
          website: website.trim(),
          industry,
          regions,
          notes: notes.trim(),
          password,
          requestId: requestIdRef.current,
          marketingOptIn: false,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || typeof data.reference !== "string") {
        const msg = data.error || "Could not submit your merchant application.";
        setError(msg);
        if (res.status === 409 && String(msg).toLowerCase().includes("already exists")) {
          setAccountExists(true);
        }
        return;
      }
      if (data.authenticated) {
        window.location.assign(typeof data.redirectTo === "string" ? data.redirectTo : "/verify-email");
        return;
      }
      setReference(data.reference);
    } catch {
      setError("Unable to reach the Paystrax intake service. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-labelledby="apply-modal-title"
      className="hp-apply-dialog"
    >
      <div className="hp-apply-panel" onClick={(e) => e.stopPropagation()}>
        <div className="hp-apply-head">
          <div>
            <p className="hp-eyebrow" style={{ marginBottom: 4 }}>
              MERCHANT ONBOARDING
            </p>
            <h2 id="apply-modal-title">Apply &amp; create your account</h2>
            <p className="hp-apply-sub">
              Submit your application and create your Paystrax account. Verify your work email to open your dashboard.
            </p>
          </div>
          <button
            type="button"
            className="hp-apply-close"
            onClick={onClose}
            aria-label="Close application form"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {reference ? (
          <div className="hp-apply-success" role="status">
            <CheckCircle2 size={28} color="#059669" aria-hidden="true" />
            <h3>Application received</h3>
            <p>
              Reference: <code>{reference}</code>
            </p>
            <p>
              Our operations team will review your submission. Once approved, you can create
              your merchant account using <strong>{email.trim().toLowerCase()}</strong>.
            </p>
            <div className="hp-cta-row" style={{ marginTop: 12, marginBottom: 0 }}>
              <a className="hp-btn hp-btn-primary" href="/app/login/">
                <span>Go to sign in / sign up</span>
                <ArrowRight size={15} aria-hidden="true" />
              </a>
              <button type="button" className="hp-btn hp-btn-outline" onClick={onClose}>
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} onFocusCapture={handleFieldFocus} noValidate className="hp-apply-form">
            {error && (
              <div role="alert" className="hp-apply-error">
                <p>{error}</p>
                {accountExists && (
                  <p className="hp-apply-error-links">
                    <a href="/app/login/">Sign in to your account</a>
                    {" · "}
                    <a href="/app/forgot-password/">Recover access</a>
                  </p>
                )}
              </div>
            )}

            <label>
              <span>Company / legal entity name</span>
              <input
                type="text"
                required
                maxLength={160}
                autoComplete="organization"
                placeholder="Acme Commerce Ltd"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
            </label>

            <label>
              <span>Work email</span>
              <input
                type="email"
                required
                maxLength={254}
                autoComplete="email"
                placeholder="founder@company.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  requestIdRef.current = "";
                }}
              />
            </label>

            <label>
              <span>Account password</span>
              <div className="hp-apply-password-wrap">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={14}
                  maxLength={256}
                  autoComplete="new-password"
                  placeholder="At least 14 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="hp-apply-pw-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>
              <span className="hp-apply-hint">
                14–256 characters. Used to sign in to your Paystrax Merchant Dashboard.
              </span>
            </label>

            <label>
              <span>Website (HTTPS)</span>
              <input
                type="url"
                required
                maxLength={1000}
                placeholder="https://company.com"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </label>

            <label>
              <span>Industry</span>
              <select value={industry} onChange={(e) => setIndustry(e.target.value)}>
                {INDUSTRIES.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <fieldset className="hp-apply-regions">
              <legend>Service regions</legend>
              <div className="hp-apply-region-grid">
                {REGIONS.map((reg) => {
                  const checked = regions.includes(reg);
                  return (
                    <label key={reg} className="hp-apply-chip">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleRegion(reg)}
                      />
                      <span>{reg}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <label>
              <span>Notes (optional)</span>
              <textarea
                rows={3}
                maxLength={1500}
                placeholder="Target markets, payment methods, or monthly volume..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </label>

            <button type="submit" disabled={submitting} className="hp-btn hp-btn-primary hp-apply-submit">
              <span>{submitting ? "Creating account..." : "Submit application & create account"}</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </form>
        )}
      </div>
    </dialog>
  );
}
