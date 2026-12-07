"use client";

import { useCallback, useEffect, useState } from "react";
import type { AdminActor } from "@/lib/brand";
import type { ResolvedAdvisorAction } from "@/lib/ai/actions";
import type { AdvisorProviderId, ModelDescriptor, RemoteProviderId } from "@/lib/ai/models";
import type { AdvisorProviderAttempt } from "@/lib/ai/provider";
import type { AdvisorProviderSettings as SettingsConfig } from "@/lib/ai/settings-store";
import { post, request } from "./catalog";

interface AdminOverview {
  settings: SettingsConfig;
  revision: number;
  updatedAt: string | null;
  updatedBy: string | null;
  secrets: {
    gemini: { configured: boolean; envVar: "GEMINI_API_KEY" };
    openrouter: { configured: boolean; envVar: "OPENROUTER_API_KEY" };
  };
  allowlists: {
    gemini: ModelDescriptor[];
    openrouter: ModelDescriptor[];
  };
  effectiveChain: AdvisorProviderId[];
  visionAvailable: boolean;
  visionProviders: RemoteProviderId[];
  scenarios: Array<{ id: string; label: string; language: "en" | "bn"; withImage: boolean }>;
}

interface SyntheticTestResult {
  scenario: string;
  label: string;
  prompt: string;
  language: "en" | "bn";
  provider: AdvisorProviderId;
  model: string;
  latencyMs: number;
  fallbackReason: string | null;
  instantLocal: boolean;
  visionUsed: boolean;
  visionUnavailable: boolean;
  attempts: AdvisorProviderAttempt[];
  triage: { mode: string; playbook: string };
  answer: string;
  actions: ResolvedAdvisorAction[];
}

const ROUTE = "/api/admin/advisor-settings";

function providerDisplay(id: AdvisorProviderId): string {
  if (id === "gemini") return "Direct Gemini";
  if (id === "openrouter") return "OpenRouter (:free)";
  return "Verified local KB";
}

function secondaryChoice(settings: SettingsConfig): "gemini" | "openrouter" | "none" {
  const firstRemoteFallback = settings.fallbackOrder.find(
    (p) => p !== "local" && p !== settings.primaryProvider
  );
  if (firstRemoteFallback === "gemini" || firstRemoteFallback === "openrouter") {
    return firstRemoteFallback;
  }
  return "none";
}

function buildFallbackOrder(
  primary: AdvisorProviderId,
  secondary: "gemini" | "openrouter" | "none"
): AdvisorProviderId[] {
  if (primary === "local") return ["local"];
  if (secondary !== "none" && secondary !== primary) {
    return [secondary, "local"];
  }
  return ["local"];
}

