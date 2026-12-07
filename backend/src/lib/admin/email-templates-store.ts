import { randomUUID } from "node:crypto";
import { atomic, audit, database } from "@/lib/admin/database.mjs";
import {
  buildStarterTemplate,
  categoryForEvent,
  normalizeEventKey,
  sanitizeEmailBlocks,
  TRANSACTIONAL_EVENT_KEYS,
  validateEmailTemplateDraft,
  type EmailBlock,
  type EmailEventKey,
  type EmailTemplateCategory,
  type EmailTemplateValidation,
  type TransactionalBindableEventKey,
} from "@/lib/mail/builder";

export interface EmailTemplateVersionRecord {
  id: string;
  templateId: string;
  versionNumber: number;
  eventKey: EmailEventKey;
  subject: string;
  preheader: string;
  blocks: EmailBlock[];
  publishedBy: string;
  publishedAt: string;
  note: string;
}

export interface EmailTemplateRecord {
  id: string;
  name: string;
  description: string;
  category: EmailTemplateCategory;
  eventKey: EmailEventKey;
  status: "active" | "archived";
  draftSubject: string;
  draftPreheader: string;
  draftBlocks: EmailBlock[];
  draftRevision: number;
  publishedVersionId: string | null;
  publishedVersion: EmailTemplateVersionRecord | null;
  hasUnpublishedChanges: boolean;
  validation: EmailTemplateValidation;
  versions: EmailTemplateVersionRecord[];
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface EmailEventBindingRecord {
  eventKey: TransactionalBindableEventKey;
  templateId: string;
  templateName: string;
  versionId: string;
  versionNumber: number;
  assignedBy: string;
  assignedAt: string;
}

function cleanText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, max);
}

function parseBlocks(raw: unknown): EmailBlock[] {
  try {
    return sanitizeEmailBlocks(JSON.parse(String(raw || "[]")));
  } catch {
    return buildStarterTemplate("").blocks;
  }
}

function hydrateVersion(row: Record<string, unknown>): EmailTemplateVersionRecord {
  return {
    id: String(row.id),
    templateId: String(row.template_id),
    versionNumber: Number(row.version_number),
    eventKey: normalizeEventKey(row.event_key),
    subject: String(row.subject),
    preheader: String(row.preheader || ""),
    blocks: parseBlocks(row.blocks),
    publishedBy: String(row.published_by),
    publishedAt: String(row.published_at),
    note: String(row.note || ""),
  };
}

function draftsDifferFromPublished(
  draftSubject: string,
  draftPreheader: string,
  draftBlocks: EmailBlock[],
  published: EmailTemplateVersionRecord | null
): boolean {
  if (!published) return true;
  return (
    draftSubject !== published.subject ||
    draftPreheader !== published.preheader ||
    JSON.stringify(draftBlocks) !== JSON.stringify(published.blocks)
  );
}

