import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

let connection;
export function databasePath() {
  const configured = process.env.CIRCUSPAY_DB_PATH;
  if (process.env.NODE_ENV === 'production' && (!configured || !path.isAbsolute(configured))) {
    throw new Error('Set CIRCUSPAY_DB_PATH to an absolute path on a persistent volume.');
  }
  return configured ? path.resolve(configured) : path.resolve('.local-data', 'operations.sqlite');
}

export function database() {
  if (connection) return connection;
  const filename = databasePath();
  mkdirSync(path.dirname(filename), { recursive:true, mode:0o700 });
  const db = new DatabaseSync(filename);
  try {
    db.exec(`PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
      BEGIN IMMEDIATE;
      CREATE TABLE IF NOT EXISTS admins(email TEXT PRIMARY KEY, role TEXT NOT NULL CHECK(role IN ('viewer','editor','publisher')), salt TEXT NOT NULL, hash TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, email TEXT NOT NULL REFERENCES admins(email) ON DELETE CASCADE, expires INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS sessions_exp ON sessions(expires);
      CREATE TABLE IF NOT EXISTS throttle(bucket TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS brand(id INTEGER PRIMARY KEY CHECK(id=1), draft TEXT NOT NULL, published TEXT NOT NULL, revision INTEGER NOT NULL, editors TEXT NOT NULL, lastEditor TEXT);
      CREATE TABLE IF NOT EXISTS versions(id INTEGER PRIMARY KEY, config TEXT NOT NULL, actor TEXT NOT NULL, at TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY, at TEXT NOT NULL, actor TEXT NOT NULL, action TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS assets(id TEXT PRIMARY KEY, name TEXT NOT NULL, alt TEXT NOT NULL, mime TEXT NOT NULL, data BLOB NOT NULL);
      CREATE TABLE IF NOT EXISTS applications(reference TEXT PRIMARY KEY, requestId TEXT NOT NULL UNIQUE, payload TEXT NOT NULL, status TEXT NOT NULL, at TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS application_receipt_mail(
        reference TEXT PRIMARY KEY REFERENCES applications(reference) ON DELETE CASCADE,
        status TEXT NOT NULL CHECK(status IN ('queued','sending','sent','failed'))
      );
      CREATE TABLE IF NOT EXISTS advisor(day TEXT PRIMARY KEY, total INTEGER NOT NULL, provider INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS advisor_limits(id INTEGER PRIMARY KEY CHECK(id=1), perMinute INTEGER NOT NULL, dailyProvider INTEGER NOT NULL, revision INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS contacts(
        id TEXT PRIMARY KEY,
        normalized_email TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL DEFAULT '',
        company TEXT NOT NULL DEFAULT '',
        website TEXT NOT NULL DEFAULT '',
        industry TEXT NOT NULL DEFAULT '',
        regions TEXT NOT NULL DEFAULT '[]',
        marketing_status TEXT NOT NULL DEFAULT 'unknown' CHECK(marketing_status IN ('unknown','opted_in','opted_out')),
        consent_source TEXT NOT NULL DEFAULT '',
        consent_copy_version TEXT NOT NULL DEFAULT '',
        consent_updated_at TEXT,
        suppressed INTEGER NOT NULL DEFAULT 0,
        suppression_reason TEXT NOT NULL DEFAULT '' CHECK(suppression_reason IN ('','opted_out','bounced','complained','admin_suppressed')),
        suppressed_at TEXT,
        unsubscribe_secret TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS contacts_permission_idx ON contacts(marketing_status, suppressed, suppression_reason);
      CREATE TABLE IF NOT EXISTS contact_events(
        id TEXT PRIMARY KEY,
        contact_id TEXT NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
        source TEXT NOT NULL CHECK(source IN ('application','signup','support','manual')),
        purpose TEXT NOT NULL CHECK(purpose IN ('underwriting_inquiry','portal_account','merchant_support','manual_outreach')),
        source_record_id TEXT NOT NULL,
        recorded_name TEXT NOT NULL DEFAULT '',
        recorded_company TEXT NOT NULL DEFAULT '',
        recorded_website TEXT NOT NULL DEFAULT '',
        recorded_industry TEXT NOT NULL DEFAULT '',
        recorded_regions TEXT NOT NULL DEFAULT '[]',
        marketing_opt_in INTEGER,
        consent_copy_version TEXT NOT NULL DEFAULT '',
        occurred_at TEXT NOT NULL,
        UNIQUE(contact_id, source, source_record_id)
      );
      CREATE INDEX IF NOT EXISTS contact_events_contact_idx ON contact_events(contact_id, occurred_at);
      CREATE INDEX IF NOT EXISTS contact_events_source_idx ON contact_events(source, purpose);
      CREATE TABLE IF NOT EXISTS contact_consent_log(
        id INTEGER PRIMARY KEY,
        contact_id TEXT NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
        event_type TEXT NOT NULL CHECK(event_type IN ('opted_in','opted_out','bounced','complained','admin_suppressed','suppression_cleared')),
        source TEXT NOT NULL,
        copy_version TEXT NOT NULL DEFAULT '',
        actor TEXT NOT NULL,
        at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS contact_consent_log_contact_idx ON contact_consent_log(contact_id, id);
      CREATE TABLE IF NOT EXISTS campaigns(
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        subject TEXT NOT NULL,
        preheader TEXT NOT NULL DEFAULT '',
        body_text TEXT NOT NULL,
        audience_filter TEXT NOT NULL DEFAULT '{}',
        status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','scheduled','dry_run_completed','completed','paused','cancelled')),
        delivery_activated INTEGER NOT NULL DEFAULT 0,
        activated_by TEXT,
        activated_at TEXT,
        scheduled_for TEXT,
        created_by TEXT NOT NULL,
        updated_by TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS campaign_jobs(
        id TEXT PRIMARY KEY,
        campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
        idempotency_key TEXT UNIQUE NOT NULL,
        mode TEXT NOT NULL CHECK(mode IN ('dry_run','live')),
        status TEXT NOT NULL CHECK(status IN ('queued','completed','blocked','failed')),
        scheduled_for TEXT,
        matched_count INTEGER NOT NULL DEFAULT 0,
        eligible_count INTEGER NOT NULL DEFAULT 0,
        excluded_counts TEXT NOT NULL DEFAULT '{}',
        processed_count INTEGER NOT NULL DEFAULT 0,
        skipped_count INTEGER NOT NULL DEFAULT 0,
        transport_mode TEXT NOT NULL DEFAULT 'dry_run_only',
        created_by TEXT NOT NULL,
        created_at TEXT NOT NULL,
        completed_at TEXT,
        note TEXT NOT NULL DEFAULT ''
      );
      CREATE INDEX IF NOT EXISTS campaign_jobs_campaign_idx ON campaign_jobs(campaign_id, created_at);
      CREATE TABLE IF NOT EXISTS campaign_deliveries(
        id TEXT PRIMARY KEY,
        campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
        job_id TEXT NOT NULL REFERENCES campaign_jobs(id) ON DELETE CASCADE,
        contact_id TEXT NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
        idempotency_key TEXT UNIQUE NOT NULL,
        mode TEXT NOT NULL CHECK(mode IN ('dry_run','live')),
        status TEXT NOT NULL CHECK(status IN ('dry_run','sent','skipped_ineligible','blocked')),
        skip_reason TEXT NOT NULL DEFAULT '',
        processed_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS campaign_deliveries_job_idx ON campaign_deliveries(job_id, processed_at);
      CREATE TABLE IF NOT EXISTS email_templates(
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        category TEXT NOT NULL CHECK(category IN ('transactional','marketing')),
        event_key TEXT NOT NULL DEFAULT '' CHECK(event_key IN ('','signup_verification','password_reset','password_changed','merchant_welcome','marketing_campaign')),
        status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','archived')),
        draft_subject TEXT NOT NULL,
        draft_preheader TEXT NOT NULL DEFAULT '',
        draft_blocks TEXT NOT NULL,
        draft_revision INTEGER NOT NULL DEFAULT 1,
        published_version_id TEXT,
        created_by TEXT NOT NULL,
        updated_by TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS email_templates_event_idx ON email_templates(event_key, status);
      CREATE TABLE IF NOT EXISTS email_template_versions(
        id TEXT PRIMARY KEY,
        template_id TEXT NOT NULL REFERENCES email_templates(id) ON DELETE CASCADE,
        version_number INTEGER NOT NULL,
        event_key TEXT NOT NULL DEFAULT '',
        subject TEXT NOT NULL,
        preheader TEXT NOT NULL DEFAULT '',
        blocks TEXT NOT NULL,
        published_by TEXT NOT NULL,
        published_at TEXT NOT NULL,
        note TEXT NOT NULL DEFAULT '',
        UNIQUE(template_id, version_number)
      );
      CREATE INDEX IF NOT EXISTS email_template_versions_tpl_idx ON email_template_versions(template_id, version_number DESC);
      CREATE TABLE IF NOT EXISTS email_event_bindings(
        event_key TEXT PRIMARY KEY CHECK(event_key IN ('signup_verification','password_reset','password_changed','merchant_welcome')),
        template_id TEXT NOT NULL REFERENCES email_templates(id) ON DELETE RESTRICT,
        version_id TEXT NOT NULL REFERENCES email_template_versions(id) ON DELETE RESTRICT,
        assigned_by TEXT NOT NULL,
        assigned_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS merchant_welcome_log(
        merchant_id TEXT PRIMARY KEY,
        status TEXT NOT NULL CHECK(status IN ('claimed','sent','failed')),
        template_version_id TEXT NOT NULL DEFAULT 'default',
        attempted_at TEXT NOT NULL,
        completed_at TEXT
      );
      `);
    const version = Number(db.prepare("PRAGMA user_version").get().user_version);
    if (version > 5) throw new Error("This database needs a newer application version.");
    if (version < 3) {
      // Historical snapshots receive the empty phone default while retaining their original content.
      db.exec(`UPDATE brand SET draft=json_insert(draft,'$.supportPhone',''), published=json_insert(published,'$.supportPhone','');
        UPDATE versions SET config=json_insert(config,'$.supportPhone','');
        PRAGMA user_version=3;`);
    }
    if (version < 4) {
      db.exec(`PRAGMA user_version=4;`);
    }
    if (version < 5) {
      const cmpCols = db.prepare("PRAGMA table_info(campaigns)").all();
      if (!cmpCols.some(c => c.name === 'template_id')) {
        db.exec(`ALTER TABLE campaigns ADD COLUMN template_id TEXT NOT NULL DEFAULT '';`);
      }
      if (!cmpCols.some(c => c.name === 'template_version_id')) {
        db.exec(`ALTER TABLE campaigns ADD COLUMN template_version_id TEXT NOT NULL DEFAULT '';`);
      }
      db.exec(`PRAGMA user_version=5;`);
    }
    db.exec('COMMIT');
  } catch (error) {
    db.close();
    throw error;
  }
  connection = db;
  return db;
}

export function atomic(work) {
  const db = database();
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = work(db);
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export function audit(actor, action) {
  database().prepare('INSERT INTO audit(at,actor,action) VALUES (?,?,?)').run(new Date().toISOString(),actor,action);
}

export function consume(bucket, maximum, windowMs) {
  if (maximum <= 0) return false;
  const now = Date.now();
  const db = database();
  db.prepare('DELETE FROM throttle WHERE expires <= ?').run(now);
  const result = db.prepare(`INSERT INTO throttle(bucket,count,expires) VALUES (?,1,?)
    ON CONFLICT(bucket) DO UPDATE SET count=count+1 WHERE count < ?`).run(bucket,now+windowMs,maximum);
  return result.changes === 1;
}