export function AdvisorProviderSettings({ user }: { user: AdminActor }) {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [draft, setDraft] = useState<SettingsConfig | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [scenario, setScenario] = useState("en_otp");
  const [forceRemote, setForceRemote] = useState(true);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<SyntheticTestResult | null>(null);
  const [testError, setTestError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const data = await request<AdminOverview>(ROUTE);
      setOverview(data);
      setDraft(data.settings);
      setConfirmed(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load Advisor provider settings.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const canSave = user.role === "publisher";
  const canTest = user.role === "publisher" || user.role === "editor";
  const dirty = Boolean(
    overview && draft && JSON.stringify(draft) !== JSON.stringify(overview.settings)
  );

  function updateDraft(updater: (prev: SettingsConfig) => SettingsConfig) {
    setDraft((prev) => (prev ? updater(prev) : prev));
    setConfirmed(false);
    setMessage("");
    setError("");
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!overview || !draft || !confirmed || !canSave) return;
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const next = await post<AdminOverview>(ROUTE, {
        action: "save",
        revision: overview.revision,
        confirmed: true,
        settings: draft,
      });
      setOverview(next);
      setDraft(next.settings);
      setConfirmed(false);
      setMessage(
        `Saved Advisor provider settings (revision ${next.revision}). Effective chain: ${next.effectiveChain.map(providerDisplay).join(" → ")}.`
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save Advisor provider settings.");
    } finally {
      setSaving(false);
    }
  }

  async function runSyntheticTest() {
    if (!draft || !canTest) return;
    setTesting(true);
    setTestError("");
    try {
      const result = await post<SyntheticTestResult>(ROUTE, {
        action: "test",
        scenario,
        forceRemote,
        settings: draft,
      });
      setTestResult(result);
    } catch (e) {
      setTestError(e instanceof Error ? e.message : "Synthetic Advisor test failed.");
    } finally {
      setTesting(false);
    }
  }

  if (!overview || !draft) {
    return (
      <section className="ops-section">
        <div className="ops-section-head">
          <h2>AI providers, routing &amp; vision</h2>
        </div>
        {error ? (
          <p role="alert" className="ops-error">
            {error}
          </p>
        ) : (
          <p className="ops-empty">Loading Advisor provider settings…</p>
        )}
      </section>
    );
  }

  const secondary = secondaryChoice(draft);
  const secondaryOptions: Array<{ value: "gemini" | "openrouter" | "none"; label: string }> =
    draft.primaryProvider === "local"
      ? [{ value: "none", label: "None (local only)" }]
      : draft.primaryProvider === "gemini"
        ? [
            { value: "openrouter", label: "OpenRouter (:free) → Verified local KB" },
            { value: "none", label: "Verified local KB directly" },
          ]
        : [
            { value: "gemini", label: "Direct Gemini → Verified local KB" },
            { value: "none", label: "Verified local KB directly" },
          ];

  return (
    <section className="ops-section" data-advisor-provider-settings>
      <div className="ops-section-head">
        <h2>AI providers, routing &amp; vision</h2>
        <span className="ops-tag">
          {overview.effectiveChain.map(providerDisplay).join(" → ")}
        </span>
      </div>

      <div className="ops-form">
        <p>
          Configure free-tier-eligible Direct Gemini and OpenRouter <code>:free</code> models with
          strict allowlists, bounded timeouts, and verified local knowledge base as the guaranteed
          final fallback. API keys are server-only environment variables and are never shown in the
          browser, responses, or audit logs.
        </p>

        <div className="ops-source">
          <div>
            <strong>Direct Gemini secret ({overview.secrets.gemini.envVar})</strong>
            <p>
              Server-side Gemini Developer API key. Paid-only models and billable tools/grounding are
              blocked.
            </p>
          </div>
          <span className="ops-tag" data-secret-status="gemini">
            {overview.secrets.gemini.configured ? "Configured" : "Not configured"}
          </span>
        </div>

        <div className="ops-source">
          <div>
            <strong>OpenRouter secret ({overview.secrets.openrouter.envVar})</strong>
            <p>
              Server-side OpenRouter key restricted strictly to verified <code>:free</code> models
              with <code>allow_fallbacks: false</code>.
            </p>
          </div>
          <span className="ops-tag" data-secret-status="openrouter">
            {overview.secrets.openrouter.configured ? "Configured" : "Not configured"}
          </span>
        </div>

        <div className="ops-source">
          <div>
            <strong>Screenshot vision diagnosis</strong>
            <p>
              {overview.visionAvailable
                ? `Active via ${overview.visionProviders.map(providerDisplay).join(", ")}. Screenshots are validated, metadata-stripped in memory, and never stored.`
                : "Unavailable until vision is enabled and at least one vision-capable provider has a configured server key. Visitors receive text-only or support options."}
            </p>
          </div>
          <span className="ops-tag" data-vision-status>
            {overview.visionAvailable ? "Vision ready" : "Text / local only"}
          </span>
        </div>

        {!canSave && (
          <p className="ops-help">
            Publisher permission is required to modify Advisor provider routing.{" "}
            {canTest ? "You can still inspect settings and run synthetic prompts below." : ""}
          </p>
        )}

        <form onSubmit={save} style={{ display: "grid", gap: "14px" }}>
          <fieldset
            disabled={!canSave || saving}
            style={{ border: 0, padding: 0, margin: 0, display: "grid", gap: "14px" }}
          >
            <div className="ops-fields">
              <label>
                <span>Primary provider</span>
                <select
                  aria-label="Primary provider"
                  value={draft.primaryProvider}
                  onChange={(e) => {
                    const nextPrimary = e.target.value as AdvisorProviderId;
                    const nextSecondary =
                      nextPrimary === "gemini"
                        ? "openrouter"
                        : nextPrimary === "openrouter"
                          ? "gemini"
                          : "none";
                    updateDraft((prev) => ({
                      ...prev,
                      primaryProvider: nextPrimary,
                      fallbackOrder: buildFallbackOrder(nextPrimary, nextSecondary),
                    }));
                  }}
                >
                  <option value="gemini">Direct Gemini (preferred when configured)</option>
                  <option value="openrouter">OpenRouter (:free models only)</option>
                  <option value="local">Verified local knowledge base only</option>
                </select>
                <small>Gemini is used first only when selected, enabled, and GEMINI_API_KEY is set.</small>
              </label>

              <label>
                <span>Ordered fallback chain (local always last)</span>
                <select
                  aria-label="Ordered fallback chain"
                  value={secondary}
                  disabled={draft.primaryProvider === "local"}
                  onChange={(e) => {
                    const nextSec = e.target.value as "gemini" | "openrouter" | "none";
                    updateDraft((prev) => ({
                      ...prev,
                      fallbackOrder: buildFallbackOrder(prev.primaryProvider, nextSec),
                    }));
                  }}
                >
                  {secondaryOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <small>Requests run strictly sequentially with zero duplicate provider calls.</small>
              </label>
            </div>

            <div className="ops-fields">
              <label>
                <span>Direct Gemini allowlisted model</span>
                <select
                  aria-label="Direct Gemini allowlisted model"
                  value={draft.gemini.model}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      gemini: { ...prev.gemini, model: e.target.value as SettingsConfig["gemini"]["model"] },
                    }))
                  }
                >
                  {overview.allowlists.gemini.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label} ({m.supportsVision ? "Text + Vision" : "Text only"})
                    </option>
                  ))}
                </select>
                <small>Free-tier-eligible Gemini Flash / Flash-Lite models only.</small>
              </label>

              <label>
                <span>OpenRouter allowlisted :free model</span>
                <select
                  aria-label="OpenRouter allowlisted free model"
                  value={draft.openrouter.model}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      openrouter: {
                        ...prev.openrouter,
                        model: e.target.value as SettingsConfig["openrouter"]["model"],
                      },
                    }))
                  }
                >
                  {overview.allowlists.openrouter.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label} ({m.supportsVision ? "Text + Vision" : "Text only"})
                    </option>
                  ))}
                </select>
                <small>Zero-cost ($0/$0) allowlisted models only; paid models are rejected server-side.</small>
              </label>
            </div>

            <div className="ops-fields">
              <label>
                <span>Per-attempt provider timeout (ms)</span>
                <input
                  type="number"
                  min={3000}
                  max={20000}
                  step={500}
                  value={draft.timeoutMs}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      timeoutMs: Number(e.target.value) || 12000,
                    }))
                  }
                />
                <small>Bounded between 3,000 ms and 20,000 ms before failing over.</small>
              </label>

              <div style={{ display: "grid", gap: "8px", alignContent: "center" }}>
                <label className="ops-check">
                  <input
                    type="checkbox"
                    checked={draft.gemini.enabled}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        gemini: { ...prev.gemini, enabled: e.target.checked },
                      }))
                    }
                  />
                  Enable Direct Gemini provider
                </label>
                <label className="ops-check">
                  <input
                    type="checkbox"
                    checked={draft.openrouter.enabled}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        openrouter: { ...prev.openrouter, enabled: e.target.checked },
                      }))
                    }
                  />
                  Enable OpenRouter (:free) provider
                </label>
                <label className="ops-check">
                  <input
                    type="checkbox"
                    checked={draft.visionEnabled}
                    onChange={(e) =>
                      updateDraft((prev) => ({ ...prev, visionEnabled: e.target.checked }))
                    }
                  />
                  Allow redacted screenshot diagnosis (only when a vision-capable provider is active)
                </label>
                <label className="ops-check">
                  <input
                    type="checkbox"
                    checked={draft.instantLocalSimple}
                    onChange={(e) =>
                      updateDraft((prev) => ({ ...prev, instantLocalSimple: e.target.checked }))
                    }
                  />
                  Serve simple clarifying &amp; compliance turns instantly from local verified KB
                </label>
              </div>
            </div>

            {canSave && (
              <div style={{ display: "grid", gap: "10px" }}>
                <label className="ops-check">
                  <input
                    type="checkbox"
                    checked={confirmed}
                    onChange={(e) => setConfirmed(e.target.checked)}
                  />
                  Confirm saving these Advisor provider settings (recorded in the audit log)
                </label>
                <div className="ops-actions" style={{ padding: 0 }}>
                  <button
                    type="submit"
                    className="ops-primary"
                    disabled={!confirmed || saving || !dirty}
                  >
                    {saving ? "Saving…" : "Save provider settings"}
                  </button>
                  {overview.updatedAt && (
                    <small style={{ alignSelf: "center" }}>
                      Revision {overview.revision} · Saved by {overview.updatedBy} on{" "}
                      {new Date(overview.updatedAt).toLocaleString()}
                    </small>
                  )}
                </div>
              </div>
            )}
          </fieldset>
        </form>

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

        <hr style={{ border: 0, borderTop: "1px solid var(--ops-border, #d8d3c8)", margin: "6px 0" }} />

        <div style={{ display: "grid", gap: "10px" }} data-advisor-synthetic-test>
          <strong>Synthetic prompt verification</strong>
          <p style={{ margin: 0 }}>
            Test the current routing settings with safe synthetic PayStrax prompts (no real user
            data). Audits each test run and shows provider order, failover attempts, latency, and
            server-resolved action buttons.
          </p>

          <div className="ops-fields">
            <label>
              <span>Synthetic test scenario</span>
              <select
                aria-label="Synthetic test scenario"
                value={scenario}
                onChange={(e) => setScenario(e.target.value)}
                disabled={!canTest || testing}
              >
                {overview.scenarios.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>

            <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: "8px" }}>
              <label className="ops-check">
                <input
                  type="checkbox"
                  checked={forceRemote}
                  onChange={(e) => setForceRemote(e.target.checked)}
                  disabled={!canTest || testing}
                />
                Bypass instant-local shortcut during test
              </label>
              <div>
                <button
                  type="button"
                  className="ops-primary"
                  disabled={!canTest || testing}
                  onClick={() => void runSyntheticTest()}
                >
                  {testing ? "Running synthetic test…" : "Run synthetic test"}
                </button>
              </div>
            </div>
          </div>

          {testError && (
            <p className="ops-error" role="alert" style={{ margin: 0 }}>
              {testError}
            </p>
          )}

          {testResult && (
            <div
              className="ops-source"
              style={{ flexDirection: "column", alignItems: "stretch", gap: "8px" }}
              data-synthetic-result
            >
              <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
                <strong>
                  Result: {providerDisplay(testResult.provider)} · {testResult.model} ({testResult.latencyMs} ms)
                </strong>
                <span className="ops-tag">
                  {testResult.visionUsed
                    ? "Vision used"
                    : testResult.visionUnavailable
                      ? "Vision unavailable → local"
                      : testResult.fallbackReason
                        ? `Fallback (${testResult.fallbackReason})`
                        : testResult.instantLocal
                          ? "Instant local"
                          : "Direct"}
                </span>
              </div>
              <small>
                Prompt: “{testResult.prompt}” · Triage: {testResult.triage.mode}/{testResult.triage.playbook} ·
                Attempts:{" "}
                {testResult.attempts
                  .map((a) => `${a.provider}/${a.model}=${a.status} (${a.latencyMs}ms)`)
                  .join(" → ")}
              </small>
              <p style={{ margin: 0, whiteSpace: "pre-line" }}>{testResult.answer}</p>
              {testResult.actions.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {testResult.actions.map((act) => (
                    <span key={act.id} className="ops-tag">
                      {act.label} ({act.href || act.kind})
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
