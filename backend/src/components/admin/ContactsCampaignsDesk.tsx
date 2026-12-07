"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { post, request, type AdminUser } from "./catalog";

type ContactEvent = {
  id: string;
  source: string;
  purpose: string;
  sourceRecordId: string;
  recordedName: string;
  recordedCompany: string;
  recordedWebsite: string;
  recordedIndustry: string;
  recordedRegions: string[];
  marketingOptIn: boolean | null;
  consentCopyVersion: string;
  occurredAt: string;
};

type ConsentLogItem = {
  id: number;
  eventType: string;
  source: string;
  copyVersion: string;
  actor: string;
  at: string;
};

type ContactItem = {
  id: string;
  email: string;
  name: string;
  company: string;
  companies: string[];
  hasCompanyConflict: boolean;
  website: string;
  industry: string;
  regions: string[];
  sources: string[];
  purposes: string[];
  marketingStatus: string;
  consentSource: string;
  consentCopyVersion: string;
  consentUpdatedAt: string | null;
  suppressed: boolean;
  suppressionReason: string;
  suppressedAt: string | null;
  eligible: boolean;
  exclusionReason: string | null;
  unsubscribeToken: string;
  createdAt: string;
  updatedAt: string;
  events: ContactEvent[];
  consentLog: ConsentLogItem[];
};

type ContactsResponse = {
  contacts: ContactItem[];
  summary: {
    total: number;
    eligible: number;
    noConsent: number;
    optedOut: number;
    bounced: number;
    complained: number;
    adminSuppressed: number;
    companyConflicts: number;
  };
  consentCopyVersion: string;
  consentCopy: string;
  marketingTransport: {
    mode: string;
    sendEnabled: boolean;
    configured: boolean;
    provider: string;
    fromConfigured: boolean;
    reason: string;
  };
};

type ExcludedCounts = {
  no_consent: number;
  opted_out: number;
  bounced: number;
  complained: number;
  admin_suppressed: number;
  already_delivered: number;
};

type AudiencePreview = {
  filter: { sources: string[]; purposes: string[]; search: string };
  matchedCount: number;
  eligibleCount: number;
  excludedTotal: number;
  excludedCounts: ExcludedCounts;
  eligiblePreview: Array<{
    id: string;
    email: string;
    name: string;
    company: string;
    companies: string[];
    sources: string[];
    purposes: string[];
    consentCopyVersion: string;
    consentUpdatedAt: string | null;
  }>;
};

type CampaignJob = {
  id: string;
  campaignId: string;
  idempotencyKey: string;
  mode: string;
  status: string;
  scheduledFor: string | null;
  matchedCount: number;
  eligibleCount: number;
  excludedCounts: ExcludedCounts;
  processedCount: number;
  skippedCount: number;
  transportMode: string;
  createdBy: string;
  createdAt: string;
  completedAt: string | null;
  note: string;
};

type CampaignItem = {
  id: string;
  name: string;
  subject: string;
  preheader: string;
  bodyText: string;
  templateId?: string;
  templateVersionId?: string;
  audienceFilter: { sources: string[]; purposes: string[]; search: string };
  status: string;
  deliveryActivated: boolean;
  activatedBy: string | null;
  activatedAt: string | null;
  scheduledFor: string | null;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
  audienceSummary: {
    matchedCount: number;
    eligibleCount: number;
    excludedTotal: number;
    excludedCounts: ExcludedCounts;
  };
  jobs: CampaignJob[];
};

type PublishedMarketingTemplate = {
  templateId: string;
  name: string;
  versionId: string;
  versionNumber: number;
  subject: string;
  preheader: string;
  publishedAt: string;
};

type CampaignsResponse = {
  campaigns: CampaignItem[];
  jobs: CampaignJob[];
  publishedMarketingTemplates?: PublishedMarketingTemplate[];
  recentDeliveries: Array<{
    id: string;
    campaignId: string;
    jobId: string;
    contactId: string;
    idempotencyKey: string;
    mode: string;
    status: string;
    skipReason: string;
    processedAt: string;
  }>;
  marketingTransport: ContactsResponse["marketingTransport"];
};

const SOURCE_OPTIONS = ["application", "signup", "support", "manual"];
const PURPOSE_OPTIONS = [
  "underwriting_inquiry",
  "portal_account",
  "merchant_support",
  "manual_outreach",
];

function permissionBadge(c: ContactItem): string {
  if (c.eligible) return "Eligible (opted in)";
  if (c.suppressionReason === "bounced") return "Ineligible · Bounced";
  if (c.suppressionReason === "complained") return "Ineligible · Complained";
  if (c.suppressionReason === "opted_out" || c.marketingStatus === "opted_out") {
    return "Ineligible · Opted out";
  }
  if (c.suppressionReason === "admin_suppressed") return "Ineligible · Suppressed";
  return "Ineligible · No consent";
}

