/**
 * Isolated Advisor provider settings persistence.
 * Creates its own SQLite table lazily (`advisor_provider_settings`) without modifying
 * shared `src/lib/admin/database.mjs` schema migrations so parallel workspace edits stay safe.
 */
import { existsSync } from "node:fs";
import type { AdminActor } from "@/lib/brand";
import { atomic, audit, database, databasePath } from "@/lib/admin/database.mjs";
import { ensure } from "@/lib/admin/http";
import {
  GEMINI_MODEL_CATALOG,
  OPENROUTER_MODEL_CATALOG,
  isAllowedGeminiModel,
  isAllowedOpenRouterFreeModel,
  modelSupportsVision,
  resolveEnvGeminiModel,
  resolveEnvOpenRouterModel,
  type AdvisorProviderId,
  type AllowedGeminiModel,
  type AllowedOpenRouterFreeModel,
  type RemoteProviderId,
} from "./models";

export interface AdvisorProviderSettings {
  primaryProvider: AdvisorProviderId;
  fallbackOrder: AdvisorProviderId[];
  gemini: {
    enabled: boolean;
    model: AllowedGeminiModel;
  };
  openrouter: {
    enabled: boolean;
    model: AllowedOpenRouterFreeModel;
  };
  visionEnabled: boolean;
  timeoutMs: number;
  instantLocalSimple: boolean;
}

export interface AdvisorProviderSettingsState {
  settings: AdvisorProviderSettings;
  revision: number;
  updatedAt: string | null;
  updatedBy: string | null;
}

export interface MaskedProviderSecretStatus {
  gemini: { configured: boolean; envVar: "GEMINI_API_KEY" };
  openrouter: { configured: boolean; envVar: "OPENROUTER_API_KEY" };
}

export function defaultAdvisorProviderSettings(): AdvisorProviderSettings {
  return {
    primaryProvider: "gemini",
    fallbackOrder: ["openrouter", "local"],
    gemini: {
      enabled: true,
      model: resolveEnvGeminiModel(),
    },
    openrouter: {
      enabled: true,
      model: resolveEnvOpenRouterModel(),
    },
    visionEnabled: true,
    timeoutMs: 12_000,
    instantLocalSimple: true,
  };
}

export function isGeminiKeyConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 10);
}

export function isOpenRouterKeyConfigured(): boolean {
  return Boolean(process.env.OPENROUTER_API_KEY && process.env.OPENROUTER_API_KEY.trim().length > 10);
}

/**
 * Returns strictly boolean configured/not-configured status and env var names.
 * NEVER returns secret values, prefixes, suffixes, or lengths.
 */
export function getMaskedProviderSecrets(): MaskedProviderSecretStatus {
  return {
    gemini: { configured: isGeminiKeyConfigured(), envVar: "GEMINI_API_KEY" },
    openrouter: { configured: isOpenRouterKeyConfigured(), envVar: "OPENROUTER_API_KEY" },
  };
}

function ensureSettingsTable() {
  const db = database();
  db.exec(`CREATE TABLE IF NOT EXISTS advisor_provider_settings(
    id INTEGER PRIMARY KEY CHECK(id=1),
    config TEXT NOT NULL,
    revision INTEGER NOT NULL,
    updatedAt TEXT NOT NULL,
    updatedBy TEXT NOT NULL
  );`);
  return db;
}

