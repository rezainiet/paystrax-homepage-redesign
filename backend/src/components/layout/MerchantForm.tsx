"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertCircle, CheckCircle2, Eye, EyeOff } from "lucide-react";

type MerchantFormAction =
  | "login"
  | "register"
  | "verify-email"
  | "forgot-password"
  | "reset-password"
  | "change-password"
  | "support"
  | "logout";

function PasswordInput({
  name,
  autoComplete,
  minLength,
  maxLength = 256,
  required = true,
  label,
}: {
  name: string;
  autoComplete: string;
  minLength?: number;
  maxLength?: number;
  required?: boolean;
  label: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <label>
      {label}
      <span className="merchant-pw-wrap">
        <input
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          minLength={minLength}
          maxLength={maxLength}
          required={required}
        />
        <button
          type="button"
          className="merchant-pw-toggle"
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={visible}
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
        </button>
      </span>
    </label>
  );
}

export function MerchantForm({
  action,
  initialEmail = "",
  initialToken = "",
  initialNotice = "",
}: {
  action: MerchantFormAction;
  initialEmail?: string;
  initialToken?: string;
  initialNotice?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);
  const [emailValue, setEmailValue] = useState(initialEmail);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [message, setMessage] = useState(initialNotice);
  const [failed, setFailed] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [completed, setCompleted] = useState(false);

  const isLogin = action === "login";
  const isRegister = action === "register";
  const isVerify = action === "verify-email";
  const isForgot = action === "forgot-password";
  const isReset = action === "reset-password";
  const isChangePassword = action === "change-password";
  const isSupport = action === "support";
  const isLogout = action === "logout";

  async function handleResend() {
    const email = emailValue.trim().toLowerCase();
    if (!email || resending) return;
    setResending(true);
    setMessage("");
    setFailed(false);
    try {
      const response = await fetch("/api/merchant/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const result = await response.json();
      if (!response.ok) throw Error(result.error || "Unable to resend verification code.");
      setFailed(false);
      setMessage(result.message || "Verification code requested.");
    } catch (err) {
      setFailed(true);
      setMessage(err instanceof Error ? err.message : "Please try again.");
    } finally {
      setResending(false);
    }
  }

  return (
    <form
      className="merchant-form"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        const form = e.currentTarget;
        const fields = Object.fromEntries(new FormData(form)) as Record<string, string>;

        if (isReset || isChangePassword) {
          const nextPw = isReset ? fields.password : fields.newPassword;
          if (nextPw !== fields.confirmPassword) {
            setFailed(true);
            setMessage("The new password entries do not match.");
            return;
          }
        }

        setBusy(true);
        setMessage("");
        setFailed(false);
        setNeedsVerification(false);
        try {
          const payload: Record<string, unknown> = { ...fields };
          delete payload.confirmPassword;
          if (isRegister) {
            payload.marketingOptIn = marketingOptIn;
            payload.consentCopyVersion = marketingOptIn ? "mkt-optin-2026-12-v1" : "";
          }

          const response = await fetch("/api/merchant/" + action, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          const result = await response.json();
          if (!response.ok) {
            if (result.needsVerification) setNeedsVerification(true);
            throw Error(result.error || "The service is unavailable.");
          }
          setFailed(false);

          if (isSupport) {
            form.reset();
            setMessage("Your request is in the operations inbox.");
            router.refresh();
          } else if (isLogin) {
            router.replace("/merchant");
            router.refresh();
          } else if (isLogout) {
            router.replace("/login");
            router.refresh();
          } else if (isRegister) {
            const targetEmail = encodeURIComponent((fields.email || "").trim().toLowerCase());
            router.push(`/verify-email?email=${targetEmail}&sent=1`);
          } else if (isVerify || isReset) {
            setCompleted(true);
            form.reset();
            setMessage(result.message || "Completed.");
          } else if (isForgot || isChangePassword) {
            form.reset();
            setMessage(result.message || "Saved.");
          }
        } catch (err) {
          setFailed(true);
          setMessage(err instanceof Error ? err.message : "Please try again.");
        } finally {
          setBusy(false);
        }
      }}
    >
      {isLogin && (
        <>
          <label>
            Work email
            <input
              name="email"
              type="email"
              autoComplete="username"
              maxLength={254}
              value={emailValue}
              onChange={(e) => setEmailValue(e.target.value)}
              required
            />
          </label>
          <PasswordInput
            name="password"
            label="Password"
            autoComplete="current-password"
          />
          <div className="merchant-inline-actions">
            <Link className="merchant-inline-link" href="/forgot-password">
              Forgot password?
            </Link>
            <Link className="merchant-inline-link" href="/register">
              Create merchant account
            </Link>
          </div>
        </>
      )}

      {isRegister && (
        <>
          <label>
            Business name
            <input
              name="company"
              type="text"
              autoComplete="organization"
              maxLength={120}
              required
            />
          </label>
          <label>
            Work email
            <input
              name="email"
              type="email"
              autoComplete="email"
              maxLength={254}
              value={emailValue}
              onChange={(e) => setEmailValue(e.target.value)}
              required
            />
          </label>
          <PasswordInput
            name="password"
            label="Password (14–256 characters)"
            autoComplete="new-password"
            minLength={14}
          />
          <label className="merchant-checkbox-row">
            <input
              type="checkbox"
              name="marketingOptIn"
              checked={marketingOptIn}
              onChange={(e) => setMarketingOptIn(e.target.checked)}
            />
            <span>
              Send occasional PayStrax product updates and market notices (optional, separate from
              email verification and security messages).
            </span>
          </label>
          <small>
            We will send a single-use 6-digit verification code to confirm your work email.
            Creating a portal login does not activate live payment processing.
          </small>
        </>
      )}

      {isVerify && (
        <>
          <label>
            Work email
            <input
              name="email"
              type="email"
              autoComplete="email"
              maxLength={254}
              value={emailValue}
              onChange={(e) => setEmailValue(e.target.value)}
              required
            />
          </label>
          <label>
            6-digit verification code
            <input
              name="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="\d{6}"
              maxLength={6}
              placeholder="000000"
              style={{ letterSpacing: "0.22em", fontFamily: "var(--font-brand-mono), ui-monospace, monospace", fontWeight: 600 }}
              required
            />
          </label>
          <small>Codes are single-use and expire after 10 minutes.</small>
        </>
      )}

      {isForgot && (
        <>
          <label>
            Work email
            <input
              name="email"
              type="email"
              autoComplete="email"
              maxLength={254}
              value={emailValue}
              onChange={(e) => setEmailValue(e.target.value)}
              required
            />
          </label>
          <small>
            If an account matches this address, we will email a single-use reset link valid for 30
            minutes.
          </small>
        </>
      )}

      {isReset && (
        <>
          {initialToken ? (
            <input type="hidden" name="token" value={initialToken} />
          ) : (
            <label>
              Reset token
              <input name="token" type="text" maxLength={128} required />
            </label>
          )}
          <PasswordInput
            name="password"
            label="New password (14–256 characters)"
            autoComplete="new-password"
            minLength={14}
          />
          <PasswordInput
            name="confirmPassword"
            label="Confirm new password"
            autoComplete="new-password"
            minLength={14}
          />
          <small>Resetting your password signs out all active merchant sessions.</small>
        </>
      )}

      {isChangePassword && (
        <>
          <PasswordInput
            name="currentPassword"
            label="Current password"
            autoComplete="current-password"
          />
          <PasswordInput
            name="newPassword"
            label="New password (14–256 characters)"
            autoComplete="new-password"
            minLength={14}
          />
          <PasswordInput
            name="confirmPassword"
            label="Confirm new password"
            autoComplete="new-password"
            minLength={14}
          />
          <small>
            Other active sessions will be signed out and a security confirmation email will be sent.
          </small>
        </>
      )}

      {isSupport && (
        <>
          <label>
            Subject
            <input name="subject" maxLength={120} required />
          </label>
          <label>
            Message
            <textarea name="message" rows={4} maxLength={3000} required />
          </label>
          <small>Leave out card numbers, passwords and bank details.</small>
        </>
      )}

      <button
        type="submit"
        disabled={busy || (completed && (isVerify || isReset))}
        className={isLogout ? "merchant-link" : "merchant-primary"}
      >
        {busy
          ? "Working…"
          : isLogin
            ? "Sign in"
            : isRegister
              ? "Create account & send code"
              : isVerify
                ? "Verify email"
                : isForgot
                  ? "Send reset instructions"
                  : isReset
                    ? "Update password"
                    : isChangePassword
                      ? "Change password"
                      : isSupport
                        ? "Send support request"
                        : "Sign out"}
      </button>

      {isVerify && !completed && (
        <button
          type="button"
          className="merchant-secondary"
          disabled={resending || busy || !emailValue.trim()}
          onClick={() => void handleResend()}
        >
          {resending ? "Sending new code…" : "Resend verification code"}
        </button>
      )}

      {message && (
        <p role={failed ? "alert" : "status"} className={`merchant-status ${failed ? "is-err" : "is-ok"}`}>
          {failed ? (
            <AlertCircle size={16} aria-hidden="true" />
          ) : (
            <CheckCircle2 size={16} aria-hidden="true" />
          )}
          <span>{message}</span>
        </p>
      )}

      {needsVerification && (
        <p>
          <Link
            className="merchant-inline-link"
            href={`/verify-email?email=${encodeURIComponent(emailValue.trim().toLowerCase())}`}
          >
            Enter or resend verification code →
          </Link>
        </p>
      )}

      {completed && (isVerify || isReset) && (
        <p>
          <Link className="merchant-inline-link" href="/login">
            Continue to Merchant sign-in →
          </Link>
        </p>
      )}
    </form>
  );
}