export function listEmailTemplates(): {
  templates: EmailTemplateRecord[];
  bindings: Record<TransactionalBindableEventKey, EmailEventBindingRecord | null>;
  publishedMarketingTemplates: Array<{
    templateId: string;
    name: string;
    versionId: string;
    versionNumber: number;
    subject: string;
    preheader: string;
    publishedAt: string;
  }>;
} {
  const db = database();
  const rows = db
    .prepare("SELECT * FROM email_templates ORDER BY status ASC, updated_at DESC")
    .all() as Array<Record<string, unknown>>;
  const verRows = db
    .prepare("SELECT * FROM email_template_versions ORDER BY version_number DESC")
    .all() as Array<Record<string, unknown>>;
  const bindingRows = db
    .prepare("SELECT * FROM email_event_bindings")
    .all() as Array<Record<string, unknown>>;

  const versionsByTemplate = new Map<string, EmailTemplateVersionRecord[]>();
  const versionById = new Map<string, EmailTemplateVersionRecord>();
  for (const vr of verRows) {
    const v = hydrateVersion(vr);
    versionById.set(v.id, v);
    const list = versionsByTemplate.get(v.templateId) || [];
    list.push(v);
    versionsByTemplate.set(v.templateId, list);
  }

  const templatesById = new Map<string, EmailTemplateRecord>();
  const templates: EmailTemplateRecord[] = rows.map((row) => {
    const id = String(row.id);
    const eventKey = normalizeEventKey(row.event_key);
    const category = categoryForEvent(
      eventKey,
      row.category === "marketing" ? "marketing" : "transactional"
    );
    const draftSubject = String(row.draft_subject);
    const draftPreheader = String(row.draft_preheader || "");
    const draftBlocks = parseBlocks(row.draft_blocks);
    const publishedVersionId = row.published_version_id ? String(row.published_version_id) : null;
    const publishedVersion = publishedVersionId ? versionById.get(publishedVersionId) || null : null;
    const versions = versionsByTemplate.get(id) || [];
    const validation = validateEmailTemplateDraft({
      subject: draftSubject,
      preheader: draftPreheader,
      blocks: draftBlocks,
      eventKey,
      category,
    });
    const rec: EmailTemplateRecord = {
      id,
      name: String(row.name),
      description: String(row.description || ""),
      category,
      eventKey,
      status: row.status === "archived" ? "archived" : "active",
      draftSubject,
      draftPreheader,
      draftBlocks,
      draftRevision: Number(row.draft_revision || 1),
      publishedVersionId,
      publishedVersion,
      hasUnpublishedChanges: draftsDifferFromPublished(
        draftSubject,
        draftPreheader,
        draftBlocks,
        publishedVersion
      ),
      validation,
      versions,
      createdBy: String(row.created_by),
      updatedBy: String(row.updated_by),
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    };
    templatesById.set(id, rec);
    return rec;
  });

  const bindings: Record<TransactionalBindableEventKey, EmailEventBindingRecord | null> = {
    signup_verification: null,
    password_reset: null,
    password_changed: null,
    merchant_welcome: null,
  };
  for (const b of bindingRows) {
    const key = String(b.event_key) as TransactionalBindableEventKey;
    if (!(TRANSACTIONAL_EVENT_KEYS as readonly string[]).includes(key)) continue;
    const tpl = templatesById.get(String(b.template_id));
    const ver = versionById.get(String(b.version_id));
    if (tpl && ver) {
      bindings[key] = {
        eventKey: key,
        templateId: tpl.id,
        templateName: tpl.name,
        versionId: ver.id,
        versionNumber: ver.versionNumber,
        assignedBy: String(b.assigned_by),
        assignedAt: String(b.assigned_at),
      };
    }
  }

  const publishedMarketingTemplates = templates
    .filter(
      (t) =>
        t.status === "active" &&
        t.category === "marketing" &&
        t.publishedVersion !== null
    )
    .map((t) => ({
      templateId: t.id,
      name: t.name,
      versionId: t.publishedVersion!.id,
      versionNumber: t.publishedVersion!.versionNumber,
      subject: t.publishedVersion!.subject,
      preheader: t.publishedVersion!.preheader,
      publishedAt: t.publishedVersion!.publishedAt,
    }));

  return { templates, bindings, publishedMarketingTemplates };
}

export function createEmailTemplate(
  input: {
    name: string;
    description?: string;
    eventKey?: unknown;
    category?: unknown;
    subject?: string;
    preheader?: string;
    blocks?: unknown;
  },
  actor: string
): { id: string } {
  const name = cleanText(input.name, 120);
  if (!name) throw new Error("Template name is required.");
  const description = cleanText(input.description || "", 240);
  const eventKey = normalizeEventKey(input.eventKey);
  const starter = buildStarterTemplate(eventKey);
  const category = categoryForEvent(
    eventKey,
    input.category === "marketing" ? "marketing" : starter.category
  );
  const subject = cleanText(input.subject ?? starter.subject, 160) || starter.subject;
  const preheader = cleanText(input.preheader ?? starter.preheader, 200);
  const blocks = input.blocks ? sanitizeEmailBlocks(input.blocks) : starter.blocks;
  const id = "etpl-" + randomUUID();
  const now = new Date().toISOString();

  return atomic((db) => {
    db.prepare(
      `INSERT INTO email_templates(
        id, name, description, category, event_key, status,
        draft_subject, draft_preheader, draft_blocks, draft_revision,
        published_version_id, created_by, updated_by, created_at, updated_at
      ) VALUES(?,?,?,?,?,'active',?,?,?,1,NULL,?,?,?,?)`
    ).run(
      id,
      name,
      description,
      category,
      eventKey,
      subject,
      preheader,
      JSON.stringify(blocks),
      actor,
      actor,
      now,
      now
    );
    audit(actor, `Created email template draft ${id} (${category}/${eventKey || "unassigned"})`);
    return { id };
  });
}