export function validateAdvisorProviderSettings(input: unknown): AdvisorProviderSettings {
  ensure(input && typeof input === "object" && !Array.isArray(input), "Expected a settings object.");
  const rec = input as Record<string, unknown>;
  const allowedKeys = [
    "primaryProvider",
    "fallbackOrder",
    "gemini",
    "openrouter",
    "visionEnabled",
    "timeoutMs",
    "instantLocalSimple",
  ];
  ensure(
    Object.keys(rec).length === allowedKeys.length &&
      allowedKeys.every((k) => Object.hasOwn(rec, k)),
    "Unexpected or missing Advisor provider settings fields."
  );

  const validProviders: readonly AdvisorProviderId[] = ["gemini", "openrouter", "local"];
  ensure(
    typeof rec.primaryProvider === "string" &&
      (validProviders as readonly string[]).includes(rec.primaryProvider),
    "Select a valid primary provider (gemini, openrouter, or local)."
  );
  const primaryProvider = rec.primaryProvider as AdvisorProviderId;

  ensure(
    Array.isArray(rec.fallbackOrder) && rec.fallbackOrder.length >= 1 && rec.fallbackOrder.length <= 3,
    "Provide a valid fallback order."
  );
  const rawFallbacks = rec.fallbackOrder.map((item) => {
    ensure(
      typeof item === "string" && (validProviders as readonly string[]).includes(item),
      "Fallback order contains an unknown provider."
    );
    return item as AdvisorProviderId;
  });
  // Normalize deduplicated order, always keeping "local" as the guaranteed last fallback
  const fallbackWithoutLocal = rawFallbacks.filter(
    (p, idx, arr) => p !== "local" && p !== primaryProvider && arr.indexOf(p) === idx
  );
  const fallbackOrder: AdvisorProviderId[] =
    primaryProvider === "local" ? ["local"] : [...fallbackWithoutLocal, "local"];

  ensure(
    rec.gemini && typeof rec.gemini === "object" && !Array.isArray(rec.gemini),
    "Invalid Gemini configuration."
  );
  const gem = rec.gemini as Record<string, unknown>;
  ensure(typeof gem.enabled === "boolean", "Gemini enabled flag must be true or false.");
  ensure(
    typeof gem.model === "string" && isAllowedGeminiModel(gem.model),
    "Select an allowlisted free-tier-eligible Gemini model."
  );

  ensure(
    rec.openrouter && typeof rec.openrouter === "object" && !Array.isArray(rec.openrouter),
    "Invalid OpenRouter configuration."
  );
  const orCfg = rec.openrouter as Record<string, unknown>;
  ensure(typeof orCfg.enabled === "boolean", "OpenRouter enabled flag must be true or false.");
  ensure(
    typeof orCfg.model === "string" && isAllowedOpenRouterFreeModel(orCfg.model),
    "Select an allowlisted :free OpenRouter model."
  );

  ensure(typeof rec.visionEnabled === "boolean", "Vision capability flag must be true or false.");
  ensure(
    typeof rec.instantLocalSimple === "boolean",
    "Instant local answers flag must be true or false."
  );
  ensure(
    typeof rec.timeoutMs === "number" &&
      Number.isSafeInteger(rec.timeoutMs) &&
      rec.timeoutMs >= 3_000 &&
      rec.timeoutMs <= 20_000,
    "Provider timeout must be between 3,000 and 20,000 ms."
  );

  return {
    primaryProvider,
    fallbackOrder,
    gemini: { enabled: gem.enabled, model: gem.model },
    openrouter: { enabled: orCfg.enabled, model: orCfg.model },
    visionEnabled: rec.visionEnabled,
    timeoutMs: rec.timeoutMs,
    instantLocalSimple: rec.instantLocalSimple,
  };
}

export function getAdvisorProviderSettingsState(): AdvisorProviderSettingsState {
  const fallback = defaultAdvisorProviderSettings();
  try {
    if (!existsSync(databasePath())) {
      return { settings: fallback, revision: 0, updatedAt: null, updatedBy: null };
    }
    const db = ensureSettingsTable();
    const row = db
      .prepare("SELECT config, revision, updatedAt, updatedBy FROM advisor_provider_settings WHERE id=1")
      .get();
    if (!row) {
      return { settings: fallback, revision: 0, updatedAt: null, updatedBy: null };
    }
    return {
      settings: validateAdvisorProviderSettings(JSON.parse(String(row.config))),
      revision: Number(row.revision),
      updatedAt: String(row.updatedAt),
      updatedBy: String(row.updatedBy),
    };
  } catch {
    return { settings: fallback, revision: 0, updatedAt: null, updatedBy: null };
  }
}

export function getAdvisorProviderSettings(): AdvisorProviderSettings {
  return getAdvisorProviderSettingsState().settings;
}

