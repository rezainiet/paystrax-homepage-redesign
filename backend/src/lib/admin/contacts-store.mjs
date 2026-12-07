import { createHmac, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { atomic, audit, database } from './database.mjs';

export const MARKETING_CONSENT_COPY_VERSION = 'mkt-optin-2026-12-v1';
export const MARKETING_CONSENT_COPY =
  'Send occasional PayStrax product updates and market notices (optional, separate from underwriting, signup verification, and support emails).';

export const CONTACT_SOURCES = ['application', 'signup', 'support', 'manual'];
export const CONTACT_PURPOSES = [
  'underwriting_inquiry',
  'portal_account',
  'merchant_support',
  'manual_outreach',
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(raw) {
  const value = String(raw || '').trim().toLowerCase();
  if (!EMAIL_RE.test(value) || value.length > 254) {
    throw new Error('Enter a valid email address.');
  }
  return value;
}

function cleanText(raw, max) {
  const s = typeof raw === 'string' ? raw.trim() : '';
  if (s.length > max) return s.slice(0, max);
  return s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '');
}

function cleanRegions(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const item of raw) {
    const v = cleanText(item, 60);
    if (v && !out.includes(v)) out.push(v);
    if (out.length >= 12) break;
  }
  return out;
}

function parseJsonArray(raw) {
  try {
    const parsed = JSON.parse(String(raw || '[]'));
    return Array.isArray(parsed) ? parsed.filter(v => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

export function isContactEligible(row) {
  return (
    row.marketing_status === 'opted_in' &&
    Number(row.suppressed) === 0 &&
    String(row.suppression_reason || '') === ''
  );
}

export function exclusionReasonForContact(row) {
  if (Number(row.suppressed) === 1 || row.suppression_reason) {
    const r = String(row.suppression_reason || 'admin_suppressed');
    if (r === 'bounced') return 'bounced';
    if (r === 'complained') return 'complained';
    if (r === 'opted_out') return 'opted_out';
    return 'admin_suppressed';
  }
  if (row.marketing_status === 'opted_out') return 'opted_out';
  if (row.marketing_status !== 'opted_in') return 'no_consent';
  return null;
}

function signUnsubscribe(contactId, secret) {
  return createHmac('sha256', String(secret))
    .update(`circuspay:unsubscribe:v1:${contactId}`)
    .digest('hex');
}

export function createUnsubscribeToken(contactId, secret) {
  const sig = signUnsubscribe(contactId, secret);
  return Buffer.from(`${contactId}.${sig}`, 'utf8').toString('base64url');
}

export function verifyUnsubscribeToken(token) {
  if (typeof token !== 'string' || token.length < 32 || token.length > 256) {
    return { valid: false };
  }
  let decoded = '';
  try {
    decoded = Buffer.from(token, 'base64url').toString('utf8');
  } catch {
    return { valid: false };
  }
  const dot = decoded.indexOf('.');
  if (dot <= 0) return { valid: false };
  const contactId = decoded.slice(0, dot);
  const sigHex = decoded.slice(dot + 1);
  if (!/^[a-f0-9-]{36}$/i.test(contactId) || !/^[a-f0-9]{64}$/i.test(sigHex)) {
    return { valid: false };
  }
  const db = database();
  const row = db
    .prepare('SELECT id, unsubscribe_secret, marketing_status, suppressed, suppression_reason FROM contacts WHERE id=?')
    .get(contactId);
  if (!row) return { valid: false };
  const expectedHex = signUnsubscribe(contactId, row.unsubscribe_secret);
  const matched = timingSafeEqual(Buffer.from(expectedHex, 'hex'), Buffer.from(sigHex, 'hex'));
  if (!matched) return { valid: false };
  return {
    valid: true,
    contactId: String(row.id),
    alreadyOptedOut:
      row.marketing_status === 'opted_out' ||
      (Number(row.suppressed) === 1 && row.suppression_reason === 'opted_out'),
  };
}

export function processUnsubscribeToken(token) {
  const check = verifyUnsubscribeToken(token);
  if (!check.valid || !check.contactId) {
    return { ok: false, reason: 'invalid_token' };
  }
  const now = new Date().toISOString();
  return atomic(db => {
    const row = db
      .prepare('SELECT id, suppressed, suppression_reason FROM contacts WHERE id=?')
      .get(check.contactId);
    if (!row) return { ok: false, reason: 'invalid_token' };
    // Never downgrade bounce/complaint suppression; otherwise enforce opted_out suppression.
    const nextReason =
      row.suppression_reason === 'bounced' || row.suppression_reason === 'complained'
        ? String(row.suppression_reason)
        : 'opted_out';
    db.prepare(
      `UPDATE contacts
       SET marketing_status='opted_out',
           consent_source='unsubscribe_link',
           consent_updated_at=?,
           suppressed=1,
           suppression_reason=?,
           suppressed_at=COALESCE(suppressed_at, ?),
           updated_at=?
       WHERE id=?`
    ).run(now, nextReason, now, now, check.contactId);
    db.prepare(
      `INSERT INTO contact_consent_log(contact_id, event_type, source, copy_version, actor, at)
       VALUES(?, 'opted_out', 'unsubscribe_link', '', 'recipient', ?)`
    ).run(check.contactId, now);
    audit('recipient', `Marketing opt-out recorded for contact ${check.contactId}`);
    return { ok: true, contactId: check.contactId };
  });
}

/**
 * Records a first-party contact provenance event transactionally inside an existing DB handle
 * (or starts an atomic transaction if `tx` is not supplied).
 *
 * Strictly enforces:
 * - Deduplication by normalized_email (zero duplicate contacts).
 * - Multiple provenance events preserved in `contact_events` via UNIQUE(contact_id, source, source_record_id).
 * - Never infers missing name or collapses distinct company identities.
 * - Defaults unknown/no consent to ineligible.
 * - Never clears existing opt-out/bounce/complaint/admin suppression on public form submissions.
 * - Never writes PII into audit logs (references contact ID only).
 */
export function recordFirstPartyContactTx(db, input) {
  const email = normalizeEmail(input.email);
  const source = String(input.source || '');
  const purpose = String(input.purpose || '');
  if (!CONTACT_SOURCES.includes(source)) throw new Error('Invalid contact source.');
  if (!CONTACT_PURPOSES.includes(purpose)) throw new Error('Invalid contact purpose.');

  const sourceRecordId = cleanText(input.sourceRecordId, 128);
  if (!sourceRecordId) throw new Error('Source record reference is required.');

  const name = cleanText(input.name, 120);
  const company = cleanText(input.company, 160);
  const website = cleanText(input.website, 1000);
  const industry = cleanText(input.industry, 120);
  const regions = cleanRegions(input.regions);
  const regionsJson = JSON.stringify(regions);
  const occurredAt = cleanText(input.occurredAt, 40) || new Date().toISOString();
  const now = new Date().toISOString();
  const actor = cleanText(input.actor, 160) || source;

  // Explicit opt-in requires boolean `true` AND a consent copy version.
  const explicitOptIn = input.marketingOptIn === true;
  const marketingOptInVal =
    input.marketingOptIn === true ? 1 : input.marketingOptIn === false ? 0 : null;
  const copyVersion = explicitOptIn
    ? cleanText(input.consentCopyVersion, 80) || MARKETING_CONSENT_COPY_VERSION
    : '';

  let existing = db.prepare('SELECT * FROM contacts WHERE normalized_email=?').get(email);
  let contactId;
  let createdContact = false;

  if (!existing) {
    contactId = randomUUID();
    createdContact = true;
    const secret = randomBytes(32).toString('hex');
    const marketingStatus = explicitOptIn ? 'opted_in' : 'unknown';
    db.prepare(
      `INSERT INTO contacts(
        id, normalized_email, name, company, website, industry, regions,
        marketing_status, consent_source, consent_copy_version, consent_updated_at,
        suppressed, suppression_reason, suppressed_at, unsubscribe_secret, created_at, updated_at
      ) VALUES(?,?,?,?,?,?,?,?,?,?,?,0,'',NULL,?,?,?)`
    ).run(
      contactId,
      email,
      name,
      company,
      website,
      industry,
      regionsJson,
      marketingStatus,
      explicitOptIn ? source : '',
      copyVersion,
      explicitOptIn ? occurredAt : null,
      secret,
      occurredAt,
      now
    );

    if (explicitOptIn) {
      db.prepare(
        `INSERT INTO contact_consent_log(contact_id, event_type, source, copy_version, actor, at)
         VALUES(?, 'opted_in', ?, ?, ?, ?)`
      ).run(contactId, source, copyVersion, actor, occurredAt);
    }
  } else {
    contactId = String(existing.id);
    // Fill ONLY missing fields; NEVER collapse/overwrite an existing distinct company or name!
    const nextName = existing.name || name;
    const nextCompany = existing.company || company;
    const nextWebsite = existing.website || website;
    const nextIndustry = existing.industry || industry;
    const mergedRegions = [...new Set([...parseJsonArray(existing.regions), ...regions])].slice(0, 12);
    const mergedRegionsJson = JSON.stringify(mergedRegions);

    // Sticky suppression rule: once opted_out or suppressed (bounced/complained/admin_suppressed),
    // passive or public form submissions NEVER clear suppression or flip contact back to eligible!
    const isSuppressed = Number(existing.suppressed) === 1 || existing.marketing_status === 'opted_out';
    let nextStatus = String(existing.marketing_status);
    let nextConsentSource = String(existing.consent_source || '');
    let nextCopyVersion = String(existing.consent_copy_version || '');
    let nextConsentAt = existing.consent_updated_at ? String(existing.consent_updated_at) : null;

    if (explicitOptIn && !isSuppressed && existing.marketing_status === 'unknown') {
      nextStatus = 'opted_in';
      nextConsentSource = source;
      nextCopyVersion = copyVersion;
      nextConsentAt = occurredAt;
      db.prepare(
        `INSERT INTO contact_consent_log(contact_id, event_type, source, copy_version, actor, at)
         VALUES(?, 'opted_in', ?, ?, ?, ?)`
      ).run(contactId, source, copyVersion, actor, occurredAt);
    }

    db.prepare(
      `UPDATE contacts
       SET name=?, company=?, website=?, industry=?, regions=?,
           marketing_status=?, consent_source=?, consent_copy_version=?, consent_updated_at=?,
           updated_at=?
       WHERE id=?`
    ).run(
      nextName,
      nextCompany,
      nextWebsite,
      nextIndustry,
      mergedRegionsJson,
      nextStatus,
      nextConsentSource,
      nextCopyVersion,
      nextConsentAt,
      now,
      contactId
    );
  }

  const insertedEvent = db
    .prepare(
      `INSERT OR IGNORE INTO contact_events(
        id, contact_id, source, purpose, source_record_id,
        recorded_name, recorded_company, recorded_website, recorded_industry, recorded_regions,
        marketing_opt_in, consent_copy_version, occurred_at
      ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)`
    )
    .run(
      randomUUID(),
      contactId,
      source,
      purpose,
      sourceRecordId,
      name,
      company,
      website,
      industry,
      regionsJson,
      marketingOptInVal,
      copyVersion,
      occurredAt
    );

  const eventAdded = Number(insertedEvent.changes) === 1;
  if (eventAdded && input.writeAudit !== false) {
    audit(actor, `Recorded ${source} contact provenance (${purpose}) for contact ${contactId}`);
  }

  return { contactId, createdContact, eventAdded };
}

export function recordFirstPartyContact(input) {
  return atomic(db => recordFirstPartyContactTx(db, input));
}

export function updateContactPermission({ contactId, action, consentCopyVersion, consentSource, actor }) {
  const id = cleanText(contactId, 64);
  if (!id) throw new Error('Contact ID is required.');
  const allowedActions = ['opted_in', 'opted_out', 'bounced', 'complained', 'admin_suppressed'];
  if (!allowedActions.includes(action)) {
    throw new Error('Invalid permission or suppression action.');
  }
  const now = new Date().toISOString();
  const actorLabel = cleanText(actor, 160) || 'admin';
  const sourceLabel = cleanText(consentSource, 60) || 'manual';

  return atomic(db => {
    const row = db.prepare('SELECT * FROM contacts WHERE id=?').get(id);
    if (!row) throw new Error('Contact not found.');

    if (action === 'opted_in') {
      if (row.suppression_reason === 'bounced' || row.suppression_reason === 'complained') {
        throw new Error(
          `Cannot mark a ${row.suppression_reason} contact eligible for marketing delivery.`
        );
      }
      const version = cleanText(consentCopyVersion, 80);
      if (!version) {
        throw new Error('Consent copy version is required to record explicit opt-in.');
      }
      db.prepare(
        `UPDATE contacts
         SET marketing_status='opted_in',
             consent_source=?,
             consent_copy_version=?,
             consent_updated_at=?,
             suppressed=0,
             suppression_reason='',
             suppressed_at=NULL,
             updated_at=?
         WHERE id=?`
      ).run(sourceLabel, version, now, now, id);
      db.prepare(
        `INSERT INTO contact_consent_log(contact_id, event_type, source, copy_version, actor, at)
         VALUES(?, 'opted_in', ?, ?, ?, ?)`
      ).run(id, sourceLabel, version, actorLabel, now);
      audit(actorLabel, `Recorded explicit marketing opt-in (${version}) for contact ${id}`);
    } else {
      const nextStatus = action === 'opted_out' ? 'opted_out' : String(row.marketing_status === 'opted_in' ? 'opted_out' : row.marketing_status);
      db.prepare(
        `UPDATE contacts
         SET marketing_status=?,
             consent_source=?,
             consent_updated_at=?,
             suppressed=1,
             suppression_reason=?,
             suppressed_at=?,
             updated_at=?
         WHERE id=?`
      ).run(nextStatus, sourceLabel, now, action, now, now, id);
      db.prepare(
        `INSERT INTO contact_consent_log(contact_id, event_type, source, copy_version, actor, at)
         VALUES(?, ?, ?, '', ?, ?)`
      ).run(id, action, sourceLabel, actorLabel, now);
      audit(actorLabel, `Applied ${action} suppression to contact ${id}`);
    }
    return { ok: true, contactId: id };
  });
}

function hydrateContacts(db) {
  const rows = db.prepare('SELECT * FROM contacts ORDER BY updated_at DESC').all();
  const events = db.prepare('SELECT * FROM contact_events ORDER BY occurred_at DESC').all();
  const logs = db.prepare('SELECT * FROM contact_consent_log ORDER BY id DESC').all();

  const eventsByContact = new Map();
  for (const e of events) {
    const cid = String(e.contact_id);
    if (!eventsByContact.has(cid)) eventsByContact.set(cid, []);
    eventsByContact.get(cid).push({
      id: String(e.id),
      source: String(e.source),
      purpose: String(e.purpose),
      sourceRecordId: String(e.source_record_id),
      recordedName: String(e.recorded_name || ''),
      recordedCompany: String(e.recorded_company || ''),
      recordedWebsite: String(e.recorded_website || ''),
      recordedIndustry: String(e.recorded_industry || ''),
      recordedRegions: parseJsonArray(e.recorded_regions),
      marketingOptIn: e.marketing_opt_in === null ? null : Number(e.marketing_opt_in) === 1,
      consentCopyVersion: String(e.consent_copy_version || ''),
      occurredAt: String(e.occurred_at),
    });
  }

  const logsByContact = new Map();
  for (const l of logs) {
    const cid = String(l.contact_id);
    if (!logsByContact.has(cid)) logsByContact.set(cid, []);
    logsByContact.get(cid).push({
      id: Number(l.id),
      eventType: String(l.event_type),
      source: String(l.source),
      copyVersion: String(l.copy_version || ''),
      actor: String(l.actor),
      at: String(l.at),
    });
  }

  return rows.map(row => {
    const cid = String(row.id);
    const evs = eventsByContact.get(cid) || [];
    const distinctCompanies = [];
    const seenCompanyLower = new Set();
    for (const candidate of [String(row.company || ''), ...evs.map(e => e.recordedCompany)]) {
      const trimmed = candidate.trim();
      if (trimmed && !seenCompanyLower.has(trimmed.toLowerCase())) {
        seenCompanyLower.add(trimmed.toLowerCase());
        distinctCompanies.push(trimmed);
      }
    }
    const sources = [...new Set(evs.map(e => e.source))];
    const purposes = [...new Set(evs.map(e => e.purpose))];
    const eligible = isContactEligible(row);
    const exclusionReason = exclusionReasonForContact(row);

    return {
      id: cid,
      email: String(row.normalized_email),
      name: String(row.name || ''),
      company: String(row.company || ''),
      companies: distinctCompanies,
      hasCompanyConflict: distinctCompanies.length > 1,
      website: String(row.website || ''),
      industry: String(row.industry || ''),
      regions: parseJsonArray(row.regions),
      sources,
      purposes,
      marketingStatus: String(row.marketing_status),
      consentSource: String(row.consent_source || ''),
      consentCopyVersion: String(row.consent_copy_version || ''),
      consentUpdatedAt: row.consent_updated_at ? String(row.consent_updated_at) : null,
      suppressed: Number(row.suppressed) === 1,
      suppressionReason: String(row.suppression_reason || ''),
      suppressedAt: row.suppressed_at ? String(row.suppressed_at) : null,
      eligible,
      exclusionReason,
      unsubscribeToken: createUnsubscribeToken(cid, row.unsubscribe_secret),
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
      events: evs,
      consentLog: logsByContact.get(cid) || [],
    };
  });
}

function matchesFilter(contact, filters) {
  const q = cleanText(filters?.search || '', 120).toLowerCase();
  if (q) {
    const hay = [
      contact.email,
      contact.name,
      contact.company,
      ...contact.companies,
      contact.industry,
      contact.website,
      ...contact.sources,
      ...contact.purposes,
    ]
      .join(' ')
      .toLowerCase();
    if (!hay.includes(q)) return false;
  }

  const sources = Array.isArray(filters?.sources)
    ? filters.sources.filter(Boolean)
    : filters?.source && filters.source !== 'all'
      ? [filters.source]
      : [];
  if (sources.length > 0 && !sources.some(s => contact.sources.includes(s))) {
    return false;
  }

  const purposes = Array.isArray(filters?.purposes)
    ? filters.purposes.filter(Boolean)
    : filters?.purpose && filters.purpose !== 'all'
      ? [filters.purpose]
      : [];
  if (purposes.length > 0 && !purposes.some(p => contact.purposes.includes(p))) {
    return false;
  }

  const perm = String(filters?.permission || 'all');
  if (perm === 'eligible' && !contact.eligible) return false;
  if (perm === 'ineligible' && contact.eligible) return false;
  if (perm === 'opted_in' && contact.marketingStatus !== 'opted_in') return false;
  if (perm === 'unknown' && contact.marketingStatus !== 'unknown') return false;
  if (perm === 'opted_out' && contact.marketingStatus !== 'opted_out' && contact.suppressionReason !== 'opted_out') return false;
  if (perm === 'bounced' && contact.suppressionReason !== 'bounced') return false;
  if (perm === 'complained' && contact.suppressionReason !== 'complained') return false;
  if (perm === 'admin_suppressed' && contact.suppressionReason !== 'admin_suppressed') return false;

  return true;
}

export function listContacts(filters = {}) {
  const db = database();
  const all = hydrateContacts(db);
  const filtered = all.filter(c => matchesFilter(c, filters));

  const summary = {
    total: all.length,
    eligible: all.filter(c => c.eligible).length,
    noConsent: all.filter(c => c.exclusionReason === 'no_consent').length,
    optedOut: all.filter(c => c.exclusionReason === 'opted_out').length,
    bounced: all.filter(c => c.exclusionReason === 'bounced').length,
    complained: all.filter(c => c.exclusionReason === 'complained').length,
    adminSuppressed: all.filter(c => c.exclusionReason === 'admin_suppressed').length,
    companyConflicts: all.filter(c => c.hasCompanyConflict).length,
  };

  return { contacts: filtered, summary };
}

/**
 * Idempotent migration/backfill from existing first-party tables (`applications`,
 * `merchant_users`, `merchant_tickets`). NEVER infers marketing permission!
 */
export function backfillFirstPartyContacts(actor = 'local-migration') {
  return atomic(db => {
    let scanned = 0;
    let contactsCreated = 0;
    let eventsAdded = 0;
    let skippedDuplicates = 0;

    // 1. Existing merchant underwriting applications
    const apps = db.prepare('SELECT reference, payload, at FROM applications ORDER BY at ASC').all();
    for (const row of apps) {
      scanned += 1;
      let payload = {};
      try {
        payload = JSON.parse(String(row.payload || '{}'));
      } catch {
        continue;
      }
      if (!payload.email || !EMAIL_RE.test(String(payload.email).trim().toLowerCase())) continue;
      const res = recordFirstPartyContactTx(db, {
        email: payload.email,
        company: payload.company || '',
        website: payload.website || '',
        industry: payload.industry || '',
        regions: Array.isArray(payload.regions) ? payload.regions : [],
        source: 'application',
        purpose: 'underwriting_inquiry',
        sourceRecordId: String(row.reference),
        occurredAt: String(row.at),
        marketingOptIn: null, // NEVER infer marketing permission on historical records!
        actor,
        writeAudit: false,
      });
      if (res.createdContact) contactsCreated += 1;
      if (res.eventAdded) eventsAdded += 1;
      else skippedDuplicates += 1;
    }

    // 2. Existing merchant accounts (if table exists)
    const hasMerchants = db
      .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='merchant_users'")
      .get();
    if (hasMerchants) {
      const users = db
        .prepare('SELECT id, email, company, email_verified_at FROM merchant_users ORDER BY id ASC')
        .all();
      for (const u of users) {
        scanned += 1;
        const res = recordFirstPartyContactTx(db, {
          email: u.email,
          company: u.company || '',
          source: 'signup',
          purpose: 'portal_account',
          sourceRecordId: String(u.id),
          occurredAt: u.email_verified_at ? String(u.email_verified_at) : new Date().toISOString(),
          marketingOptIn: null, // NEVER infer marketing permission!
          actor,
          writeAudit: false,
        });
        if (res.createdContact) contactsCreated += 1;
        if (res.eventAdded) eventsAdded += 1;
        else skippedDuplicates += 1;
      }
    }

    // 3. Existing merchant support tickets (if table exists)
    const hasTickets = db
      .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='merchant_tickets'")
      .get();
    if (hasTickets && hasMerchants) {
      const tickets = db
        .prepare(
          'SELECT t.id, t.created, u.email, u.company FROM merchant_tickets t JOIN merchant_users u ON u.id=t.merchant ORDER BY t.created ASC'
        )
        .all();
      for (const t of tickets) {
        scanned += 1;
        const res = recordFirstPartyContactTx(db, {
          email: t.email,
          company: t.company || '',
          source: 'support',
          purpose: 'merchant_support',
          sourceRecordId: String(t.id),
          occurredAt: String(t.created),
          marketingOptIn: null, // NEVER infer marketing permission!
          actor,
          writeAudit: false,
        });
        if (res.createdContact) contactsCreated += 1;
        if (res.eventAdded) eventsAdded += 1;
        else skippedDuplicates += 1;
      }
    }

    audit(
      cleanText(actor, 120) || 'local-migration',
      `Ran first-party contacts backfill (scanned=${scanned}, created=${contactsCreated}, events=${eventsAdded}, duplicates_skipped=${skippedDuplicates})`
    );
    return { scanned, contactsCreated, eventsAdded, skippedDuplicates };
  });
}

function normalizeAudienceFilter(raw) {
  const f = raw && typeof raw === 'object' ? raw : {};
  const sources = Array.isArray(f.sources)
    ? [...new Set(f.sources.filter(s => CONTACT_SOURCES.includes(String(s))))]
    : [];
  const purposes = Array.isArray(f.purposes)
    ? [...new Set(f.purposes.filter(p => CONTACT_PURPOSES.includes(String(p))))]
    : [];
  const search = cleanText(f.search || '', 120);
  return { sources, purposes, search };
}

export function previewCampaignAudience(rawFilter = {}, campaignId = '', mode = 'dry_run') {
  const db = database();
  const filter = normalizeAudienceFilter(rawFilter);
  const all = hydrateContacts(db);
  const matched = all.filter(c => matchesFilter(c, { ...filter, permission: 'all' }));

  const alreadyDelivered = new Set();
  if (campaignId) {
    const prior = db
      .prepare("SELECT contact_id FROM campaign_deliveries WHERE campaign_id=? AND mode=? AND status IN ('dry_run','sent')")
      .all(campaignId, mode);
    for (const p of prior) alreadyDelivered.add(String(p.contact_id));
  }

  const excludedCounts = {
    no_consent: 0,
    opted_out: 0,
    bounced: 0,
    complained: 0,
    admin_suppressed: 0,
    already_delivered: 0,
  };
  const eligible = [];

  for (const contact of matched) {
    if (contact.exclusionReason) {
      excludedCounts[contact.exclusionReason] = (excludedCounts[contact.exclusionReason] || 0) + 1;
      continue;
    }
    if (alreadyDelivered.has(contact.id)) {
      excludedCounts.already_delivered += 1;
      continue;
    }
    eligible.push({
      id: contact.id,
      email: contact.email,
      name: contact.name,
      company: contact.company,
      companies: contact.companies,
      sources: contact.sources,
      purposes: contact.purposes,
      consentCopyVersion: contact.consentCopyVersion,
      consentUpdatedAt: contact.consentUpdatedAt,
    });
  }

  return {
    filter,
    matchedCount: matched.length,
    eligibleCount: eligible.length,
    excludedTotal: matched.length - eligible.length,
    excludedCounts,
    eligiblePreview: eligible.slice(0, 50),
  };
}

export function createCampaignDraft(input, actor) {
  const name = cleanText(input.name, 120);
  const subject = cleanText(input.subject, 160);
  const preheader = cleanText(input.preheader, 200);
  const bodyText = cleanText(input.bodyText, 8000);
  const templateId = cleanText(input.templateId || '', 64);
  const templateVersionId = cleanText(input.templateVersionId || '', 64);
  if (!name || !subject || (!bodyText && !templateId)) {
    throw new Error('Campaign name, subject, and message body or published template are required.');
  }
  const filter = normalizeAudienceFilter(input.audienceFilter);
  let scheduledFor = null;
  if (input.scheduledFor) {
    const d = new Date(String(input.scheduledFor));
    if (Number.isNaN(d.getTime())) throw new Error('Enter a valid schedule date and time.');
    scheduledFor = d.toISOString();
  }
  const now = new Date().toISOString();
  const id = 'cmp-' + randomUUID();
  const status = scheduledFor ? 'scheduled' : 'draft';

  return atomic(db => {
    db.prepare(
      `INSERT INTO campaigns(
        id, name, subject, preheader, body_text, audience_filter,
        status, delivery_activated, activated_by, activated_at, scheduled_for,
        created_by, updated_by, created_at, updated_at, template_id, template_version_id
      ) VALUES(?,?,?,?,?,?,?,0,NULL,NULL,?,?,?,?,?,?,?)`
    ).run(
      id,
      name,
      subject,
      preheader,
      bodyText || '(Rendered from published marketing email template)',
      JSON.stringify(filter),
      status,
      scheduledFor,
      actor,
      actor,
      now,
      now,
      templateId,
      templateVersionId
    );
    audit(actor, `Created campaign draft ${id} (${status}${templateId ? `, template=${templateId}` : ''})`);
    return id;
  });
}

export function updateCampaignDraft(campaignId, input, actor) {
  const id = cleanText(campaignId, 64);
  const name = cleanText(input.name, 120);
  const subject = cleanText(input.subject, 160);
  const preheader = cleanText(input.preheader, 200);
  const bodyText = cleanText(input.bodyText, 8000);
  const templateId = cleanText(input.templateId || '', 64);
  const templateVersionId = cleanText(input.templateVersionId || '', 64);
  if (!id || !name || !subject || (!bodyText && !templateId)) {
    throw new Error('Campaign ID, name, subject, and message body or published template are required.');
  }
  const filter = normalizeAudienceFilter(input.audienceFilter);
  let scheduledFor = null;
  if (input.scheduledFor) {
    const d = new Date(String(input.scheduledFor));
    if (Number.isNaN(d.getTime())) throw new Error('Enter a valid schedule date and time.');
    scheduledFor = d.toISOString();
  }
  const now = new Date().toISOString();

  return atomic(db => {
    const existing = db.prepare('SELECT id, status FROM campaigns WHERE id=?').get(id);
    if (!existing) throw new Error('Campaign draft not found.');
    const nextStatus = scheduledFor ? 'scheduled' : existing.status === 'scheduled' ? 'draft' : String(existing.status);
    db.prepare(
      `UPDATE campaigns
       SET name=?, subject=?, preheader=?, body_text=?, audience_filter=?,
           status=?, scheduled_for=?, updated_by=?, updated_at=?, template_id=?, template_version_id=?
       WHERE id=?`
    ).run(
      name,
      subject,
      preheader,
      bodyText || '(Rendered from published marketing email template)',
      JSON.stringify(filter),
      nextStatus,
      scheduledFor,
      actor,
      now,
      templateId,
      templateVersionId,
      id
    );
    audit(actor, `Updated campaign draft ${id}`);
    return { ok: true, id };
  });
}

export function setCampaignActivation(campaignId, activated, actor) {
  const id = cleanText(campaignId, 64);
  if (!id) throw new Error('Campaign ID is required.');
  const flag = activated ? 1 : 0;
  const now = new Date().toISOString();

  return atomic(db => {
    const existing = db.prepare('SELECT id FROM campaigns WHERE id=?').get(id);
    if (!existing) throw new Error('Campaign not found.');
    db.prepare(
      `UPDATE campaigns
       SET delivery_activated=?, activated_by=?, activated_at=?, updated_by=?, updated_at=?
       WHERE id=?`
    ).run(flag, flag ? actor : null, flag ? now : null, actor, now, id);
    audit(actor, `${flag ? 'Activated' : 'Deactivated'} per-campaign delivery flag for ${id}`);
    return { ok: true, id, deliveryActivated: Boolean(flag) };
  });
}

export function listCampaigns() {
  const db = database();
  const rows = db.prepare('SELECT * FROM campaigns ORDER BY updated_at DESC LIMIT 100').all();
  const jobs = db.prepare('SELECT * FROM campaign_jobs ORDER BY created_at DESC LIMIT 100').all();
  const deliveries = db.prepare('SELECT * FROM campaign_deliveries ORDER BY processed_at DESC LIMIT 200').all();

  const jobsByCampaign = new Map();
  for (const j of jobs) {
    const cid = String(j.campaign_id);
    if (!jobsByCampaign.has(cid)) jobsByCampaign.set(cid, []);
    jobsByCampaign.get(cid).push({
      id: String(j.id),
      campaignId: cid,
      idempotencyKey: String(j.idempotency_key),
      mode: String(j.mode),
      status: String(j.status),
      scheduledFor: j.scheduled_for ? String(j.scheduled_for) : null,
      matchedCount: Number(j.matched_count),
      eligibleCount: Number(j.eligible_count),
      excludedCounts: JSON.parse(String(j.excluded_counts || '{}')),
      processedCount: Number(j.processed_count),
      skippedCount: Number(j.skipped_count),
      transportMode: String(j.transport_mode),
      createdBy: String(j.created_by),
      createdAt: String(j.created_at),
      completedAt: j.completed_at ? String(j.completed_at) : null,
      note: String(j.note || ''),
    });
  }

  return {
    campaigns: rows.map(r => {
      const filter = normalizeAudienceFilter(JSON.parse(String(r.audience_filter || '{}')));
      const preview = previewCampaignAudience(filter, String(r.id), 'dry_run');
      return {
        id: String(r.id),
        name: String(r.name),
        subject: String(r.subject),
        preheader: String(r.preheader || ''),
        bodyText: String(r.body_text),
        templateId: String(r.template_id || ''),
        templateVersionId: String(r.template_version_id || ''),
        audienceFilter: filter,
        status: String(r.status),
        deliveryActivated: Number(r.delivery_activated) === 1,
        activatedBy: r.activated_by ? String(r.activated_by) : null,
        activatedAt: r.activated_at ? String(r.activated_at) : null,
        scheduledFor: r.scheduled_for ? String(r.scheduled_for) : null,
        createdBy: String(r.created_by),
        updatedBy: String(r.updated_by),
        createdAt: String(r.created_at),
        updatedAt: String(r.updated_at),
        audienceSummary: {
          matchedCount: preview.matchedCount,
          eligibleCount: preview.eligibleCount,
          excludedTotal: preview.excludedTotal,
          excludedCounts: preview.excludedCounts,
        },
        jobs: jobsByCampaign.get(String(r.id)) || [],
      };
    }),
    jobs: jobs.map(j => ({
      id: String(j.id),
      campaignId: String(j.campaign_id),
      idempotencyKey: String(j.idempotency_key),
      mode: String(j.mode),
      status: String(j.status),
      scheduledFor: j.scheduled_for ? String(j.scheduled_for) : null,
      matchedCount: Number(j.matched_count),
      eligibleCount: Number(j.eligible_count),
      excludedCounts: JSON.parse(String(j.excluded_counts || '{}')),
      processedCount: Number(j.processed_count),
      skippedCount: Number(j.skipped_count),
      transportMode: String(j.transport_mode),
      createdBy: String(j.created_by),
      createdAt: String(j.created_at),
      completedAt: j.completed_at ? String(j.completed_at) : null,
      note: String(j.note || ''),
    })),
    recentDeliveries: deliveries.map(d => ({
      id: String(d.id),
      campaignId: String(d.campaign_id),
      jobId: String(d.job_id),
      contactId: String(d.contact_id),
      idempotencyKey: String(d.idempotency_key),
      mode: String(d.mode),
      status: String(d.status),
      skipReason: String(d.skip_reason || ''),
      processedAt: String(d.processed_at),
    })),
  };
}

/**
 * Executes an idempotent campaign queue job (`dry_run` or gated `live`).
 * - Idempotent at BOTH job level (`idempotency_key`) AND per-contact level (`campaignId:mode:contactId`).
 * - Re-checks consent & suppression directly from `contacts` at execution time.
 * - Strictly blocks `live` delivery unless `delivery_activated === 1` AND an approved dedicated
 *   marketing transport is configured (`transportStatus.configured === true`).
 * - Never sends external emails in dry-run or unconfigured mode; never uses OTP auth mail transport.
 */
export function runCampaignJob({ campaignId, mode, idempotencyKey, actor, transportStatus, origin }) {
  const cid = cleanText(campaignId, 64);
  const runMode = mode === 'live' ? 'live' : 'dry_run';
  const jobKey = cleanText(idempotencyKey, 128) || `${cid}:${runMode}:${randomUUID()}`;
  const now = new Date().toISOString();

  return atomic(db => {
    const existingJob = db.prepare('SELECT * FROM campaign_jobs WHERE idempotency_key=?').get(jobKey);
    if (existingJob) {
      return {
        replayed: true,
        job: {
          id: String(existingJob.id),
          campaignId: String(existingJob.campaign_id),
          idempotencyKey: String(existingJob.idempotency_key),
          mode: String(existingJob.mode),
          status: String(existingJob.status),
          matchedCount: Number(existingJob.matched_count),
          eligibleCount: Number(existingJob.eligible_count),
          excludedCounts: JSON.parse(String(existingJob.excluded_counts || '{}')),
          processedCount: Number(existingJob.processed_count),
          skippedCount: Number(existingJob.skipped_count),
          transportMode: String(existingJob.transport_mode),
          note: String(existingJob.note || ''),
        },
        unsubscribePreviewUrls: [],
      };
    }

    const campaign = db.prepare('SELECT * FROM campaigns WHERE id=?').get(cid);
    if (!campaign) throw new Error('Campaign draft not found.');

    const filter = normalizeAudienceFilter(JSON.parse(String(campaign.audience_filter || '{}')));
    const allContacts = hydrateContacts(db);
    const matched = allContacts.filter(c => matchesFilter(c, { ...filter, permission: 'all' }));

    const excludedCounts = {
      no_consent: 0,
      opted_out: 0,
      bounced: 0,
      complained: 0,
      admin_suppressed: 0,
      already_delivered: 0,
    };

    const jobId = 'job-' + randomUUID();

    // Enforce live delivery gate: requires per-campaign activation AND configured marketing transport.
    if (runMode === 'live') {
      const blockedReason =
        Number(campaign.delivery_activated) !== 1
          ? 'Blocked: per-campaign delivery activation is disabled.'
          : !transportStatus?.configured
            ? `Blocked: ${transportStatus?.reason || 'No approved marketing transport configured. Dry-run only.'}`
            : 'Blocked: external marketing dispatch is intentionally disabled in this release candidate.';

      db.prepare(
        `INSERT INTO campaign_jobs(
          id, campaign_id, idempotency_key, mode, status, scheduled_for,
          matched_count, eligible_count, excluded_counts, processed_count, skipped_count,
          transport_mode, created_by, created_at, completed_at, note
        ) VALUES(?,?,?,'live','blocked',?,?,0,?,0,0,?,?,?,?,?)`
      ).run(
        jobId,
        cid,
        jobKey,
        campaign.scheduled_for ? String(campaign.scheduled_for) : null,
        matched.length,
        JSON.stringify(excludedCounts),
        transportStatus?.mode || 'dry_run_only',
        actor,
        now,
        now,
        blockedReason
      );
      audit(actor, `Blocked live campaign job ${jobId} for ${cid}`);
      return {
        replayed: false,
        blocked: true,
        job: {
          id: jobId,
          campaignId: cid,
          idempotencyKey: jobKey,
          mode: 'live',
          status: 'blocked',
          matchedCount: matched.length,
          eligibleCount: 0,
          excludedCounts,
          processedCount: 0,
          skippedCount: 0,
          transportMode: transportStatus?.mode || 'dry_run_only',
          note: blockedReason,
        },
        unsubscribePreviewUrls: [],
      };
    }

    // Dry-run execution: re-verify consent & suppression per contact right at execution time,
    // and enforce per-contact idempotency so retries cannot duplicate a message to the same contact.
    let eligibleCount = 0;
    let processedCount = 0;
    let skippedCount = 0;
    const unsubscribePreviewUrls = [];
    const baseOrigin = cleanText(origin, 200) || 'http://localhost:3000';

    // Insert job header first to satisfy FK from campaign_deliveries
    db.prepare(
      `INSERT INTO campaign_jobs(
        id, campaign_id, idempotency_key, mode, status, scheduled_for,
        matched_count, eligible_count, excluded_counts, processed_count, skipped_count,
        transport_mode, created_by, created_at, completed_at, note
      ) VALUES(?,?,?,'dry_run','queued',?,0,0,'{}',0,0,'dry_run_only',?,?,NULL,'')`
    ).run(
      jobId,
      cid,
      jobKey,
      campaign.scheduled_for ? String(campaign.scheduled_for) : null,
      actor,
      now
    );

    for (const candidate of matched) {
      // Fresh send-time re-check directly against contacts table
      const liveRow = db
        .prepare('SELECT id, marketing_status, suppressed, suppression_reason, unsubscribe_secret FROM contacts WHERE id=?')
        .get(candidate.id);
      if (!liveRow) continue;

      const reason = exclusionReasonForContact(liveRow);
      if (reason) {
        excludedCounts[reason] = (excludedCounts[reason] || 0) + 1;
        skippedCount += 1;
        continue;
      }

      const deliveryKey = `${cid}:${runMode}:${candidate.id}`;
      const existingDelivery = db
        .prepare('SELECT id FROM campaign_deliveries WHERE idempotency_key=?')
        .get(deliveryKey);
      if (existingDelivery) {
        excludedCounts.already_delivered += 1;
        skippedCount += 1;
        continue;
      }

      eligibleCount += 1;
      db.prepare(
        `INSERT INTO campaign_deliveries(
          id, campaign_id, job_id, contact_id, idempotency_key, mode, status, skip_reason, processed_at
        ) VALUES(?,?,?,?,?,'dry_run','dry_run','',?)`
      ).run('del-' + randomUUID(), cid, jobId, candidate.id, deliveryKey, now);
      processedCount += 1;

      if (unsubscribePreviewUrls.length < 10) {
        const tok = createUnsubscribeToken(candidate.id, liveRow.unsubscribe_secret);
        unsubscribePreviewUrls.push({
          contactId: candidate.id,
          company: candidate.company || candidate.companies?.[0] || '',
          name: candidate.name || '',
          unsubscribeUrl: `${baseOrigin}/unsubscribe?token=${encodeURIComponent(tok)}`,
        });
      }
    }

    const note = `Dry-run completed with zero external email sends. Re-verified consent & suppression at execution time (${processedCount} dry-run records, ${skippedCount} excluded/skipped).`;
    db.prepare(
      `UPDATE campaign_jobs
       SET status='completed', matched_count=?, eligible_count=?, excluded_counts=?,
           processed_count=?, skipped_count=?, completed_at=?, note=?
       WHERE id=?`
    ).run(
      matched.length,
      eligibleCount,
      JSON.stringify(excludedCounts),
      processedCount,
      skippedCount,
      now,
      note,
      jobId
    );
    db.prepare(
      `UPDATE campaigns SET status=CASE WHEN status='draft' THEN 'dry_run_completed' ELSE status END, updated_by=?, updated_at=? WHERE id=?`
    ).run(actor, now, cid);
    audit(actor, `Completed dry-run job ${jobId} for campaign ${cid} (processed=${processedCount}, skipped=${skippedCount})`);

    return {
      replayed: false,
      blocked: false,
      job: {
        id: jobId,
        campaignId: cid,
        idempotencyKey: jobKey,
        mode: 'dry_run',
        status: 'completed',
        matchedCount: matched.length,
        eligibleCount,
        excludedCounts,
        processedCount,
        skippedCount,
        transportMode: 'dry_run_only',
        note,
      },
      unsubscribePreviewUrls,
    };
  });
}