export function updateEmailTemplateDraft(
  id: string,
  input: {
    name?: string;
    description?: string;
    eventKey?: unknown;
    category?: unknown;
    subject: string;
    preheader?: string;
    blocks: unknown;
  },
  actor: string
): { id: string; draftRevision: number; validation: EmailTemplateValidation } {
  const templateId = cleanText(id, 64);
  if (!templateId) throw new Error("Template ID is required.");
  const subject = cleanText(input.subject, 160);
  if (!subject) throw new Error("Subject line is required.");
  const preheader = cleanText(input.preheader || "", 200);
  const blocks = sanitizeEmailBlocks(input.blocks);
  const now = new Date().toISOString();

  return atomic((db) => {
    const row = db.prepare("SELECT * FROM email_templates WHERE id=?").get(templateId) as
      | Record<string, unknown>
      | undefined;
    if (!row) throw new Error("Email template not found.");
    const nextName =
      typeof input.name === "string" && input.name.trim()
        ? cleanText(input.name, 120)
        : String(row.name);
    const nextDesc =
      typeof input.description === "string"
        ? cleanText(input.description, 240)
        : String(row.description || "");
    const nextEventKey =
      input.eventKey !== undefined
        ? normalizeEventKey(input.eventKey)
        : normalizeEventKey(row.event_key);
    const fallbackCat: EmailTemplateCategory =
      input.category === "marketing" || input.category === "transactional"
        ? input.category
        : row.category === "marketing"
          ? "marketing"
          : "transactional";
    const nextCategory = categoryForEvent(nextEventKey, fallbackCat);
    const nextRevision = Number(row.draft_revision || 1) + 1;

    db.prepare(
      `UPDATE email_templates
       SET name=?, description=?, category=?, event_key=?,
           draft_subject=?, draft_preheader=?, draft_blocks=?, draft_revision=?,
           updated_by=?, updated_at=?
       WHERE id=?`
    ).run(
      nextName,
      nextDesc,
      nextCategory,
      nextEventKey,
      subject,
      preheader,
      JSON.stringify(blocks),
      nextRevision,
      actor,
      now,
      templateId
    );
    audit(actor, `Saved email template draft ${templateId} (draft rev ${nextRevision})`);

    const validation = validateEmailTemplateDraft({
      subject,
      preheader,
      blocks,
      eventKey: nextEventKey,
      category: nextCategory,
    });
    return { id: templateId, draftRevision: nextRevision, validation };
  });
}

export function duplicateEmailTemplate(id: string, actor: string): { id: string } {
  const sourceId = cleanText(id, 64);
  if (!sourceId) throw new Error("Source template ID is required.");
  const newId = "etpl-" + randomUUID();
  const now = new Date().toISOString();

  return atomic((db) => {
    const src = db.prepare("SELECT * FROM email_templates WHERE id=?").get(sourceId) as
      | Record<string, unknown>
      | undefined;
    if (!src) throw new Error("Email template not found.");
    const copyName = `${String(src.name)} (Copy)`.slice(0, 120);
    db.prepare(
      `INSERT INTO email_templates(
        id, name, description, category, event_key, status,
        draft_subject, draft_preheader, draft_blocks, draft_revision,
        published_version_id, created_by, updated_by, created_at, updated_at
      ) VALUES(?,?,?,?,?,'active',?,?,?,1,NULL,?,?,?,?)`
    ).run(
      newId,
      copyName,
      String(src.description || ""),
      String(src.category),
      String(src.event_key || ""),
      String(src.draft_subject),
      String(src.draft_preheader || ""),
      String(src.draft_blocks),
      actor,
      actor,
      now,
      now
    );
    audit(actor, `Duplicated email template ${sourceId} -> ${newId}`);
    return { id: newId };
  });
}

export function setEmailTemplateArchived(
  id: string,
  archived: boolean,
  actor: string
): { id: string; status: "active" | "archived" } {
  const templateId = cleanText(id, 64);
  if (!templateId) throw new Error("Template ID is required.");
  const status: "active" | "archived" = archived ? "archived" : "active";
  const now = new Date().toISOString();

  return atomic((db) => {
    const row = db.prepare("SELECT id FROM email_templates WHERE id=?").get(templateId);
    if (!row) throw new Error("Email template not found.");
    if (archived) {
      const bound = db
        .prepare("SELECT event_key FROM email_event_bindings WHERE template_id=?")
        .get(templateId) as { event_key: string } | undefined;
      if (bound) {
        throw new Error(
          `Cannot archive a template while assigned to "${bound.event_key}". Unassign or roll back that event first.`
        );
      }
    }
    db.prepare("UPDATE email_templates SET status=?, updated_by=?, updated_at=? WHERE id=?").run(
      status,
      actor,
      now,
      templateId
    );
    audit(actor, `${archived ? "Archived" : "Restored"} email template ${templateId}`);
    return { id: templateId, status };
  });
}

