"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Activity,
  Building2,
  KeyRound,
  Lock,
  LogOut,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { BRAND } from "@/config/brand";
import {
  AUTH_CONFIG,
  isBackendConfigured,
  type ApiKeySummary,
  type MerchantSession,
} from "@/config/auth";

export function MerchantDashboardView() {
  const backendReady = isBackendConfigured();
  const [checking, setChecking] = useState(backendReady);
  const [session, setSession] = useState<MerchantSession | null>(null);
  const [keys, setKeys] = useState<ApiKeySummary[]>([]);
  const [keyLabel, setKeyLabel] = useState("");
  const [creating, setCreating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [createdSecret, setCreatedSecret] = useState<string | null>(null);

  useEffect(() => {
    if (!backendReady) return;
    let cancelled = false;

    async function verifySession() {
      const res = await fetch(`${AUTH_CONFIG.apiBaseUrl}${AUTH_CONFIG.routes.me}`, {
        credentials: "include",
      });
      if (!res.ok) {
        window.location.replace(AUTH_CONFIG.loginPath);
        return;
      }
      const data = await res.json();
      if (!data?.authenticated || !data?.merchant) {
        window.location.replace(AUTH_CONFIG.loginPath);
        return;
      }
      if (!data.merchant.emailVerified) {
        window.location.replace(AUTH_CONFIG.verifyEmailPath);
        return;
      }
      if (cancelled) return;
      setSession({
        ...data.merchant,
        apiKeyCreationEnabled: data.merchant.apiKeyCreationEnabled === true,
      });
      setKeys(
        Array.isArray(data.credentials)
          ? data.credentials.filter((c: ApiKeySummary) => c.kind === "api")
          : []
      );
      setChecking(false);
    }

    verifySession().catch(() => {
      if (!cancelled) window.location.replace(AUTH_CONFIG.loginPath);
    });

    return () => {
      cancelled = true;
    };
  }, [backendReady]);

  const handleLogout = async () => {
    if (backendReady) {
      await fetch(`${AUTH_CONFIG.apiBaseUrl}${AUTH_CONFIG.routes.logout}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: "{}",
      }).catch(() => {});
    }
    window.location.assign(AUTH_CONFIG.loginPath);
  };

  const handleCreateKey = async (e: FormEvent) => {
    e.preventDefault();
    setActionError(null);
    setCreatedSecret(null);

    if (!backendReady) {
      setActionError(
        "API key creation requires the Paystrax backend (NEXT_PUBLIC_PAYSTRAX_API_URL) and an explicit admin permission grant."
      );
      return;
    }

    if (!session?.apiKeyCreationEnabled) {
      setActionError(
        "Permission denied: an authorized administrator must grant API key creation permission to your merchant account."
      );
      return;
    }

    if (keyLabel.trim().length < 2) {
      setActionError("Enter a descriptive label for the API key.");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch(
        `${AUTH_CONFIG.apiBaseUrl}${AUTH_CONFIG.routes.generateApiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ label: keyLabel.trim() }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setActionError(
          data.error ||
            data.message ||
            "API key creation was denied by the server. Verify your merchant permission."
        );
        return;
      }
      if (data.secret) {
        setCreatedSecret(data.secret);
      }
      setKeyLabel("");
      // Reload credentials from server
      const meRes = await fetch(`${AUTH_CONFIG.apiBaseUrl}${AUTH_CONFIG.routes.me}`, {
        credentials: "include",
      });
      if (meRes.ok) {
        const me = await meRes.json();
        setKeys(
          Array.isArray(me.credentials)
            ? me.credentials.filter((c: ApiKeySummary) => c.kind === "api")
            : []
        );
      }
    } catch {
      setActionError("Unable to reach the API key endpoint.");
    } finally {
      setCreating(false);
    }
  };

  if (checking) {
    return (
      <div
        className="pa-shell pa-auth-page"
        style={{ justifyContent: "center", alignItems: "center" }}
      >
        <p className="pa-subtitle">Verifying {BRAND.name} merchant session...</p>
      </div>
    );
  }

  const canCreate = session?.apiKeyCreationEnabled === true;

  return (
    <div className="pa-shell">
      <header className="pa-dash-header">
        <div className="pa-dash-header-inner">
          <a href="/" className="pa-wordmark">
            <span className="pa-brand-symbol" aria-hidden="true">
              {BRAND.mark}
            </span>
            <span>
              {BRAND.wordmarkLead}
              <span className="pa-wordmark-accent">{BRAND.wordmarkAccent}</span>
            </span>
          </a>
          <div className="pa-dash-actions">
            <a href="/docs/en/" className="pa-back-link">
              API Docs
            </a>
            <button type="button" onClick={handleLogout} className="pa-btn-outline">
              <LogOut size={14} aria-hidden="true" />
              <span>{backendReady ? "Sign out" : "Back to login"}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="pa-dash-main">
        {!backendReady && (
          <div role="status" className="pa-banner pa-banner-info" style={{ marginTop: 0 }}>
            <strong>Static UI preview (separate from live dashboard):</strong> Backend
            authentication is not connected in this static view (
            <code>NEXT_PUBLIC_PAYSTRAX_API_URL</code> is unset). The real authenticated
            merchant dashboard lives at{" "}
            <a href="/dashboard" className="pa-inline-link">
              /dashboard
            </a>{" "}
            and redirects signed-out visitors to{" "}
            <a href="/app/login/" className="pa-inline-link">
              /app/login/
            </a>
            .
          </div>
        )}

        <div className="pa-dash-head">
          <div>
            <p className="pa-eyebrow">Merchant Dashboard</p>
            <h1 className="pa-dash-title">
              {session ? session.company : `${BRAND.name} Merchant Workspace`}
            </h1>
            <p className="pa-subtitle">
              {session
                ? `Signed in as ${session.email}`
                : "Account overview, settlement status, and admin-governed API credentials."}
            </p>
          </div>
          <div className="pa-status-pill">
            {canCreate ? (
              <>
                <ShieldCheck size={15} color="#059669" aria-hidden="true" />
                <span>API Key Creation: Granted</span>
              </>
            ) : (
              <>
                <Lock size={15} color="#d97706" aria-hidden="true" />
                <span>API Key Creation: Admin Approval Required</span>
              </>
            )}
          </div>
        </div>

        <div className="pa-grid-3">
          <div className="pa-stat-card">
            <div className="pa-stat-label">
              <Building2 size={15} color="#075bfa" aria-hidden="true" />
              <span>Merchant Account</span>
            </div>
            <p className="pa-stat-value">{session ? "Authenticated" : "Preview (Unconnected)"}</p>
            <p className="pa-stat-note">Dashboard access is active once signed in.</p>
          </div>

          <div className="pa-stat-card">
            <div className="pa-stat-label">
              <Activity size={15} color="#075bfa" aria-hidden="true" />
              <span>Checkout &amp; Routing</span>
            </div>
            <p className="pa-stat-value">Ready for review</p>
            <p className="pa-stat-note">Payment methods and webhooks remain accessible.</p>
          </div>

          <div className="pa-stat-card">
            <div className="pa-stat-label">
              <KeyRound size={15} color="#075bfa" aria-hidden="true" />
              <span>API Key Permission</span>
            </div>
            <p className="pa-stat-value">{canCreate ? "Enabled" : "Denied by default"}</p>
            <p className="pa-stat-note">
              {canCreate
                ? "Authorized by an administrator."
                : "Requires explicit admin grant before creating keys."}
            </p>
          </div>
        </div>

        <section aria-labelledby="api-keys-heading" className="pa-card">
          <h2 id="api-keys-heading" className="pa-title" style={{ fontSize: 19 }}>
            API Keys
          </h2>
          <p className="pa-subtitle">
            Generate scoped credentials for server-to-server payment requests.
          </p>

          {!canCreate && (
            <div role="status" className="pa-banner pa-banner-warn">
              <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
              <div>
                <strong>API key creation is restricted</strong>
                <div style={{ marginTop: 4 }}>
                  New and existing merchant accounts cannot create API keys by default. An
                  authorized {BRAND.name} administrator must explicitly grant API key
                  creation permission to your account. The rest of your dashboard remains
                  usable.
                </div>
              </div>
            </div>
          )}

          {actionError && (
            <div role="alert" className="pa-banner pa-banner-error">
              {actionError}
            </div>
          )}

          {createdSecret && (
            <div role="status" className="pa-banner pa-banner-success">
              API key created. Copy it now — it will not be shown again:{" "}
              <code>{createdSecret}</code>
            </div>
          )}

          <form onSubmit={handleCreateKey} className="pa-key-form">
            <label htmlFor="api-key-label" style={{ position: "absolute", left: "-9999px" }}>
              API key label
            </label>
            <input
              id="api-key-label"
              type="text"
              placeholder="Production checkout key"
              value={keyLabel}
              onChange={(e) => setKeyLabel(e.target.value)}
              disabled={!canCreate || creating}
              className="pa-input pa-input-plain"
            />
            <button type="submit" disabled={!canCreate || creating} className="pa-btn-primary">
              <KeyRound size={15} aria-hidden="true" />
              <span>{creating ? "Creating..." : "Create API key"}</span>
            </button>
          </form>

          <div className="pa-key-list">
            {keys.length === 0 ? (
              <p className="pa-subtitle" style={{ marginTop: 0 }}>
                No API keys issued for this account.
              </p>
            ) : (
              <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
                {keys.map((k) => (
                  <li
                    key={k.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      paddingBlock: 10,
                      borderBottom: "1px solid #e2e8f0",
                      fontSize: 13.5,
                    }}
                  >
                    <div>
                      <strong>{k.label}</strong>{" "}
                      <code style={{ color: "#64748b" }}>••••{k.suffix}</code>
                    </div>
                    <span style={{ fontSize: 11.5, fontWeight: 600, color: "#059669" }}>
                      Active
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
