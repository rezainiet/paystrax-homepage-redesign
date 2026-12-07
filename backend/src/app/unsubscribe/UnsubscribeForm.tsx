"use client";

import { useState } from "react";
import Link from "next/link";

export function UnsubscribeForm({
  token,
  alreadyOptedOut,
}: {
  token: string;
  alreadyOptedOut: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(alreadyOptedOut);
  const [message, setMessage] = useState(
    alreadyOptedOut
      ? "This contact is already unsubscribed from PayStrax marketing updates."
      : ""
  );
  const [failed, setFailed] = useState(false);

  async function confirmUnsubscribe() {
    if (busy || done) return;
    setBusy(true);
    setFailed(false);
    setMessage("");
    try {
      const res = await fetch("/api/unsubscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Unable to complete unsubscribe request.");
      setDone(true);
      setMessage(
        data.message || "You have been unsubscribed from PayStrax marketing updates."
      );
    } catch (err) {
      setFailed(true);
      setMessage(err instanceof Error ? err.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="merchant-form">
      {!done && (
        <button
          type="button"
          className="merchant-primary"
          disabled={busy}
          onClick={() => void confirmUnsubscribe()}
        >
          {busy ? "Updating preferences…" : "Unsubscribe from marketing updates"}
        </button>
      )}
      {message && (
        <p role={failed ? "alert" : "status"} className={`merchant-status ${failed ? "is-err" : "is-ok"}`}>
          {message}
        </p>
      )}
      <div className="merchant-footlinks">
        <Link href="/">Return to homepage</Link>
        <Link href="/login">Merchant sign-in</Link>
      </div>
    </div>
  );
}
