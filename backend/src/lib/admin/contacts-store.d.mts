export const MARKETING_CONSENT_COPY_VERSION: string;
export const MARKETING_CONSENT_COPY: string;
export const CONTACT_SOURCES: readonly ["application", "signup", "support", "manual"];
export const CONTACT_PURPOSES: readonly [
  "underwriting_inquiry",
  "portal_account",
  "merchant_support",
  "manual_outreach",
];

export type ContactSource = "application" | "signup" | "support" | "manual";
export type ContactPurpose =
  | "underwriting_inquiry"
  | "portal_account"
  | "merchant_support"
  | "manual_outreach";

export interface ContactEventRecord {
  id: string;
  source: ContactSource;
  purpose: ContactPurpose;
  sourceRecordId: string;
  recordedName: string;
  recordedCompany: string;
  recordedWebsite: string;
  recordedIndustry: string;
  recordedRegions: string[];
  marketingOptIn: boolean | null;
  consentCopyVersion: string;
  occurredAt: string;
}

export interface ConsentLogRecord {
  id: number;
  eventType: string;
  source: string;
  copyVersion: string;
  actor: string;
  at: string;
}

export interface ContactRecord {
  id: string;
  email: string;
  name: string;
  company: string;
  companies: string[];
  hasCompanyConflict: boolean;
  website: string;
  industry: string;
  regions: string[];
  sources: ContactSource[];
  purposes: ContactPurpose[];
  marketingStatus: "unknown" | "opted_in" | "opted_out";
  consentSource: string;
  consentCopyVersion: string;
  consentUpdatedAt: string | null;
  suppressed: boolean;
  suppressionReason: "" | "opted_out" | "bounced" | "complained" | "admin_suppressed";
  suppressedAt: string | null;
  eligible: boolean;
  exclusionReason: string | null;
  unsubscribeToken: string;
  createdAt: string;
  updatedAt: string;
  events: ContactEventRecord[];
  consentLog: ConsentLogRecord[];
}

export interface AudienceFilter {
  sources: ContactSource[];
  purposes: ContactPurpose[];
  search: string;
}

export interface ExcludedCounts {
  no_consent: number;
  opted_out: number;
  bounced: number;
  complained: number;
  admin_suppressed: number;
  already_delivered: number;
}

export interface CampaignJobRecord {
  id: string;
  campaignId: string;
  idempotencyKey: string;
  mode: "dry_run" | "live";
  status: "queued" | "completed" | "blocked" | "failed";
  scheduledFor?: string | null;
  matchedCount: number;
  eligibleCount: number;
  excludedCounts: ExcludedCounts;
  processedCount: number;
  skippedCount: number;
  transportMode: string;
  createdBy?: string;
  createdAt?: string;
  completedAt?: string | null;
  note: string;
}

export interface CampaignRecord {
  id: string;
  name: string;
  subject: string;
  preheader: string;
  bodyText: string;
  templateId: string;
  templateVersionId: string;
  audienceFilter: AudienceFilter;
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
  jobs: CampaignJobRecord[];
}

export function normalizeEmail(raw: string): string;
export function verifyUnsubscribeToken(token: string): {
  valid: boolean;
  contactId?: string;
  alreadyOptedOut?: boolean;
};
export function processUnsubscribeToken(token: string): {
  ok: boolean;
  reason?: string;
  contactId?: string;
};
export function recordFirstPartyContactTx(
  db: unknown,
  input: {
    email: string;
    name?: string;
    company?: string;
    website?: string;
    industry?: string;
    regions?: string[];
    source: ContactSource;
    purpose: ContactPurpose;
    sourceRecordId: string;
    occurredAt?: string;
    marketingOptIn?: boolean | null;
    consentCopyVersion?: string;
    actor?: string;
    writeAudit?: boolean;
  }
): { contactId: string; createdContact: boolean; eventAdded: boolean };
export function recordFirstPartyContact(input: {
  email: string;
  name?: string;
  company?: string;
  website?: string;
  industry?: string;
  regions?: string[];
  source: ContactSource;
  purpose: ContactPurpose;
  sourceRecordId: string;
  occurredAt?: string;
  marketingOptIn?: boolean | null;
  consentCopyVersion?: string;
  actor?: string;
  writeAudit?: boolean;
}): { contactId: string; createdContact: boolean; eventAdded: boolean };
export function updateContactPermission(input: {
  contactId: string;
  action: "opted_in" | "opted_out" | "bounced" | "complained" | "admin_suppressed";
  consentCopyVersion?: string;
  consentSource?: string;
  actor: string;
}): { ok: true; contactId: string };
export function listContacts(filters?: {
  search?: string;
  source?: string;
  purpose?: string;
  permission?: string;
  sources?: string[];
  purposes?: string[];
}): {
  contacts: ContactRecord[];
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
};
export function backfillFirstPartyContacts(actor?: string): {
  scanned: number;
  contactsCreated: number;
  eventsAdded: number;
  skippedDuplicates: number;
};
export function previewCampaignAudience(
  rawFilter?: Partial<AudienceFilter>,
  campaignId?: string,
  mode?: "dry_run" | "live"
): {
  filter: AudienceFilter;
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
    sources: ContactSource[];
    purposes: ContactPurpose[];
    consentCopyVersion: string;
    consentUpdatedAt: string | null;
  }>;
};
export function createCampaignDraft(
  input: {
    name: string;
    subject: string;
    preheader?: string;
    bodyText: string;
    templateId?: string;
    templateVersionId?: string;
    audienceFilter?: Partial<AudienceFilter>;
    scheduledFor?: string | null;
  },
  actor: string
): string;
export function updateCampaignDraft(
  campaignId: string,
  input: {
    name: string;
    subject: string;
    preheader?: string;
    bodyText: string;
    templateId?: string;
    templateVersionId?: string;
    audienceFilter?: Partial<AudienceFilter>;
    scheduledFor?: string | null;
  },
  actor: string
): { ok: true; id: string };
export function setCampaignActivation(
  campaignId: string,
  activated: boolean,
  actor: string
): { ok: true; id: string; deliveryActivated: boolean };
export function listCampaigns(): {
  campaigns: CampaignRecord[];
  jobs: CampaignJobRecord[];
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
};
export function runCampaignJob(input: {
  campaignId: string;
  mode: "dry_run" | "live";
  idempotencyKey?: string;
  actor: string;
  transportStatus: { mode: string; configured: boolean; reason: string };
  origin?: string;
}): {
  replayed: boolean;
  blocked?: boolean;
  job: CampaignJobRecord;
  unsubscribePreviewUrls: Array<{
    contactId: string;
    company?: string;
    name?: string;
    unsubscribeUrl: string;
  }>;
};