export function saveAdvisorProviderSettings(
  actor: AdminActor,
  body: Record<string, unknown>
): AdvisorProviderSettingsState {
  ensure(actor.role === "publisher", "Publisher permission is required to change Advisor provider settings.", 403);
  ensure(body.confirmed === true, "Confirm changes to Advisor provider settings.");
  const validated = validateAdvisorProviderSettings(body.settings);

  return atomic((db) => {
    db.exec(`CREATE TABLE IF NOT EXISTS advisor_provider_settings(
      id INTEGER PRIMARY KEY CHECK(id=1),
      config TEXT NOT NULL,
      revision INTEGER NOT NULL,
      updatedAt TEXT NOT NULL,
      updatedBy TEXT NOT NULL
    );`);
    const existing = db.prepare("SELECT revision FROM advisor_provider_settings WHERE id=1").get();
    const currentRevision = Number(existing?.revision ?? 0);
    ensure(
      body.revision === currentRevision,
      "Advisor provider settings changed in another session. Reload before saving.",
      409
    );
    const nextRevision = currentRevision + 1;
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO advisor_provider_settings(id, config, revision, updatedAt, updatedBy)
       VALUES (1, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         config=excluded.config,
         revision=excluded.revision,
         updatedAt=excluded.updatedAt,
         updatedBy=excluded.updatedBy`
    ).run(JSON.stringify(validated), nextRevision, now, actor.email);

    const summary = `primary=${validated.primaryProvider}, fallbacks=${validated.fallbackOrder.join(">")}, gemini=${validated.gemini.enabled ? validated.gemini.model : "off"}, openrouter=${validated.openrouter.enabled ? validated.openrouter.model : "off"}, vision=${validated.visionEnabled ? "on" : "off"}, timeout=${validated.timeoutMs}ms`;
    audit(actor.email, `Updated Advisor provider settings (rev ${nextRevision}): ${summary}`);

    return {
      settings: validated,
      revision: nextRevision,
      updatedAt: now,
      updatedBy: actor.email,
    };
  });
}

/**
 * Computes the ordered remote provider chain ready to serve a text or vision request,
 * always terminating in "local" as the final fallback.
 */
export function resolveEffectiveProviderChain(
  settings: AdvisorProviderSettings,
  options: { requireVision?: boolean } = {}
): {
  chain: AdvisorProviderId[];
  remoteProviders: Array<{ provider: RemoteProviderId; model: string; supportsVision: boolean }>;
  visionAvailable: boolean;
  visionProviders: RemoteProviderId[];
} {
  const secrets = getMaskedProviderSecrets();
  const candidates: AdvisorProviderId[] = Array.from(
    new Set<AdvisorProviderId>([settings.primaryProvider, ...settings.fallbackOrder, "local"])
  );

  const remoteProviders: Array<{
    provider: RemoteProviderId;
    model: string;
    supportsVision: boolean;
  }> = [];
  const visionProviders: RemoteProviderId[] = [];

  for (const id of candidates) {
    if (id === "local") continue;
    if (id === "gemini") {
      if (!settings.gemini.enabled || !secrets.gemini.configured) continue;
      const supportsVision = modelSupportsVision("gemini", settings.gemini.model);
      if (settings.visionEnabled && supportsVision) visionProviders.push("gemini");
      if (options.requireVision && (!settings.visionEnabled || !supportsVision)) continue;
      remoteProviders.push({ provider: "gemini", model: settings.gemini.model, supportsVision });
    } else if (id === "openrouter") {
      if (!settings.openrouter.enabled || !secrets.openrouter.configured) continue;
      const supportsVision = modelSupportsVision("openrouter", settings.openrouter.model);
      if (settings.visionEnabled && supportsVision) visionProviders.push("openrouter");
      if (options.requireVision && (!settings.visionEnabled || !supportsVision)) continue;
      remoteProviders.push({
        provider: "openrouter",
        model: settings.openrouter.model,
        supportsVision,
      });
    }
  }

  const chain: AdvisorProviderId[] = [...remoteProviders.map((r) => r.provider), "local"];
  return {
    chain,
    remoteProviders,
    visionAvailable: settings.visionEnabled && visionProviders.length > 0,
    visionProviders,
  };
}

export function getAdvisorAdminOverview() {
  const state = getAdvisorProviderSettingsState();
  const secrets = getMaskedProviderSecrets();
  const effective = resolveEffectiveProviderChain(state.settings);
  return {
    ...state,
    secrets,
    allowlists: {
      gemini: GEMINI_MODEL_CATALOG,
      openrouter: OPENROUTER_MODEL_CATALOG,
    },
    effectiveChain: effective.chain,
    visionAvailable: effective.visionAvailable,
    visionProviders: effective.visionProviders,
  };
}