function formatExcluded(ex: Partial<ExcludedCounts> | undefined): string {
  if (!ex) return "None";
  const parts = [
    ["No consent", ex.no_consent || 0],
    ["Opted out", ex.opted_out || 0],
    ["Bounced", ex.bounced || 0],
    ["Complained", ex.complained || 0],
    ["Admin suppressed", ex.admin_suppressed || 0],
    ["Already delivered", ex.already_delivered || 0],
  ].filter(([, count]) => Number(count) > 0);
  return parts.length ? parts.map(([label, count]) => `${label}: ${count}`).join(" · ") : "None";
}

export function ContactsCampaignsDesk({ user }: { user: AdminUser }) {
  const canEdit = user.role === "editor" || user.role === "publisher";
  const isPublisher = user.role === "publisher";

  const [tab, setTab] = useState<"contacts" | "campaigns" | "queue">("contacts");
  const [contactsData, setContactsData] = useState<ContactsResponse | null>(null);
  const [campaignsData, setCampaignsData] = useState<CampaignsResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  // Contacts filter state
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [purposeFilter, setPurposeFilter] = useState("all");
  const [permissionFilter, setPermissionFilter] = useState("all");
  const [selectedContactId, setSelectedContactId] = useState("");

  // Manual contact form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [newName, setNewName] = useState("");
  const [newCompany, setNewCompany] = useState("");
  const [newWebsite, setNewWebsite] = useState("");
  const [newIndustry, setNewIndustry] = useState("");
  const [newOptIn, setNewOptIn] = useState(false);
  const [newCopyVersion, setNewCopyVersion] = useState("mkt-optin-2026-12-v1");

  // Campaign draft form state
  const [editingCampaignId, setEditingCampaignId] = useState("");
  const [cmpName, setCmpName] = useState("");
  const [cmpSubject, setCmpSubject] = useState("");
  const [cmpPreheader, setCmpPreheader] = useState("");
  const [cmpBody, setCmpBody] = useState("");
  const [cmpTemplateId, setCmpTemplateId] = useState("");
  const [cmpSources, setCmpSources] = useState<string[]>([]);
  const [cmpPurposes, setCmpPurposes] = useState<string[]>([]);
  const [cmpSearch, setCmpSearch] = useState("");
  const [cmpSchedule, setCmpSchedule] = useState("");
  const [preview, setPreview] = useState<AudiencePreview | null>(null);
  const [jobKeyInput, setJobKeyInput] = useState("");
  const [lastDryRunUrls, setLastDryRunUrls] = useState<Array<{ contactId: string; unsubscribeUrl: string }>>([]);

  const loadContacts = useCallback(async () => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (sourceFilter !== "all") params.set("source", sourceFilter);
    if (purposeFilter !== "all") params.set("purpose", purposeFilter);
    if (permissionFilter !== "all") params.set("permission", permissionFilter);
    const res = await request<ContactsResponse>(`/api/admin/contacts?${params.toString()}`);
    setContactsData(res);
    return res;
  }, [search, sourceFilter, purposeFilter, permissionFilter]);

  const loadCampaigns = useCallback(async () => {
    const res = await request<CampaignsResponse>("/api/admin/campaigns");
    setCampaignsData(res);
    return res;
  }, []);

  const refreshAll = useCallback(async () => {
    setError("");
    try {
      await Promise.all([loadContacts(), loadCampaigns()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load contacts and campaigns.");
    }
  }, [loadContacts, loadCampaigns]);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  const selectedContact = contactsData?.contacts.find((c) => c.id === selectedContactId) || null;
  const transport = contactsData?.marketingTransport || campaignsData?.marketingTransport;

  async function handleCreateContact(e: FormEvent) {
    e.preventDefault();
    if (!canEdit || busy) return;
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      await post("/api/admin/contacts", {
        action: "create",
        email: newEmail,
        name: newName,
        company: newCompany,
        website: newWebsite,
        industry: newIndustry,
        marketingOptIn: newOptIn,
        consentCopyVersion: newOptIn ? newCopyVersion : "",
      });
      setNewEmail("");
      setNewName("");
      setNewCompany("");
      setNewWebsite("");
      setNewIndustry("");
      setNewOptIn(false);
      setShowAddForm(false);
      setFeedback("Manual first-party contact saved.");
      await refreshAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add contact.");
    } finally {
      setBusy(false);
    }
  }

  async function handlePermissionUpdate(
    contactId: string,
    permissionAction: "opted_in" | "opted_out" | "bounced" | "complained" | "admin_suppressed"
  ) {
    if (!canEdit || busy) return;
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      await post("/api/admin/contacts", {
        action: "update_permission",
        contactId,
        permissionAction,
        consentCopyVersion:
          permissionAction === "opted_in"
            ? contactsData?.consentCopyVersion || "mkt-optin-2026-12-v1"
            : "",
        consentSource: "manual",
      });
      setFeedback(`Updated contact permission state (${permissionAction}).`);
      await refreshAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update contact permission.");
    } finally {
      setBusy(false);
    }
  }

  async function handleBackfill() {
    if (!canEdit || busy) return;
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      const res = await post<{
        summary: { scanned: number; contactsCreated: number; eventsAdded: number; skippedDuplicates: number };
      }>("/api/admin/contacts", { action: "backfill" });
      const s = res.summary;
      setFeedback(
        `Backfill completed (scanned ${s.scanned}, created ${s.contactsCreated} contacts, added ${s.eventsAdded} provenance events, skipped ${s.skippedDuplicates} duplicates). Marketing consent was not inferred.`
      );
      await refreshAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Backfill failed.");
    } finally {
      setBusy(false);
    }
  }

  async function handlePreviewAudience() {
    setBusy(true);
    setError("");
    try {
      const res = await post<{ preview: AudiencePreview }>("/api/admin/campaigns", {
        action: "preview",
        campaignId: editingCampaignId || "",
        audienceFilter: {
          sources: cmpSources,
          purposes: cmpPurposes,
          search: cmpSearch,
        },
      });
      setPreview(res.preview);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not preview audience.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveCampaign(e: FormEvent) {
    e.preventDefault();
    if (!canEdit || busy) return;
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      const selectedTpl = campaignsData?.publishedMarketingTemplates?.find(
        (t) => t.templateId === cmpTemplateId
      );
      const payload = {
        action: editingCampaignId ? "update" : "create",
        campaignId: editingCampaignId || undefined,
        name: cmpName,
        subject: cmpSubject,
        preheader: cmpPreheader,
        bodyText: cmpBody,
        templateId: selectedTpl ? selectedTpl.templateId : "",
        templateVersionId: selectedTpl ? selectedTpl.versionId : "",
        scheduledFor: cmpSchedule ? new Date(cmpSchedule).toISOString() : "",
        audienceFilter: {
          sources: cmpSources,
          purposes: cmpPurposes,
          search: cmpSearch,
        },
      };
      await post("/api/admin/campaigns", payload);
      setFeedback(
        editingCampaignId
          ? "Campaign draft updated (delivery remains disabled unless explicitly activated)."
          : "Campaign draft created (delivery disabled by default)."
      );
      setEditingCampaignId("");
      setCmpName("");
      setCmpSubject("");
      setCmpPreheader("");
      setCmpBody("");
      setCmpTemplateId("");
      setCmpSources([]);
      setCmpPurposes([]);
      setCmpSearch("");
      setCmpSchedule("");
      setPreview(null);
      await refreshAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save campaign draft.");
    } finally {
      setBusy(false);
    }
  }

  async function handleRunJob(campaignId: string, mode: "dry_run" | "live") {
    if (!canEdit || busy) return;
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      const res = await post<{
        replayed: boolean;
        blocked?: boolean;
        job: CampaignJob;
        unsubscribePreviewUrls: Array<{ contactId: string; unsubscribeUrl: string }>;
      }>("/api/admin/campaigns", {
        action: "queue_job",
        campaignId,
        mode,
        idempotencyKey: jobKeyInput.trim() || undefined,
      });
      setLastDryRunUrls(res.unsubscribePreviewUrls || []);
      setFeedback(
        res.replayed
          ? `Idempotent replay: returned existing job ${res.job.id} (${res.job.processedCount} processed, 0 duplicates).`
          : res.job.note
      );
      await refreshAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Campaign job request was rejected.");
      await refreshAll();
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleActivation(campaign: CampaignItem) {
    if (!isPublisher || busy) return;
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      await post("/api/admin/campaigns", {
        action: "set_activation",
        campaignId: campaign.id,
        activated: !campaign.deliveryActivated,
      });
      setFeedback(
        !campaign.deliveryActivated
          ? `Per-campaign activation enabled for ${campaign.name}. Live sending remains blocked while no approved marketing transport is configured.`
          : `Per-campaign activation disabled for ${campaign.name}.`
      );
      await refreshAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update activation.");
    } finally {
      setBusy(false);
    }
  }

  function toggleValue(list: string[], value: string, setter: (v: string[]) => void) {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  }

  function loadCampaignIntoForm(c: CampaignItem) {
    setEditingCampaignId(c.id);
    setCmpName(c.name);
    setCmpSubject(c.subject);
    setCmpPreheader(c.preheader);
    setCmpBody(c.bodyText);
    setCmpTemplateId(c.templateId || "");
    setCmpSources(c.audienceFilter.sources || []);
    setCmpPurposes(c.audienceFilter.purposes || []);
    setCmpSearch(c.audienceFilter.search || "");
    setCmpSchedule(c.scheduledFor ? c.scheduledFor.slice(0, 16) : "");
    setTab("campaigns");
  }

  const summary = contactsData?.summary;

  return (
    <>
      <div className="ops-tabs" role="tablist" aria-label="Contacts and campaign views">
        <button
          type="button"
          aria-pressed={tab === "contacts"}
          onClick={() => setTab("contacts")}
        >
          Contacts ({summary?.total ?? 0})
        </button>
        <button
          type="button"
          aria-pressed={tab === "campaigns"}
          onClick={() => setTab("campaigns")}
        >
          Campaign drafts ({campaignsData?.campaigns.length ?? 0})
        </button>
        <button
          type="button"
          aria-pressed={tab === "queue"}
          onClick={() => setTab("queue")}
        >
          Queue &amp; dry-run log ({campaignsData?.jobs.length ?? 0})
        </button>
      </div>

      {transport && (
        <section className="ops-section">
          <div className="ops-source">
            <div>
              <strong>Marketing campaign delivery channel (isolated from OTP/auth mail)</strong>
              <p>{transport.reason}</p>
            </div>
            <span className="ops-tag">
              {transport.configured ? transport.provider : "Dry-run only"}
            </span>
          </div>
        </section>
      )}

      {error && (
        <p role="alert" className="ops-error">
          {error}
        </p>
      )}
      {feedback && (
        <p role="status" className="ops-feedback">
          {feedback}
        </p>
      )}

      {tab === "contacts" && (
        <>
          <div className="ops-metrics">
            <div>
              <p>First-party contacts</p>
              <b>{summary?.total ?? 0}</b>
              <small>Deduplicated by email</small>
            </div>
            <div>
              <p>Marketing eligible</p>
              <b>{summary?.eligible ?? 0}</b>
              <small>Explicit opt-in &amp; unsuppressed</small>
            </div>
            <div>
              <p>Ineligible (no consent)</p>
              <b>{summary?.noConsent ?? 0}</b>
              <small>Default for legacy &amp; unchecked</small>
            </div>
            <div>
              <p>Suppressed / opted out</p>
              <b>
                {(summary?.optedOut ?? 0) +
                  (summary?.bounced ?? 0) +
                  (summary?.complained ?? 0) +
                  (summary?.adminSuppressed ?? 0)}
              </b>
              <small>
                Opt-out {summary?.optedOut ?? 0} · Bounced {summary?.bounced ?? 0} · Complained{" "}
                {summary?.complained ?? 0}
              </small>
            </div>
          </div>

          <section className="ops-section">
            <div className="ops-section-head">
              <h2>First-party contacts directory</h2>
              <div className="ops-actions" style={{ padding: 0 }}>
                {canEdit && (
                  <>
                    <button type="button" onClick={() => setShowAddForm((v) => !v)}>
                      {showAddForm ? "Close manual entry" : "Add manual contact"}
                    </button>
                    <button type="button" disabled={busy} onClick={() => void handleBackfill()}>
                      Run local backfill
                    </button>
                  </>
                )}
              </div>
            </div>

            {showAddForm && canEdit && (
              <form className="ops-form" onSubmit={handleCreateContact}>
                <h3>Authorized manual first-party entry</h3>
                <div className="ops-fields">
                  <label>
                    Email *
                    <input
                      type="email"
                      required
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      placeholder="contact@merchant.example"
                    />
                  </label>
                  <label>
                    Name (optional — never inferred)
                    <input
                      type="text"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Leave empty if unknown"
                    />
                  </label>
                  <label>
                    Company (optional)
                    <input
                      type="text"
                      value={newCompany}
                      onChange={(e) => setNewCompany(e.target.value)}
                    />
                  </label>
                  <label>
                    Website (optional HTTPS)
                    <input
                      type="url"
                      value={newWebsite}
                      onChange={(e) => setNewWebsite(e.target.value)}
                      placeholder="https://merchant.example"
                    />
                  </label>
                  <label>
                    Industry (optional)
                    <input
                      type="text"
                      value={newIndustry}
                      onChange={(e) => setNewIndustry(e.target.value)}
                    />
                  </label>
                </div>
                <label className="ops-check">
                  <input
                    type="checkbox"
                    checked={newOptIn}
                    onChange={(e) => setNewOptIn(e.target.checked)}
                  />
                  <span>Documented explicit marketing opt-in captured (unchecked = ineligible)</span>
                </label>
                {newOptIn && (
                  <label>
                    Consent copy version *
                    <input
                      type="text"
                      required
                      value={newCopyVersion}
                      onChange={(e) => setNewCopyVersion(e.target.value)}
                    />
                  </label>
                )}
                <button type="submit" className="ops-primary" disabled={busy}>
                  {busy ? "Saving…" : "Save contact"}
                </button>
              </form>
            )}

            <div className="ops-filters">
              <label>
                Search
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Email, name, company or industry"
                />
              </label>
              <label>
                Source
                <select
                  aria-label="Filter by source"
                  value={sourceFilter}
                  onChange={(e) => setSourceFilter(e.target.value)}
                >
                  <option value="all">All sources</option>
                  {SOURCE_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Purpose
                <select
                  aria-label="Filter by purpose"
                  value={purposeFilter}
                  onChange={(e) => setPurposeFilter(e.target.value)}
                >
                  <option value="all">All purposes</option>
                  {PURPOSE_OPTIONS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Marketing permission
                <select
                  aria-label="Filter by permission"
                  value={permissionFilter}
                  onChange={(e) => setPermissionFilter(e.target.value)}
                >
                  <option value="all">All permission states</option>
                  <option value="eligible">Eligible (opted in)</option>
                  <option value="ineligible">Ineligible (all excluded)</option>
                  <option value="unknown">Unknown / no consent</option>
                  <option value="opted_out">Opted out</option>
                  <option value="bounced">Bounced</option>
                  <option value="complained">Complained</option>
                  <option value="admin_suppressed">Admin suppressed</option>
                </select>
              </label>
            </div>

            {contactsData?.contacts.length ? (
              <div className="ops-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Contact</th>
                      <th>Company identity</th>
                      <th>Sources</th>
                      <th>Purposes</th>
                      <th>Permission</th>
                      <th>Events</th>
                    </tr>
                  </thead>
                  <tbody>
                    {contactsData.contacts.map((c) => (
                      <tr key={c.id}>
                        <td>
                          <button
                            type="button"
                            className="ops-textlink"
                            onClick={() => setSelectedContactId(c.id)}
                          >
                            {c.email}
                          </button>
                          <small>{c.name || "Name not provided"}</small>
                        </td>
                        <td>
                          {c.companies.length ? c.companies[0] : "—"}
                          {c.hasCompanyConflict && (
                            <small>+{c.companies.length - 1} distinct company recorded</small>
                          )}
                        </td>
                        <td>{c.sources.join(", ") || "—"}</td>
                        <td>{c.purposes.join(", ") || "—"}</td>
                        <td>
                          <span className="ops-tag">{permissionBadge(c)}</span>
                        </td>
                        <td>{c.events.length}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="ops-empty">
                <strong>No contacts match the active filters</strong>
                <p>
                  Contacts are created from first-party applications, signups, support tickets,
                  local backfill, or authorized manual entries.
                </p>
              </div>
            )}
          </section>

          {selectedContact && (
            <section className="ops-section">
              <div className="ops-section-head">
                <h2>Contact provenance &amp; consent</h2>
                <button type="button" onClick={() => setSelectedContactId("")}>
                  Close details
                </button>
              </div>
              <dl className="ops-dl">
                <div>
                  <dt>Normalized email</dt>
                  <dd>{selectedContact.email}</dd>
                </div>
                <div>
                  <dt>Name (provided)</dt>
                  <dd>{selectedContact.name || "Not provided (not inferred)"}</dd>
                </div>
                <div>
                  <dt>Recorded companies</dt>
                  <dd>
                    {selectedContact.companies.length
                      ? selectedContact.companies.join(" · ")
                      : "Not provided"}
                  </dd>
                </div>
                <div>
                  <dt>Marketing eligibility</dt>
                  <dd>{permissionBadge(selectedContact)}</dd>
                </div>
                <div>
                  <dt>Consent source &amp; version</dt>
                  <dd>
                    {selectedContact.consentSource
                      ? `${selectedContact.consentSource} (${selectedContact.consentCopyVersion || "none"})`
                      : "None"}
                  </dd>
                </div>
                <div>
                  <dt>Consent updated</dt>
                  <dd>
                    {selectedContact.consentUpdatedAt
                      ? new Date(selectedContact.consentUpdatedAt).toLocaleString()
                      : "Never"}
                  </dd>
                </div>
                <div>
                  <dt>Industry &amp; regions</dt>
                  <dd>
                    {[
                      selectedContact.industry || "—",
                      selectedContact.regions.length ? selectedContact.regions.join(", ") : "",
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </dd>
                </div>
                <div>
                  <dt>Unsubscribe link (opaque token)</dt>
                  <dd>
                    <Link
                      className="ops-textlink"
                      href={`/unsubscribe?token=${encodeURIComponent(selectedContact.unsubscribeToken)}`}
                      target="_blank"
                    >
                      Open unsubscribe page ↗
                    </Link>
                  </dd>
                </div>
              </dl>

              {canEdit && (
                <div className="ops-actions">
                  <button
                    type="button"
                    disabled={
                      busy ||
                      selectedContact.suppressionReason === "bounced" ||
                      selectedContact.suppressionReason === "complained"
                    }
                    onClick={() => void handlePermissionUpdate(selectedContact.id, "opted_in")}
                  >
                    Record explicit opt-in
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handlePermissionUpdate(selectedContact.id, "opted_out")}
                  >
                    Mark opted out
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handlePermissionUpdate(selectedContact.id, "bounced")}
                  >
                    Mark bounced
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handlePermissionUpdate(selectedContact.id, "complained")}
                  >
                    Mark complained
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void handlePermissionUpdate(selectedContact.id, "admin_suppressed")
                    }
                  >
                    Suppress contact
                  </button>
                </div>
              )}

              <div className="ops-detail">
                <div className="ops-section-head">
                  <h3>Provenance events ({selectedContact.events.length})</h3>
                </div>
                <div className="ops-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Source</th>
                        <th>Purpose</th>
                        <th>Linked record</th>
                        <th>Recorded company</th>
                        <th>Opt-in flag</th>
                        <th>Timestamp</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedContact.events.map((ev) => (
                        <tr key={ev.id}>
                          <td>{ev.source}</td>
                          <td>{ev.purpose}</td>
                          <td>{ev.sourceRecordId}</td>
                          <td>{ev.recordedCompany || "—"}</td>
                          <td>
                            {ev.marketingOptIn === true
                              ? `Opted in (${ev.consentCopyVersion})`
                              : ev.marketingOptIn === false
                                ? "Unchecked"
                                : "Not asked / legacy"}
                          </td>
                          <td>{new Date(ev.occurredAt).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="ops-detail">
                <div className="ops-section-head">
                  <h3>Consent &amp; suppression audit history ({selectedContact.consentLog.length})</h3>
                </div>
                {selectedContact.consentLog.length ? (
                  <ol className="ops-activity">
                    {selectedContact.consentLog.map((entry) => (
                      <li key={entry.id}>
                        <span className="ops-bullet" />
                        <div>
                          <strong>
                            {entry.eventType} via {entry.source}
                            {entry.copyVersion ? ` (${entry.copyVersion})` : ""}
                          </strong>
                          <small>Actor: {entry.actor}</small>
                        </div>
                        <time dateTime={entry.at}>{new Date(entry.at).toLocaleString()}</time>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="ops-empty">
                    No consent or suppression transitions recorded (contact remains ineligible).
                  </p>
                )}
              </div>
            </section>
          )}
        </>
      )}

      {tab === "campaigns" && (
        <>
          <section className="ops-section">
            <div className="ops-section-head">
              <h2>{editingCampaignId ? "Edit campaign draft" : "New campaign draft"}</h2>
              {editingCampaignId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingCampaignId("");
                    setCmpName("");
                    setCmpSubject("");
                    setCmpPreheader("");
                    setCmpBody("");
                    setCmpSources([]);
                    setCmpPurposes([]);
                    setCmpSearch("");
                    setCmpSchedule("");
                  }}
                >
                  Cancel edit
                </button>
              )}
            </div>

            <form className="ops-form" onSubmit={handleSaveCampaign}>
              <div className="ops-fields">
                <label>
                  Campaign name *
                  <input
                    required
                    disabled={!canEdit}
                    value={cmpName}
                    onChange={(e) => setCmpName(e.target.value)}
                    placeholder="Q4 Product & Compliance Update"
                  />
                </label>
                <label>
                  Email subject *
                  <input
                    required
                    disabled={!canEdit}
                    value={cmpSubject}
                    onChange={(e) => setCmpSubject(e.target.value)}
                    placeholder="PayStrax onboarding & product update"
                  />
                </label>
                <label>
                  Preheader (optional)
                  <input
                    disabled={!canEdit}
                    value={cmpPreheader}
                    onChange={(e) => setCmpPreheader(e.target.value)}
                    placeholder="Summary line shown in inbox preview"
                  />
                </label>
                <label>
                  Scheduled send (optional UTC)
                  <input
                    type="datetime-local"
                    disabled={!canEdit}
                    value={cmpSchedule}
                    onChange={(e) => setCmpSchedule(e.target.value)}
                  />
                </label>
              </div>

              <label>
                Published marketing email template (optional — managed in Email Templates)
                <select
                  aria-label="Published marketing email template"
                  disabled={!canEdit}
                  value={cmpTemplateId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setCmpTemplateId(nextId);
                    const matched = campaignsData?.publishedMarketingTemplates?.find(
                      (t) => t.templateId === nextId
                    );
                    if (matched) {
                      if (!cmpSubject.trim()) setCmpSubject(matched.subject);
                      if (!cmpPreheader.trim()) setCmpPreheader(matched.preheader);
                    }
                  }}
                >
                  <option value="">None (use plain-text body below)</option>
                  {(campaignsData?.publishedMarketingTemplates || []).map((tpl) => (
                    <option key={tpl.templateId} value={tpl.templateId}>
                      {tpl.name} (v{tpl.versionNumber} · {tpl.subject})
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Message body {cmpTemplateId ? "(fallback note — published template renders HTML + plain text)" : "(plain text — unsubscribe link appended automatically) *"}
                <textarea
                  required={!cmpTemplateId}
                  disabled={!canEdit}
                  rows={4}
                  value={cmpBody}
                  onChange={(e) => setCmpBody(e.target.value)}
                  placeholder="Write factual product updates for explicitly opted-in recipients…"
                />
              </label>

              <fieldset className="ops-repeat">
                <legend>Audience filter (always restricted to opted-in, unsuppressed contacts)</legend>
                <div className="ops-actions" style={{ padding: 0 }}>
                  {SOURCE_OPTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={cmpSources.includes(s)}
                      onClick={() => toggleValue(cmpSources, s, setCmpSources)}
                    >
                      Source: {s}
                    </button>
                  ))}
                </div>
                <div className="ops-actions" style={{ padding: 0 }}>
                  {PURPOSE_OPTIONS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      aria-pressed={cmpPurposes.includes(p)}
                      onClick={() => toggleValue(cmpPurposes, p, setCmpPurposes)}
                    >
                      Purpose: {p}
                    </button>
                  ))}
                </div>
                <label>
                  Keyword filter (optional)
                  <input
                    value={cmpSearch}
                    onChange={(e) => setCmpSearch(e.target.value)}
                    placeholder="Filter by company, industry or email domain"
                  />
                </label>
              </fieldset>

              <div className="ops-actions" style={{ padding: 0 }}>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handlePreviewAudience()}
                >
                  Preview audience &amp; exclusions
                </button>
                {canEdit && (
                  <button type="submit" className="ops-primary" disabled={busy}>
                    {busy ? "Saving…" : editingCampaignId ? "Update draft" : "Save campaign draft"}
                  </button>
                )}
              </div>
            </form>

            {preview && (
              <div className="ops-detail">
                <div className="ops-section-head">
                  <h3>Audience preview</h3>
                  <span className="ops-tag">
                    {preview.eligibleCount} eligible · {preview.excludedTotal} excluded
                  </span>
                </div>
                <dl className="ops-dl">
                  <div>
                    <dt>Total matched</dt>
                    <dd>{preview.matchedCount}</dd>
                  </div>
                  <div>
                    <dt>Eligible recipients</dt>
                    <dd>{preview.eligibleCount}</dd>
                  </div>
                  <div>
                    <dt>Excluded · No consent</dt>
                    <dd>{preview.excludedCounts.no_consent}</dd>
                  </div>
                  <div>
                    <dt>Excluded · Opted out</dt>
                    <dd>{preview.excludedCounts.opted_out}</dd>
                  </div>
                  <div>
                    <dt>Excluded · Bounced / Complained</dt>
                    <dd>
                      {preview.excludedCounts.bounced} / {preview.excludedCounts.complained}
                    </dd>
                  </div>
                  <div>
                    <dt>Excluded · Suppressed / Delivered</dt>
                    <dd>
                      {preview.excludedCounts.admin_suppressed} /{" "}
                      {preview.excludedCounts.already_delivered}
                    </dd>
                  </div>
                </dl>
                {preview.eligiblePreview.length > 0 && (
                  <div className="ops-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>Eligible email</th>
                          <th>Company</th>
                          <th>Sources</th>
                          <th>Consent version</th>
                        </tr>
                      </thead>
                      <tbody>
                        {preview.eligiblePreview.map((r) => (
                          <tr key={r.id}>
                            <td>{r.email}</td>
                            <td>{r.companies.join(" · ") || "—"}</td>
                            <td>{r.sources.join(", ")}</td>
                            <td>{r.consentCopyVersion || "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </section>

          <section className="ops-section">
            <div className="ops-section-head">
              <h2>Saved campaign drafts</h2>
              {canEdit && (
                <label style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <span>Idempotency key (optional)</span>
                  <input
                    style={{ width: 210, minHeight: 32, padding: "4px 8px" }}
                    value={jobKeyInput}
                    onChange={(e) => setJobKeyInput(e.target.value)}
                    placeholder="Auto-generated if empty"
                  />
                </label>
              )}
            </div>

            {campaignsData?.campaigns.length ? (
              <div className="ops-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Campaign</th>
                      <th>Status</th>
                      <th>Eligible / Excluded</th>
                      <th>Activation</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {campaignsData.campaigns.map((c) => (
                      <tr key={c.id}>
                        <td>
                          <strong>{c.name}</strong>
                          <small>{c.subject}</small>
                          {c.templateId && (
                            <small>
                              Template: {campaignsData?.publishedMarketingTemplates?.find((t) => t.templateId === c.templateId)?.name || c.templateId}
                            </small>
                          )}
                          {c.scheduledFor && (
                            <small>Scheduled: {new Date(c.scheduledFor).toLocaleString()}</small>
                          )}
                        </td>
                        <td>
                          <span className="ops-tag">{c.status}</span>
                        </td>
                        <td>
                          <strong>
                            {c.audienceSummary.eligibleCount} eligible /{" "}
                            {c.audienceSummary.excludedTotal} excluded
                          </strong>
                          <small>{formatExcluded(c.audienceSummary.excludedCounts)}</small>
                        </td>
                        <td>
                          <span className="ops-tag">
                            {c.deliveryActivated ? "Activated (publisher)" : "Disabled (default)"}
                          </span>
                        </td>
                        <td>
                          <div className="ops-actions" style={{ padding: 0 }}>
                            {canEdit && (
                              <>
                                <button type="button" onClick={() => loadCampaignIntoForm(c)}>
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  className="ops-primary"
                                  disabled={busy}
                                  onClick={() => void handleRunJob(c.id, "dry_run")}
                                >
                                  Run dry-run
                                </button>
                              </>
                            )}
                            {isPublisher && (
                              <>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => void handleToggleActivation(c)}
                                >
                                  {c.deliveryActivated ? "Deactivate" : "Activate delivery"}
                                </button>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => void handleRunJob(c.id, "live")}
                                >
                                  Test live gate
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="ops-empty">No campaign drafts created yet.</p>
            )}

            {lastDryRunUrls.length > 0 && (
              <div className="ops-detail">
                <div className="ops-section-head">
                  <h3>Dry-run unsubscribe verification links (opaque tokens, zero sends)</h3>
                </div>
                <ol className="ops-activity">
                  {lastDryRunUrls.map((u) => (
                    <li key={u.contactId}>
                      <span className="ops-bullet" />
                      <div>
                        <strong>Contact {u.contactId}</strong>
                        <small>
                          <a href={u.unsubscribeUrl} target="_blank" rel="noopener noreferrer">
                            {u.unsubscribeUrl}
                          </a>
                        </small>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </section>
        </>
      )}

      {tab === "queue" && (
        <>
          <section className="ops-section">
            <div className="ops-section-head">
              <h2>Campaign queue &amp; dry-run execution log</h2>
              <span>{campaignsData?.jobs.length ?? 0} jobs</span>
            </div>
            {campaignsData?.jobs.length ? (
              <div className="ops-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Job</th>
                      <th>Mode / Status</th>
                      <th>Idempotency key</th>
                      <th>Processed / Skipped</th>
                      <th>Excluded breakdown</th>
                      <th>Note</th>
                    </tr>
                  </thead>
                  <tbody>
                    {campaignsData.jobs.map((j) => (
                      <tr key={j.id}>
                        <td>
                          <strong>{j.id}</strong>
                          <small>{j.campaignId}</small>
                        </td>
                        <td>
                          <span className="ops-tag">
                            {j.mode} · {j.status}
                          </span>
                        </td>
                        <td>{j.idempotencyKey}</td>
                        <td>
                          {j.processedCount} / {j.skippedCount}
                        </td>
                        <td>{formatExcluded(j.excludedCounts)}</td>
                        <td style={{ whiteSpace: "normal", minWidth: 240 }}>{j.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="ops-empty">No dry-run or queued campaign jobs recorded yet.</p>
            )}
          </section>

          <section className="ops-section">
            <div className="ops-section-head">
              <h2>Per-contact idempotent delivery records (PII-free IDs)</h2>
              <span>{campaignsData?.recentDeliveries.length ?? 0} records</span>
            </div>
            {campaignsData?.recentDeliveries.length ? (
              <div className="ops-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Delivery ID</th>
                      <th>Contact ID</th>
                      <th>Mode / Status</th>
                      <th>Idempotency key</th>
                      <th>Processed at</th>
                    </tr>
                  </thead>
                  <tbody>
                    {campaignsData.recentDeliveries.map((d) => (
                      <tr key={d.id}>
                        <td>{d.id}</td>
                        <td>{d.contactId}</td>
                        <td>
                          <span className="ops-tag">
                            {d.mode} · {d.status}
                          </span>
                        </td>
                        <td>{d.idempotencyKey}</td>
                        <td>{new Date(d.processedAt).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="ops-empty">No per-contact dry-run deliveries recorded yet.</p>
            )}
          </section>
        </>
      )}
    </>
  );
}