export function publishEmailTemplate(
  id: string,
  note: string,
  actor: string
): { version: EmailTemplateVersionRecord } {
  const templateId = cleanText(id, 64);
  if (!templateId) throw new Error("Template ID is required.");
  const cleanNote = cleanText(note || "", 200);
  const now = new Date().toISOString();

  return atomic((db) => {
    const row = db.prepare("SELECT * FROM email_templates WHERE id=?").get(templateId) as
      | Record<string, unknown>
      | undefined;
    if (!row) throw new Error("Email template not found.");
    if (row.status === "archived") {
      throw new Error("Restore this archived template before publishing.");
    }

    const eventKey = normalizeEventKey(row.event_key);
    const category = categoryForEvent(
      eventKey,
      row.category === "marketing" ? "marketing" : "transactional"
    );
    const subject = String(row.draft_subject);
    const preheader = String(row.draft_preheader || "");
    const blocks = parseBlocks(row.draft_blocks);

    const validation = validateEmailTemplateDraft({
      subject,
      preheader,
      blocks,
      eventKey,
      category,
    });
    if (!validation.validForPublish) {
      throw new Error(validation.errors[0] || "Template failed publish validation.");
    }

    const maxVer = db
      .prepare("SELECT COALESCE(MAX(version_number), 0) AS m FROM email_template_versions WHERE template_id=?")
      .get(templateId) as { m: number };
    const nextVerNum = Number(maxVer?.m || 0) + 1;
    const versionId = "ever-" + randomUUID();

    db.prepare(
      `INSERT INTO email_template_versions(
        id, template_id, version_number, event_key, subject, preheader, blocks,
        published_by, published_at, note
      ) VALUES(?,?,?,?,?,?,?,?,?,?)`
    ).run(
      versionId,
      templateId,
      nextVerNum,
      eventKey,
      subject,
      preheader,
      JSON.stringify(blocks),
      actor,
      now,
      cleanNote
    );

    db.prepare(
      `UPDATE email_templates
       SET published_version_id=?, updated_by=?, updated_at=?
       WHERE id=?`
    ).run(versionId, actor, now, templateId);

    audit(
      actor,
      `Published email template ${templateId} v${nextVerNum} (${eventKey || "unassigned"})`
    );

    return {
      version: {
        id: versionId,
        templateId,
        versionNumber: nextVerNum,
        eventKey,
        subject,
        preheader,
        blocks,
        publishedBy: actor,
        publishedAt: now,
        note: cleanNote,
      },
    };
  });
}

export function rollbackEmailTemplateVersion(
  templateId: string,
  versionId: string,
  restoreDraft: boolean,
  actor: string
): { templateId: string; versionId: string; versionNumber: number } {
  const tplId = cleanText(templateId, 64);
  const verId = cleanText(versionId, 64);
  if (!tplId || !verId) throw new Error("Template ID and version ID are required.");
  const now = new Date().toISOString();

  return atomic((db) => {
    const verRow = db
      .prepare("SELECT * FROM email_template_versions WHERE id=? AND template_id=?")
      .get(verId, tplId) as Record<string, unknown> | undefined;
    if (!verRow) throw new Error("Published version not found for this template.");
    const ver = hydrateVersion(verRow);

    if (restoreDraft) {
      db.prepare(
        `UPDATE email_templates
         SET published_version_id=?,
             draft_subject=?,
             draft_preheader=?,
             draft_blocks=?,
             draft_revision=draft_revision+1,
             updated_by=?,
             updated_at=?
         WHERE id=?`
      ).run(ver.id, ver.subject, ver.preheader, JSON.stringify(ver.blocks), actor, now, tplId);
    } else {
      db.prepare(
        `UPDATE email_templates
         SET published_version_id=?, updated_by=?, updated_at=?
         WHERE id=?`
      ).run(ver.id, actor, now, tplId);
    }

    // If this template is currently bound to any transactional event, roll that binding to this version too (if valid)
    const boundEvents = db
      .prepare("SELECT event_key FROM email_event_bindings WHERE template_id=?")
      .all(tplId) as Array<{ event_key: string }>;
    for (const b of boundEvents) {
      const ek = normalizeEventKey(b.event_key);
      const vCheck = validateEmailTemplateDraft({
        subject: ver.subject,
        preheader: ver.preheader,
        blocks: ver.blocks,
        eventKey: ek,
        category: "transactional",
      });
      if (!vCheck.validForPublish) {
        throw new Error(
          `Cannot roll back to v${ver.versionNumber} while bound to ${ek}: ${vCheck.errors[0]}`
        );
      }
      db.prepare(
        `UPDATE email_event_bindings
         SET version_id=?, assigned_by=?, assigned_at=?
         WHERE event_key=?`
      ).run(ver.id, actor, now, ek);
    }

    audit(
      actor,
      `Rolled back email template ${tplId} to published v${ver.versionNumber}${restoreDraft ? " (and restored draft)" : ""}`
    );
    return { templateId: tplId, versionId: ver.id, versionNumber: ver.versionNumber };
  });
}

