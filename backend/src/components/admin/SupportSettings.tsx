"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { BrandState } from "./BrandDesk";
import { post, type AdminUser } from "./catalog";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidHttpsUrl(value: string): boolean {
  if (!value) return true;
  try {
    const u = new URL(value);
    return u.protocol === "https:" && !u.username && !u.password;
  } catch {
    return false;
  }
}

export function SupportSettings({
  state,
  user,
  onChange,
}: {
  state: BrandState;
  user: AdminUser;
  onChange: (next: BrandState) => void;
}) {
  const [telegramUrl, setTelegramUrl] = useState(state.draft.contactUrl || "");
  const [contactEmail, setContactEmail] = useState(state.draft.contactEmail || "");
  const [supportEmail, setSupportEmail] = useState(state.draft.supportEmail || "");
  const [phone, setPhone] = useState(state.draft.supportPhone || "");
  const [syncedRevision, setSyncedRevision] = useState(state.revision);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    if (state.revision !== syncedRevision) {
      setTelegramUrl(state.draft.contactUrl || "");
      setContactEmail(state.draft.contactEmail || "");
      setSupportEmail(state.draft.supportEmail || "");
      setPhone(state.draft.supportPhone || "");
      setSyncedRevision(state.revision);
    }
  }, [state, syncedRevision]);

  const rawTelegram = telegramUrl.trim();
  const rawContactEmail = contactEmail.trim().toLowerCase();
  const rawSupportEmail = supportEmail.trim().toLowerCase();
  const rawPhone = phone.trim();
  const cleanPhone = rawPhone.replace(/[ ()-]/g, "");

  const validTelegram = isValidHttpsUrl(rawTelegram);
  const validContactEmail = !rawContactEmail || EMAIL_RE.test(rawContactEmail);
  const validSupportEmail = !rawSupportEmail || EMAIL_RE.test(rawSupportEmail);
  const validPhone =
    rawPhone === "" ||
    (/^\+[1-9][\d ()-]+$/.test(rawPhone) && /^\+[1-9]\d{7,14}$/.test(cleanPhone));
  const allValid = validTelegram && validContactEmail && validSupportEmail && validPhone;

  const unsaved =
    rawTelegram !== (state.draft.contactUrl || "") ||
    rawContactEmail !== (state.draft.contactEmail || "") ||
    rawSupportEmail !== (state.draft.supportEmail || "") ||
    cleanPhone !== (state.draft.supportPhone || "");

  const commKeys = ["contactUrl", "contactEmail", "supportEmail", "supportPhone"] as const;
  const pending = commKeys.some(
    (k) => (state.draft[k] || "") !== (state.published[k] || "")
  );
  const otherChanges = (Object.keys(state.draft) as (keyof BrandState["draft"])[]).some(
    (k) =>
      !commKeys.includes(k as (typeof commKeys)[number]) &&
      JSON.stringify(state.draft[k]) !== JSON.stringify(state.published[k])
  );
  const canPublish =
    user.role === "publisher" && !state.editors.includes(user.email) && !otherChanges;
  const readonly = user.role === "viewer";

  async function update(publish = false) {
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const payload = publish
        ? { action: "publish", confirmed: confirm }
        : {
            action: "save",
            config: {
              ...state.draft,
              contactUrl: rawTelegram,
              contactEmail: rawContactEmail,
              supportEmail: rawSupportEmail,
              supportPhone: rawPhone,
            },
          };
      const next = await post<BrandState>("/api/admin/brand", {
        ...payload,
        revision: state.revision,
      });
      setTelegramUrl(next.draft.contactUrl || "");
      setContactEmail(next.draft.contactEmail || "");
      setSupportEmail(next.draft.supportEmail || "");
      setPhone(next.draft.supportPhone || "");
      setSyncedRevision(next.revision);
      setConfirm(false);
      onChange(next);
      setMessage(
        publish
          ? "Communication settings published to public and merchant surfaces."
          : "Draft saved. An independent publisher can now review and publish it."
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save communication settings.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ops-section">
      <div className="ops-section-head">
        <h2>Public &amp; merchant communication settings</h2>
        <span className="ops-tag">
          {pending ? "Awaiting publication" : "Published"}
        </span>
      </div>

      <div className="ops-form">
        <p>
          Configure the published Telegram URL, public contact email, merchant support email, and
          optional phone number. Homepage header/footer, the contact page, and Merchant Dashboard
          support links read directly from these published settings without rebuilding. Leave any
          field blank to show an unavailable state.
        </p>

        {readonly && (
          <p className="ops-help">
            Your viewer role can inspect current and draft settings. Editor or publisher permission
            is required to make changes.
          </p>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void update(false);
          }}
        >
          <label>
            Telegram URL (HTTPS)
            <input
              type="url"
              placeholder="https://t.me/paystrax_support"
              maxLength={1000}
              value={telegramUrl}
              onChange={(e) => {
                setTelegramUrl(e.target.value);
                setConfirm(false);
                setMessage("");
                setError("");
              }}
              disabled={readonly || busy}
              aria-invalid={!validTelegram}
            />
          </label>
          {!validTelegram && (
            <small className="ops-error">Enter a valid HTTPS URL (e.g. https://t.me/handle).</small>
          )}

          <label>
            Public contact email
            <input
              type="email"
              placeholder="contact@paystrax.example"
              maxLength={254}
              value={contactEmail}
              onChange={(e) => {
                setContactEmail(e.target.value);
                setConfirm(false);
                setMessage("");
                setError("");
              }}
              disabled={readonly || busy}
              aria-invalid={!validContactEmail}
            />
          </label>
          {!validContactEmail && (
            <small className="ops-error">Enter a valid public contact email address.</small>
          )}

          <label>
            Merchant support email
            <input
              type="email"
              placeholder="support@paystrax.example"
              maxLength={254}
              value={supportEmail}
              onChange={(e) => {
                setSupportEmail(e.target.value);
                setConfirm(false);
                setMessage("");
                setError("");
              }}
              disabled={readonly || busy}
              aria-invalid={!validSupportEmail}
            />
          </label>
          {!validSupportEmail && (
            <small className="ops-error">Enter a valid merchant support email address.</small>
          )}

          <label>
            Official public phone number (E.164 international format, optional)
            <input
              type="tel"
              autoComplete="tel"
              placeholder="+44 20 7946 0018"
              maxLength={32}
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                setConfirm(false);
                setMessage("");
                setError("");
              }}
              disabled={readonly || busy}
              aria-invalid={!validPhone}
            />
          </label>
          {!validPhone && (
            <small className="ops-error">
              Invalid format. Begin with + followed by a non-zero country code and 8–15 digits.
            </small>
          )}

          {!readonly && (
            <div className="ops-actions" style={{ padding: 0 }}>
              <button type="submit" className="ops-primary" disabled={busy || !allValid || !unsaved}>
                {busy ? "Saving…" : "Save draft"}
              </button>
            </div>
          )}
        </form>

        <div className="ops-source">
          <div>
            <strong>Published live communication routes</strong>
            <p>
              Telegram: {state.published.contactUrl || "Unavailable"} · Contact:{" "}
              {state.published.contactEmail || "Unavailable"} · Merchant support:{" "}
              {state.published.supportEmail || "Unavailable"} · Phone:{" "}
              {state.published.supportPhone || "Unavailable"}
            </p>
          </div>
          <span className="ops-tag">Live</span>
        </div>

        {pending && (
          <div className="ops-confirm" style={{ margin: 0 }}>
            {otherChanges ? (
              <p>
                This draft includes other unpublished brand changes.{" "}
                <Link href="/admin/brand">Review the full draft</Link> before publishing.
              </p>
            ) : canPublish ? (
              <div style={{ display: "grid", gap: "10px" }}>
                <strong>Ready for independent publication</strong>
                <label className="ops-check">
                  <input
                    type="checkbox"
                    checked={confirm}
                    onChange={(e) => setConfirm(e.target.checked)}
                  />
                  I reviewed the public and merchant communication settings
                </label>
                <div>
                  <button
                    type="button"
                    className="ops-primary"
                    disabled={!confirm || busy || unsaved}
                    onClick={() => void update(true)}
                  >
                    {busy ? "Publishing…" : "Publish communication settings"}
                  </button>
                </div>
              </div>
            ) : (
              <p>
                Saved in draft revision {state.revision}. An independent publisher who did not edit
                this draft must approve and publish it.
              </p>
            )}
          </div>
        )}

        {message && (
          <p className="ops-feedback" role="status" style={{ margin: 0 }}>
            {message}
          </p>
        )}
        {error && (
          <p className="ops-error" role="alert" style={{ margin: 0 }}>
            {error}
          </p>
        )}
      </div>
    </section>
  );
}