export function assignEventTemplateBinding(
  eventKeyRaw: string,
  templateIdRaw: string,
  versionIdRaw: string | undefined,
  actor: string
): EmailEventBindingRecord {
  const eventKey = normalizeEventKey(eventKeyRaw);
  if (!(TRANSACTIONAL_EVENT_KEYS as readonly string[]).includes(eventKey)) {
    throw new Error(
      "Only signup_verification, password_reset, password_changed, or merchant_welcome can be bound as transactional send events."
    );
  }
  const transactionalEvent = eventKey as TransactionalBindableEventKey;
  const templateId = cleanText(templateIdRaw, 64);
  if (!templateId) throw new Error("Template ID is required.");
  const requestedVerId = cleanText(versionIdRaw || "", 64);
  const now = new Date().toISOString();

  return atomic((db) => {
    const tplRow = db.prepare("SELECT * FROM email_templates WHERE id=?").get(templateId) as
      | Record<string, unknown>
      | undefined;
    if (!tplRow) throw new Error("Email template not found.");
    if (tplRow.status === "archived") {
      throw new Error("Cannot assign an archived template to a send event.");
    }
    if (tplRow.category !== "transactional") {
      throw new Error("Marketing templates cannot be assigned to transactional auth events.");
    }

    const targetVerId = requestedVerId || (tplRow.published_version_id ? String(tplRow.published_version_id) : "");
    if (!targetVerId) {
      throw new Error("Publish a version of this template before assigning it to a send event.");
    }
    const verRow = db
      .prepare("SELECT * FROM email_template_versions WHERE id=? AND template_id=?")
      .get(targetVerId, templateId) as Record<string, unknown> | undefined;
    if (!verRow) throw new Error("Selected published version was not found.");
    const ver = hydrateVersion(verRow);

    const validation = validateEmailTemplateDraft({
      subject: ver.subject,
      preheader: ver.preheader,
      blocks: ver.blocks,
      eventKey: transactionalEvent,
      category: "transactional",
    });
    if (!validation.validForPublish) {
      throw new Error(
        `Version v${ver.versionNumber} is not valid for ${transactionalEvent}: ${validation.errors[0]}`
      );
    }

    db.prepare(
      `INSERT INTO email_event_bindings(event_key, template_id, version_id, assigned_by, assigned_at)
       VALUES(?,?,?,?,?)
       ON CONFLICT(event_key) DO UPDATE SET
         template_id=excluded.template_id,
         version_id=excluded.version_id,
         assigned_by=excluded.assigned_by,
         assigned_at=excluded.assigned_at`
    ).run(transactionalEvent, templateId, ver.id, actor, now);

    audit(
      actor,
      `Assigned email template ${templateId} v${ver.versionNumber} to event ${transactionalEvent}`
    );

    return {
      eventKey: transactionalEvent,
      templateId,
      templateName: String(tplRow.name),
      versionId: ver.id,
      versionNumber: ver.versionNumber,
      assignedBy: actor,
      assignedAt: now,
    };
  });
}

export function unassignEventTemplateBinding(
  eventKeyRaw: string,
  actor: string
): { eventKey: TransactionalBindableEventKey; revertedToDefault: true } {
  const eventKey = normalizeEventKey(eventKeyRaw);
  if (!(TRANSACTIONAL_EVENT_KEYS as readonly string[]).includes(eventKey)) {
    throw new Error("Select a valid transactional event to reset.");
  }
  const transactionalEvent = eventKey as TransactionalBindableEventKey;

  return atomic((db) => {
    db.prepare("DELETE FROM email_event_bindings WHERE event_key=?").run(transactionalEvent);
    audit(actor, `Reset event ${transactionalEvent} to built-in default template`);
    return { eventKey: transactionalEvent, revertedToDefault: true };
  });
}

export function getBoundPublishedTemplate(
  eventKey: TransactionalBindableEventKey
): {
  templateId: string;
  versionId: string;
  versionNumber: number;
  subject: string;
  preheader: string;
  blocks: EmailBlock[];
} | null {
  try {
    const db = database();
    const row = db
      .prepare(
        `SELECT b.template_id, v.id AS version_id, v.version_number, v.subject, v.preheader, v.blocks
         FROM email_event_bindings b
         JOIN email_templates t ON t.id = b.template_id
         JOIN email_template_versions v ON v.id = b.version_id
         WHERE b.event_key = ? AND t.status = 'active'`
      )
      .get(eventKey) as Record<string, unknown> | undefined;
    if (!row) return null;
    return {
      templateId: String(row.template_id),
      versionId: String(row.version_id),
      versionNumber: Number(row.version_number),
      subject: String(row.subject),
      preheader: String(row.preheader || ""),
      blocks: parseBlocks(row.blocks),
    };
  } catch {
    return null;
  }
}

export function getPublishedMarketingTemplateVersion(
  templateId: string,
  versionId?: string
): {
  templateId: string;
  name: string;
  versionId: string;
  versionNumber: number;
  subject: string;
  preheader: string;
  blocks: EmailBlock[];
} | null {
  const tplId = cleanText(templateId, 64);
  if (!tplId) return null;
  const db = database();
  const tpl = db
    .prepare("SELECT id, name, category, status, published_version_id FROM email_templates WHERE id=?")
    .get(tplId) as Record<string, unknown> | undefined;
  if (!tpl || tpl.status !== "active" || tpl.category !== "marketing") return null;
  const targetVerId = cleanText(versionId || "", 64) || (tpl.published_version_id ? String(tpl.published_version_id) : "");
  if (!targetVerId) return null;
  const ver = db
    .prepare("SELECT * FROM email_template_versions WHERE id=? AND template_id=?")
    .get(targetVerId, tplId) as Record<string, unknown> | undefined;
  if (!ver) return null;
  const hydrated = hydrateVersion(ver);
  const check = validateEmailTemplateDraft({
    subject: hydrated.subject,
    preheader: hydrated.preheader,
    blocks: hydrated.blocks,
    eventKey: "marketing_campaign",
    category: "marketing",
  });
  if (!check.validForPublish) return null;
  return {
    templateId: tplId,
    name: String(tpl.name),
    versionId: hydrated.id,
    versionNumber: hydrated.versionNumber,
    subject: hydrated.subject,
    preheader: hydrated.preheader,
    blocks: hydrated.blocks,
  };
}

/**
 * Atomic once-only claim for the verified /merchant welcome email.
 * Uses SQLite PRIMARY KEY conflict resolution so concurrent or repeated page
 * visits can NEVER trigger a second welcome email.
 */
export function claimMerchantWelcomeOnce(
  merchantId: string,
  templateVersionId: string
): boolean {
  const id = cleanText(merchantId, 80);
  if (!id) return false;
  const now = new Date().toISOString();
  const db = database();
  const res = db
    .prepare(
      `INSERT OR IGNORE INTO merchant_welcome_log(merchant_id, status, template_version_id, attempted_at)
       VALUES(?, 'claimed', ?, ?)`
    )
    .run(id, cleanText(templateVersionId, 80) || "default", now);
  return Number(res.changes) === 1;
}

export function completeMerchantWelcomeLog(
  merchantId: string,
  status: "sent" | "failed"
): void {
  const id = cleanText(merchantId, 80);
  if (!id) return;
  try {
    database()
      .prepare("UPDATE merchant_welcome_log SET status=?, completed_at=? WHERE merchant_id=?")
      .run(status, new Date().toISOString(), id);
  } catch {
    // Non-blocking by design
  }
}
