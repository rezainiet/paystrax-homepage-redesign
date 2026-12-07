"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  Archive,
  Copy,
  FileText,
  GripVertical,
  Image as ImageIcon,
  Layers,
  Monitor,
  Plus,
  RotateCcw,
  Save,
  Send,
  Smartphone,
  Sparkles,
  Trash2,
  Type,
} from "lucide-react";
import { post, request, type AdminUser } from "./catalog";
import type {
  ButtonUrlType,
  EmailBlock,
  EmailBlockType,
  EmailEventDescriptor,
  EmailEventKey,
  EmailPlaceholderDescriptor,
  EmailTemplateCategory,
  EmailTemplateValidation,
  TransactionalBindableEventKey,
} from "@/lib/mail/builder";
import "./email-builder.css";

interface TemplateVersion {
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

interface TemplateRecord {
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
  publishedVersion: TemplateVersion | null;
  hasUnpublishedChanges: boolean;
  validation: EmailTemplateValidation;
  versions: TemplateVersion[];
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
}

interface EventBindingRecord {
  eventKey: TransactionalBindableEventKey;
  templateId: string;
  templateName: string;
  versionId: string;
  versionNumber: number;
  assignedBy: string;
  assignedAt: string;
}

interface EmailTemplatesPayload {
  templates: TemplateRecord[];
  bindings: Record<TransactionalBindableEventKey, EventBindingRecord | null>;
  publishedMarketingTemplates: Array<{
    templateId: string;
    name: string;
    versionId: string;
    versionNumber: number;
    subject: string;
    preheader: string;
    publishedAt: string;
  }>;
  events: EmailEventDescriptor[];
  placeholders: EmailPlaceholderDescriptor[];
  previewVariables: Record<string, string>;
  brandAssets: Record<string, string>;
  mailTransport: string;
  canCapturePreview: boolean;
}

interface PreviewResult {
  subject: string;
  preheader: string;
  html: string;
  text: string;
}

type FocusTarget =
  | { kind: "subject" }
  | { kind: "preheader" }
  | { kind: "block"; blockId: string; field: "text" | "label" | "tagline" | "caption" | "alt" };

const BLOCK_CATALOG: Array<{ type: EmailBlockType; label: string }> = [
  { type: "logo", label: "Brand Logo" },
  { type: "heading", label: "Heading" },
  { type: "text", label: "Text" },
  { type: "image", label: "Image" },
  { type: "button", label: "Button" },
  { type: "spacer", label: "Spacer" },
  { type: "footer", label: "Footer" },
];

const BUTTON_URL_OPTIONS: Array<{ value: ButtonUrlType; label: string }> = [
  { value: "dashboard_url", label: "Dashboard URL ({{dashboard_url}})" },
  { value: "verify_url", label: "Verify email URL ({{verify_url}} — OTP only)" },
  { value: "reset_url", label: "Password reset URL ({{reset_url}} — Reset only)" },
  { value: "support_url", label: "Support URL ({{support_url}})" },
  { value: "unsubscribe_url", label: "Unsubscribe URL ({{unsubscribe_url}} — Campaign only)" },
  { value: "custom_https", label: "Custom HTTPS URL" },
];

function createBlock(type: EmailBlockType): EmailBlock {
  const id = `blk-${type}-${Math.random().toString(36).slice(2, 8)}`;
  switch (type) {
    case "logo":
      return { id, type: "logo", align: "left", tagline: "{{brand_name}}" };
    case "heading":
      return { id, type: "heading", level: "h2", text: "Section heading", align: "left" };
    case "text":
      return {
        id,
        type: "text",
        text: "Hello {{company_name}}, write clear, factual merchant guidance here.",
        tone: "body",
        align: "left",
      };
    case "image":
      return { id, type: "image", src: "", alt: "PayStrax illustration", caption: "", width: "full" };
    case "button":
      return {
        id,
        type: "button",
        label: "Open merchant portal",
        urlType: "dashboard_url",
        customUrl: "",
        style: "primary",
        align: "left",
      };
    case "spacer":
      return { id, type: "spacer", size: "md" };
    case "footer":
      return {
        id,
        type: "footer",
        text: "Sent by {{brand_name}}. Keep account security codes private.",
        showSupportDetails: true,
        includeUnsubscribeLink: false,
      };
  }
}

function blockSummary(block: EmailBlock): string {
  switch (block.type) {
    case "logo":
      return block.tagline || "Brand header mark";
    case "heading":
      return `${block.level.toUpperCase()} · ${block.text || "(empty)"}`;
    case "text":
      return block.text.replace(/\s+/g, " ").slice(0, 64) || "(empty paragraph)";
    case "image":
      return block.src ? `${block.alt || "Image"} (${block.width})` : "No image URL set";
    case "button":
      return `${block.label} → ${block.urlType === "custom_https" ? block.customUrl || "HTTPS URL" : `{{${block.urlType}}}`}`;
    case "spacer":
      return `Vertical spacing (${block.size})`;
    case "footer":
      return block.includeUnsubscribeLink ? "Footer + Unsubscribe link" : "Brand & support footer";
  }
}

function eventLabel(eventKey: EmailEventKey, events: EmailEventDescriptor[]): string {
  if (!eventKey) return "Unassigned (draft only)";
  return events.find((e) => e.key === eventKey)?.label || eventKey;
}

function isPlaceholderAllowedClient(
  p: EmailPlaceholderDescriptor,
  eventKey: EmailEventKey,
  category: EmailTemplateCategory
): boolean {
  if (p.allowedEvents === "all") return true;
  if (!eventKey) {
    return p.key === "unsubscribe_url" && category === "marketing";
  }
  return p.allowedEvents.includes(eventKey);
}

export function EmailTemplatesDesk({ user }: { user: AdminUser }) {
  const canEdit = user.role === "editor" || user.role === "publisher";
  const isPublisher = user.role === "publisher";

  const [tab, setTab] = useState<"builder" | "bindings" | "history">("builder");
  const [data, setData] = useState<EmailTemplatesPayload | null>(null);
  const [selectedId, setSelectedId] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  // Create modal / inline form state
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createName, setCreateName] = useState("");
  const [createEventKey, setCreateEventKey] = useState<EmailEventKey>("signup_verification");
  const [createCategory, setCreateCategory] = useState<EmailTemplateCategory>("transactional");

  // Active draft editor state
  const [draftName, setDraftName] = useState("");
  const [draftDescription, setDraftDescription] = useState("");
  const [draftEventKey, setDraftEventKey] = useState<EmailEventKey>("");
  const [draftCategory, setDraftCategory] = useState<EmailTemplateCategory>("transactional");
  const [draftSubject, setDraftSubject] = useState("");
  const [draftPreheader, setDraftPreheader] = useState("");
  const [draftBlocks, setDraftBlocks] = useState<EmailBlock[]>([]);
  const [selectedBlockId, setSelectedBlockId] = useState("");
  const [dirty, setDirty] = useState(false);

  // Placeholder palette + focus tracking
  const [placeholderQuery, setPlaceholderQuery] = useState("");
  const focusTargetRef = useRef<FocusTarget>({ kind: "subject" });

  // Drag state
  const [dragBlockIndex, setDragBlockIndex] = useState<number | null>(null);
  const [dragNewType, setDragNewType] = useState<EmailBlockType | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [canvasDropActive, setCanvasDropActive] = useState(false);

  // Preview state
  const [previewViewport, setPreviewViewport] = useState<"desktop" | "mobile" | "text">("desktop");
  const [preview, setPreview] = useState<PreviewResult | null>(null);
  const [liveValidation, setLiveValidation] = useState<EmailTemplateValidation | null>(null);
  const [publishNote, setPublishNote] = useState("");

  const loadDraftFromRecord = useCallback((tpl: TemplateRecord) => {
    setDraftName(tpl.name);
    setDraftDescription(tpl.description);
    setDraftEventKey(tpl.eventKey);
    setDraftCategory(tpl.category);
    setDraftSubject(tpl.draftSubject);
    setDraftPreheader(tpl.draftPreheader);
    setDraftBlocks(tpl.draftBlocks);
    setSelectedBlockId(tpl.draftBlocks[0]?.id || "");
    setLiveValidation(tpl.validation);
    setDirty(false);
  }, []);

  const refresh = useCallback(
    async (preferId?: string) => {
      setError("");
      try {
        const res = await request<EmailTemplatesPayload>("/api/admin/email-templates");
        setData(res);
        const targetId = preferId ?? selectedId;
        const found = res.templates.find((t) => t.id === targetId) || res.templates[0] || null;
        if (found) {
          setSelectedId(found.id);
          loadDraftFromRecord(found);
        } else {
          setSelectedId("");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load email templates.");
      }
    },
    [selectedId, loadDraftFromRecord]
  );

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedTemplate = useMemo(
    () => data?.templates.find((t) => t.id === selectedId) || null,
    [data, selectedId]
  );

  // Debounced server-side sanitized preview compilation
  useEffect(() => {
    if (!selectedId || !draftBlocks.length) {
      setPreview(null);
      return;
    }
    const timer = window.setTimeout(() => {
      void post<{ preview: PreviewResult; validation: EmailTemplateValidation }>(
        "/api/admin/email-templates",
        {
          action: "preview",
          eventKey: draftEventKey,
          category: draftCategory,
          subject: draftSubject,
          preheader: draftPreheader,
          blocks: draftBlocks,
        }
      )
        .then((res) => {
          setPreview(res.preview);
          setLiveValidation(res.validation);
        })
        .catch(() => {
          // Validation message surfaces on explicit save/publish
        });
    }, 220);
    return () => window.clearTimeout(timer);
  }, [selectedId, draftEventKey, draftCategory, draftSubject, draftPreheader, draftBlocks]);

  const filteredTemplates = useMemo(() => {
    if (!data) return [];
    return data.templates.filter((t) => (showArchived ? true : t.status === "active"));
  }, [data, showArchived]);

  const filteredPlaceholders = useMemo(() => {
    if (!data) return [];
    const q = placeholderQuery.trim().toLowerCase();
    return data.placeholders.filter((p) => {
      if (!q) return true;
      return (
        p.label.toLowerCase().includes(q) ||
        p.key.toLowerCase().includes(q) ||
        p.group.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });
  }, [data, placeholderQuery]);

  function updateBlocks(updater: (prev: EmailBlock[]) => EmailBlock[]) {
    setDraftBlocks((prev) => updater(prev));
    setDirty(true);
  }

  function addBlock(type: EmailBlockType, insertAt?: number) {
    if (!canEdit) return;
    const next = createBlock(type);
    if (type === "footer" && draftCategory === "marketing") {
      (next as Extract<EmailBlock, { type: "footer" }>).includeUnsubscribeLink = true;
    }
    updateBlocks((prev) => {
      const copy = [...prev];
      if (typeof insertAt === "number" && insertAt >= 0 && insertAt <= copy.length) {
        copy.splice(insertAt, 0, next);
      } else {
        copy.push(next);
      }
      return copy;
    });
    setSelectedBlockId(next.id);
  }

  function moveBlock(index: number, delta: -1 | 1) {
    if (!canEdit) return;
    const target = index + delta;
    if (target < 0 || target >= draftBlocks.length) return;
    updateBlocks((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  }

  function reorderBlock(fromIndex: number, toIndex: number) {
    if (!canEdit || fromIndex === toIndex) return;
    if (fromIndex < 0 || fromIndex >= draftBlocks.length || toIndex < 0 || toIndex >= draftBlocks.length) {
      return;
    }
    updateBlocks((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(fromIndex, 1);
      copy.splice(toIndex, 0, item);
      return copy;
    });
  }

  function duplicateBlock(index: number) {
    if (!canEdit) return;
    updateBlocks((prev) => {
      const src = prev[index];
      if (!src) return prev;
      const cloned: EmailBlock = {
        ...src,
        id: `blk-${src.type}-${Math.random().toString(36).slice(2, 8)}`,
      };
      const copy = [...prev];
      copy.splice(index + 1, 0, cloned);
      setSelectedBlockId(cloned.id);
      return copy;
    });
  }

  function removeBlock(index: number) {
    if (!canEdit || draftBlocks.length <= 1) return;
    updateBlocks((prev) => {
      const copy = prev.filter((_, i) => i !== index);
      if (prev[index]?.id === selectedBlockId) {
        setSelectedBlockId(copy[Math.max(0, index - 1)]?.id || "");
      }
      return copy;
    });
  }

  function patchBlock(id: string, patch: Partial<EmailBlock>) {
    if (!canEdit) return;
    updateBlocks((prev) =>
      prev.map((b) => (b.id === id ? ({ ...b, ...patch } as EmailBlock) : b))
    );
  }

  function insertPlaceholderToken(token: string, explicitTarget?: FocusTarget) {
    if (!canEdit) return;
    const target = explicitTarget || focusTargetRef.current;
    if (target.kind === "subject") {
      setDraftSubject((prev) => (prev ? `${prev} ${token}` : token));
      setDirty(true);
      setFeedback(`Inserted ${token} into Subject.`);
      return;
    }
    if (target.kind === "preheader") {
      setDraftPreheader((prev) => (prev ? `${prev} ${token}` : token));
      setDirty(true);
      setFeedback(`Inserted ${token} into Preheader.`);
      return;
    }
    const blk = draftBlocks.find((b) => b.id === target.blockId);
    if (!blk) {
      setDraftSubject((prev) => (prev ? `${prev} ${token}` : token));
      setDirty(true);
      return;
    }
    const currentVal = String((blk as Record<string, unknown>)[target.field] || "");
    patchBlock(blk.id, {
      [target.field]: currentVal ? `${currentVal} ${token}` : token,
    } as Partial<EmailBlock>);
    setFeedback(`Inserted ${token} into ${blk.type} block.`);
  }

  function handleFieldDrop(e: React.DragEvent, target: FocusTarget) {
    const token = e.dataTransfer.getData("application/x-circuspay-placeholder");
    if (!token) return;
    e.preventDefault();
    e.stopPropagation();
    insertPlaceholderToken(token, target);
  }

  async function handleCreateTemplate(e: FormEvent) {
    e.preventDefault();
    if (!canEdit || busy) return;
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      const res = await post<{ id: string }>("/api/admin/email-templates", {
        action: "create",
        name: createName,
        eventKey: createEventKey,
        category: createEventKey === "marketing_campaign" ? "marketing" : createCategory,
      });
      setCreateName("");
      setShowCreateForm(false);
      setFeedback("Created new email template draft.");
      await refresh(res.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create template.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveDraft() {
    if (!canEdit || busy || !selectedId) return;
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      const res = await post<{ draftRevision: number; validation: EmailTemplateValidation }>(
        "/api/admin/email-templates",
        {
          action: "update",
          templateId: selectedId,
          name: draftName,
          description: draftDescription,
          eventKey: draftEventKey,
          category: draftCategory,
          subject: draftSubject,
          preheader: draftPreheader,
          blocks: draftBlocks,
        }
      );
      setLiveValidation(res.validation);
      setDirty(false);
      setFeedback(`Saved draft revision #${res.draftRevision}. Published revision was not changed.`);
      await refresh(selectedId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save draft.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDuplicate(id: string) {
    if (!canEdit || busy) return;
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      const res = await post<{ id: string }>("/api/admin/email-templates", {
        action: "duplicate",
        templateId: id,
      });
      setFeedback("Duplicated template into a fresh draft.");
      await refresh(res.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not duplicate template.");
    } finally {
      setBusy(false);
    }
  }

  async function handleArchive(id: string, archived: boolean) {
    if (!canEdit || busy) return;
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      await post("/api/admin/email-templates", {
        action: "archive",
        templateId: id,
        archived,
      });
      setFeedback(archived ? "Template archived." : "Template restored to active drafts.");
      await refresh(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update archive status.");
    } finally {
      setBusy(false);
    }
  }

  async function handlePublish() {
    if (!isPublisher || busy || !selectedId) return;
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      if (dirty) {
        await post("/api/admin/email-templates", {
          action: "update",
          templateId: selectedId,
          name: draftName,
          description: draftDescription,
          eventKey: draftEventKey,
          category: draftCategory,
          subject: draftSubject,
          preheader: draftPreheader,
          blocks: draftBlocks,
        });
      }
      const res = await post<{ version: TemplateVersion }>("/api/admin/email-templates", {
        action: "publish",
        templateId: selectedId,
        note: publishNote,
      });
      setPublishNote("");
      setDirty(false);
      setFeedback(
        `Published immutable revision v${res.version.versionNumber}. You can now assign it under Event bindings or select it in Marketing campaigns.`
      );
      await refresh(selectedId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Template failed publish validation.");
    } finally {
      setBusy(false);
    }
  }

  async function handleRollback(versionId: string, restoreDraft: boolean) {
    if (!isPublisher || busy || !selectedId) return;
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      const res = await post<{ versionNumber: number }>("/api/admin/email-templates", {
        action: "rollback",
        templateId: selectedId,
        versionId,
        restoreDraft,
      });
      setFeedback(
        `Rolled back published template to v${res.versionNumber}${restoreDraft ? " and restored draft" : ""}.`
      );
      await refresh(selectedId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not roll back revision.");
    } finally {
      setBusy(false);
    }
  }

  async function handleAssignEvent(
    eventKey: TransactionalBindableEventKey,
    templateId: string,
    versionId?: string
  ) {
    if (!isPublisher || busy) return;
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      await post("/api/admin/email-templates", {
        action: "assign_event",
        eventKey,
        templateId,
        versionId: versionId || undefined,
      });
      setFeedback(`Assigned published template to "${eventKey}".`);
      await refresh(selectedId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not assign template to send event.");
    } finally {
      setBusy(false);
    }
  }

  async function handleUnassignEvent(eventKey: TransactionalBindableEventKey) {
    if (!isPublisher || busy) return;
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      await post("/api/admin/email-templates", {
        action: "unassign_event",
        eventKey,
      });
      setFeedback(`Reverted "${eventKey}" to the built-in default template.`);
      await refresh(selectedId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not revert send event.");
    } finally {
      setBusy(false);
    }
  }

  async function handleCapturePreview() {
    if (!canEdit || busy || !draftBlocks.length) return;
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      const res = await post<{ message: string }>("/api/admin/email-templates", {
        action: "capture_preview",
        eventKey: draftEventKey,
        category: draftCategory,
        subject: draftSubject || draftName || "Email Preview",
        preheader: draftPreheader,
        blocks: draftBlocks,
      });
      setFeedback(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not capture synthetic preview.");
    } finally {
      setBusy(false);
    }
  }

  const brandAssetList = useMemo(() => {
    if (!data?.brandAssets) return [];
    return Object.entries(data.brandAssets)
      .filter(([, url]) => typeof url === "string" && url.startsWith("/api/brand/assets/"))
      .map(([key, url]) => ({ key, url }));
  }, [data]);

  return (
    <div className="eb-shell">
      <div className="ops-tabs" role="tablist" aria-label="Email template views">
        <button
          type="button"
          aria-pressed={tab === "builder"}
          onClick={() => setTab("builder")}
        >
          Builder &amp; templates ({data?.templates.filter((t) => t.status === "active").length ?? 0})
        </button>
        <button
          type="button"
          aria-pressed={tab === "bindings"}
          onClick={() => setTab("bindings")}
        >
          Event assignments &amp; defaults
        </button>
        <button
          type="button"
          aria-pressed={tab === "history"}
          onClick={() => setTab("history")}
        >
          Revision history ({selectedTemplate?.versions.length ?? 0})
        </button>
      </div>

      <section className="ops-section">
        <div className="ops-source">
          <div>
            <strong>Transactional auth mail &amp; marketing campaigns remain strictly separated</strong>
            <p>
              Previews always use synthetic data (zero real credentials). Default built-in auth templates stay intact as automatic rollback/fallback.
            </p>
          </div>
          <span className="ops-tag">
            {data?.canCapturePreview ? "Preview capture ready" : `Transport: ${data?.mailTransport || "—"}`}
          </span>
        </div>
      </section>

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

      {tab === "builder" && (
        <div className="eb-workspace">
          {/* LEFT RAIL: Templates library */}
          <aside className="eb-sidebar">
            <section className="ops-section">
              <div className="ops-section-head">
                <h2>Templates</h2>
                {canEdit && (
                  <button
                    type="button"
                    className="ops-primary"
                    onClick={() => setShowCreateForm((v) => !v)}
                    data-create-template-btn
                  >
                    <Plus size={14} /> New
                  </button>
                )}
              </div>

              {showCreateForm && canEdit && (
                <form className="ops-form" onSubmit={handleCreateTemplate}>
                  <label>
                    Template name *
                    <input
                      required
                      value={createName}
                      onChange={(e) => setCreateName(e.target.value)}
                      placeholder="e.g. Custom Signup OTP"
                    />
                  </label>
                  <label>
                    Send event binding
                    <select
                      aria-label="New template send event"
                      value={createEventKey}
                      onChange={(e) => {
                        const next = e.target.value as EmailEventKey;
                        setCreateEventKey(next);
                        if (next === "marketing_campaign") setCreateCategory("marketing");
                        else if (next !== "") setCreateCategory("transactional");
                      }}
                    >
                      <option value="">Unassigned (draft only)</option>
                      {data?.events.map((ev) => (
                        <option key={ev.key} value={ev.key}>
                          {ev.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  {createEventKey === "" && (
                    <label>
                      Channel category
                      <select
                        value={createCategory}
                        onChange={(e) => setCreateCategory(e.target.value as EmailTemplateCategory)}
                      >
                        <option value="transactional">Transactional</option>
                        <option value="marketing">Marketing campaign</option>
                      </select>
                    </label>
                  )}
                  <div className="ops-actions" style={{ padding: 0 }}>
                    <button type="submit" className="ops-primary" disabled={busy}>
                      Create draft
                    </button>
                    <button type="button" onClick={() => setShowCreateForm(false)}>
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="ops-actions" style={{ borderBottom: "1px solid var(--ops-rule)" }}>
                <label className="ops-check" style={{ fontSize: 12 }}>
                  <input
                    type="checkbox"
                    checked={showArchived}
                    onChange={(e) => setShowArchived(e.target.checked)}
                  />
                  <span>Show archived</span>
                </label>
              </div>

              <div className="eb-list">
                {filteredTemplates.length ? (
                  filteredTemplates.map((tpl) => {
                    const isSelected = tpl.id === selectedId;
                    return (
                      <div
                        key={tpl.id}
                        role="button"
                        tabIndex={0}
                        className={`eb-tpl-item ${isSelected ? "is-selected" : ""}`}
                        onClick={() => {
                          setSelectedId(tpl.id);
                          loadDraftFromRecord(tpl);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSelectedId(tpl.id);
                            loadDraftFromRecord(tpl);
                          }
                        }}
                      >
                        <div className="eb-tpl-head">
                          <strong>{tpl.name}</strong>
                          <span
                            className={`ops-tag ${
                              tpl.status === "archived"
                                ? "eb-badge-warn"
                                : tpl.publishedVersion
                                  ? "eb-badge-pub"
                                  : ""
                            }`}
                          >
                            {tpl.status === "archived"
                              ? "Archived"
                              : tpl.publishedVersion
                                ? `v${tpl.publishedVersion.versionNumber}`
                                : "Draft"}
                          </span>
                        </div>
                        <div className="eb-tpl-meta">
                          <span>{eventLabel(tpl.eventKey, data?.events || [])}</span>
                          {tpl.hasUnpublishedChanges && tpl.publishedVersion && (
                            <span>· Unsaved/unpublished edits</span>
                          )}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="ops-empty" style={{ padding: "14px 4px" }}>
                    No templates yet. Create a new template draft to start composing.
                  </p>
                )}
              </div>
            </section>
          </aside>

          {/* MAIN WORKSPACE: Composer + Live Desktop/Mobile Preview */}
          {selectedTemplate ? (
            <div className="eb-editor-grid">
              <div className="eb-composer">
                {/* Template Settings + Subject/Preheader */}
                <section className="ops-section">
                  <div className="ops-section-head">
                    <div>
                      <h2>{draftName || selectedTemplate.name}</h2>
                      <small style={{ color: "var(--ops-sub)" }}>
                        Draft rev #{selectedTemplate.draftRevision}
                        {selectedTemplate.publishedVersion
                          ? ` · Published v${selectedTemplate.publishedVersion.versionNumber}`
                          : " · Never published"}
                        {dirty ? " · Unsaved changes" : ""}
                      </small>
                    </div>
                    {canEdit && (
                      <div className="ops-actions" style={{ padding: 0 }}>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleDuplicate(selectedTemplate.id)}
                          title="Duplicate template"
                        >
                          <Copy size={14} /> Duplicate
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            void handleArchive(
                              selectedTemplate.id,
                              selectedTemplate.status !== "archived"
                            )
                          }
                        >
                          <Archive size={14} />
                          {selectedTemplate.status === "archived" ? "Restore" : "Archive"}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="ops-form">
                    <div className="ops-fields">
                      <label>
                        Template name *
                        <input
                          disabled={!canEdit}
                          value={draftName}
                          onChange={(e) => {
                            setDraftName(e.target.value);
                            setDirty(true);
                          }}
                        />
                      </label>
                      <label>
                        Target event
                        <select
                          aria-label="Target send event"
                          disabled={!canEdit}
                          value={draftEventKey}
                          onChange={(e) => {
                            const next = e.target.value as EmailEventKey;
                            setDraftEventKey(next);
                            if (next === "marketing_campaign") setDraftCategory("marketing");
                            else if (next !== "") setDraftCategory("transactional");
                            setDirty(true);
                          }}
                        >
                          <option value="">Unassigned (draft only)</option>
                          {data?.events.map((ev) => (
                            <option key={ev.key} value={ev.key}>
                              {ev.label}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className="ops-fields">
                      <label>
                        Subject line * (click or drop placeholder)
                        <input
                          data-email-subject-input
                          disabled={!canEdit}
                          value={draftSubject}
                          onFocus={() => {
                            focusTargetRef.current = { kind: "subject" };
                          }}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => handleFieldDrop(e, { kind: "subject" })}
                          onChange={(e) => {
                            setDraftSubject(e.target.value);
                            setDirty(true);
                          }}
                          placeholder="e.g. {{brand_name}} verification code: {{otp_code}}"
                        />
                      </label>
                      <label>
                        Preheader (inbox summary line)
                        <input
                          data-email-preheader-input
                          disabled={!canEdit}
                          value={draftPreheader}
                          onFocus={() => {
                            focusTargetRef.current = { kind: "preheader" };
                          }}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => handleFieldDrop(e, { kind: "preheader" })}
                          onChange={(e) => {
                            setDraftPreheader(e.target.value);
                            setDirty(true);
                          }}
                          placeholder="Short summary shown next to subject"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Searchable Dynamic Placeholder Palette */}
                  <div className="eb-placeholder-box">
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 10,
                        flexWrap: "wrap",
                      }}
                    >
                      <strong style={{ fontSize: 12.5, display: "inline-flex", alignItems: "center", gap: 6 }}>
                        <Sparkles size={14} /> Dynamic placeholders (drag or click to insert into focused field)
                      </strong>
                      <input
                        aria-label="Search placeholders"
                        value={placeholderQuery}
                        onChange={(e) => setPlaceholderQuery(e.target.value)}
                        placeholder="Search placeholders…"
                        style={{
                          width: 210,
                          minHeight: 30,
                          padding: "4px 9px",
                          borderRadius: 4,
                          border: "1px solid #aab4a9",
                          background: "#fff",
                          fontSize: 12,
                        }}
                      />
                    </div>
                    <div className="eb-placeholder-chips" data-placeholder-palette>
                      {filteredPlaceholders.map((p) => {
                        const allowed = isPlaceholderAllowedClient(p, draftEventKey, draftCategory);
                        return (
                          <button
                            key={p.key}
                            type="button"
                            draggable={canEdit}
                            disabled={!canEdit}
                            className={`eb-var-chip ${allowed ? "" : "is-restricted"}`}
                            title={`${p.description} · Sample: ${p.sampleValue}${allowed ? "" : " (Not allowed for selected event)"}`}
                            data-placeholder-chip={p.key}
                            onDragStart={(e) => {
                              e.dataTransfer.setData("application/x-circuspay-placeholder", p.token);
                              e.dataTransfer.effectAllowed = "copy";
                            }}
                            onClick={() => insertPlaceholderToken(p.token)}
                          >
                            <span>{p.label}</span>
                            <code className="eb-var-code">{p.token}</code>
                          </button>
                        );
                      })}
                      {filteredPlaceholders.length === 0 && (
                        <small style={{ color: "var(--ops-sub)" }}>No placeholders match &ldquo;{placeholderQuery}&rdquo;.</small>
                      )}
                    </div>
                  </div>
                </section>

                {/* Block Palette & Drag/Keyboard Reorder Canvas */}
                <section className="ops-section">
                  <div className="ops-section-head">
                    <h2>Email blocks ({draftBlocks.length})</h2>
                    <span>Drag blocks or use ↑ / ↓ keyboard controls</span>
                  </div>

                  {canEdit && (
                    <div className="eb-block-palette" role="group" aria-label="Add email block">
                      {BLOCK_CATALOG.map((item) => (
                        <button
                          key={item.type}
                          type="button"
                          draggable
                          className="eb-palette-btn"
                          data-add-block={item.type}
                          onDragStart={(e) => {
                            setDragNewType(item.type);
                            setDragBlockIndex(null);
                            e.dataTransfer.setData("application/x-circuspay-block-type", item.type);
                            e.dataTransfer.effectAllowed = "copy";
                          }}
                          onDragEnd={() => {
                            setDragNewType(null);
                            setDragOverIndex(null);
                            setCanvasDropActive(false);
                          }}
                          onClick={() => addBlock(item.type)}
                        >
                          <Plus size={13} /> {item.label}
                        </button>
                      ))}
                    </div>
                  )}

                  <div
                    className={`eb-canvas ${canvasDropActive ? "is-drop-active" : ""}`}
                    data-email-canvas
                    onDragOver={(e) => {
                      if (!canEdit) return;
                      if (dragNewType || dragBlockIndex !== null) {
                        e.preventDefault();
                        setCanvasDropActive(true);
                      }
                    }}
                    onDragLeave={() => setCanvasDropActive(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setCanvasDropActive(false);
                      const droppedType =
                        dragNewType ||
                        (e.dataTransfer.getData("application/x-circuspay-block-type") as EmailBlockType);
                      if (droppedType) {
                        addBlock(droppedType);
                      }
                      setDragNewType(null);
                      setDragBlockIndex(null);
                      setDragOverIndex(null);
                    }}
                  >
                    {draftBlocks.map((block, index) => {
                      const isSel = block.id === selectedBlockId;
                      return (
                        <div
                          key={block.id}
                          className={`eb-block-card ${isSel ? "is-selected" : ""} ${
                            dragOverIndex === index ? "is-drag-over" : ""
                          }`}
                          data-block-id={block.id}
                          data-block-type={block.type}
                          data-block-index={index}
                          onDragOver={(e) => {
                            if (!canEdit) return;
                            if (dragBlockIndex !== null || dragNewType) {
                              e.preventDefault();
                              e.stopPropagation();
                              setDragOverIndex(index);
                            }
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (dragBlockIndex !== null) {
                              reorderBlock(dragBlockIndex, index);
                            } else if (dragNewType) {
                              addBlock(dragNewType, index);
                            }
                            setDragBlockIndex(null);
                            setDragNewType(null);
                            setDragOverIndex(null);
                            setCanvasDropActive(false);
                          }}
                          onKeyDown={(e) => {
                            if (!canEdit) return;
                            if (e.altKey && e.key === "ArrowUp") {
                              e.preventDefault();
                              moveBlock(index, -1);
                            } else if (e.altKey && e.key === "ArrowDown") {
                              e.preventDefault();
                              moveBlock(index, 1);
                            }
                          }}
                        >
                          <div
                            className="eb-block-bar"
                            draggable={canEdit}
                            onDragStart={(e) => {
                              setDragBlockIndex(index);
                              setDragNewType(null);
                              e.dataTransfer.effectAllowed = "move";
                              e.dataTransfer.setData("text/plain", String(index));
                            }}
                            onDragEnd={() => {
                              setDragBlockIndex(null);
                              setDragOverIndex(null);
                              setCanvasDropActive(false);
                            }}
                            onClick={() => setSelectedBlockId(block.id)}
                          >
                            <GripVertical size={14} aria-hidden="true" />
                            <strong>{block.type}</strong>
                            <span className="eb-block-summary">{blockSummary(block)}</span>
                            {canEdit && (
                              <div className="eb-block-controls" onClick={(e) => e.stopPropagation()}>
                                <button
                                  type="button"
                                  aria-label={`Move ${block.type} block up`}
                                  title="Move up (Alt+Up)"
                                  disabled={index === 0}
                                  data-move-up={block.id}
                                  onClick={() => moveBlock(index, -1)}
                                >
                                  <ArrowUp size={13} />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Move ${block.type} block down`}
                                  title="Move down (Alt+Down)"
                                  disabled={index === draftBlocks.length - 1}
                                  data-move-down={block.id}
                                  onClick={() => moveBlock(index, 1)}
                                >
                                  <ArrowDown size={13} />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Duplicate ${block.type} block`}
                                  title="Duplicate block"
                                  onClick={() => duplicateBlock(index)}
                                >
                                  <Copy size={12} />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Delete ${block.type} block`}
                                  title="Delete block"
                                  disabled={draftBlocks.length <= 1}
                                  onClick={() => removeBlock(index)}
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            )}
                          </div>

                          {isSel && (
                            <div className="eb-block-body">
                              {block.type === "logo" && (
                                <div className="ops-fields">
                                  <label>
                                    Alignment
                                    <select
                                      disabled={!canEdit}
                                      value={block.align}
                                      onChange={(e) =>
                                        patchBlock(block.id, {
                                          align: e.target.value === "center" ? "center" : "left",
                                        })
                                      }
                                    >
                                      <option value="left">Left</option>
                                      <option value="center">Center</option>
                                    </select>
                                  </label>
                                  <label>
                                    Header tagline (optional)
                                    <input
                                      disabled={!canEdit}
                                      value={block.tagline}
                                      onFocus={() => {
                                        focusTargetRef.current = {
                                          kind: "block",
                                          blockId: block.id,
                                          field: "tagline",
                                        };
                                      }}
                                      onDragOver={(e) => e.preventDefault()}
                                      onDrop={(e) =>
                                        handleFieldDrop(e, {
                                          kind: "block",
                                          blockId: block.id,
                                          field: "tagline",
                                        })
                                      }
                                      onChange={(e) =>
                                        patchBlock(block.id, { tagline: e.target.value })
                                      }
                                    />
                                  </label>
                                </div>
                              )}

                              {block.type === "heading" && (
                                <>
                                  <label>
                                    Heading text
                                    <input
                                      disabled={!canEdit}
                                      value={block.text}
                                      onFocus={() => {
                                        focusTargetRef.current = {
                                          kind: "block",
                                          blockId: block.id,
                                          field: "text",
                                        };
                                      }}
                                      onDragOver={(e) => e.preventDefault()}
                                      onDrop={(e) =>
                                        handleFieldDrop(e, {
                                          kind: "block",
                                          blockId: block.id,
                                          field: "text",
                                        })
                                      }
                                      onChange={(e) =>
                                        patchBlock(block.id, { text: e.target.value })
                                      }
                                    />
                                  </label>
                                  <div className="ops-fields">
                                    <label>
                                      Heading level
                                      <select
                                        disabled={!canEdit}
                                        value={block.level}
                                        onChange={(e) =>
                                          patchBlock(block.id, {
                                            level: e.target.value as "h1" | "h2" | "h3",
                                          })
                                        }
                                      >
                                        <option value="h1">H1 (Primary)</option>
                                        <option value="h2">H2 (Section)</option>
                                        <option value="h3">H3 (Subheading)</option>
                                      </select>
                                    </label>
                                    <label>
                                      Alignment
                                      <select
                                        disabled={!canEdit}
                                        value={block.align}
                                        onChange={(e) =>
                                          patchBlock(block.id, {
                                            align: e.target.value === "center" ? "center" : "left",
                                          })
                                        }
                                      >
                                        <option value="left">Left</option>
                                        <option value="center">Center</option>
                                      </select>
                                    </label>
                                  </div>
                                </>
                              )}

                              {block.type === "text" && (
                                <>
                                  <label>
                                    Paragraph text (plain text — HTML is automatically escaped)
                                    <textarea
                                      rows={4}
                                      disabled={!canEdit}
                                      value={block.text}
                                      onFocus={() => {
                                        focusTargetRef.current = {
                                          kind: "block",
                                          blockId: block.id,
                                          field: "text",
                                        };
                                      }}
                                      onDragOver={(e) => e.preventDefault()}
                                      onDrop={(e) =>
                                        handleFieldDrop(e, {
                                          kind: "block",
                                          blockId: block.id,
                                          field: "text",
                                        })
                                      }
                                      onChange={(e) =>
                                        patchBlock(block.id, { text: e.target.value })
                                      }
                                    />
                                  </label>
                                  <div className="ops-fields">
                                    <label>
                                      Style tone
                                      <select
                                        disabled={!canEdit}
                                        value={block.tone}
                                        onChange={(e) =>
                                          patchBlock(block.id, {
                                            tone: e.target.value as "body" | "muted" | "callout",
                                          })
                                        }
                                      >
                                        <option value="body">Standard body</option>
                                        <option value="callout">Highlighted callout / code box</option>
                                        <option value="muted">Muted helper note</option>
                                      </select>
                                    </label>
                                    <label>
                                      Alignment
                                      <select
                                        disabled={!canEdit}
                                        value={block.align}
                                        onChange={(e) =>
                                          patchBlock(block.id, {
                                            align: e.target.value === "center" ? "center" : "left",
                                          })
                                        }
                                      >
                                        <option value="left">Left</option>
                                        <option value="center">Center</option>
                                      </select>
                                    </label>
                                  </div>
                                </>
                              )}

                              {block.type === "image" && (
                                <>
                                  <label>
                                    Sanitized HTTPS image URL or Brand asset path
                                    <input
                                      disabled={!canEdit}
                                      value={block.src}
                                      placeholder="https://example.com/banner.png or /api/brand/assets/..."
                                      onChange={(e) =>
                                        patchBlock(block.id, { src: e.target.value })
                                      }
                                    />
                                  </label>
                                  {brandAssetList.length > 0 && canEdit && (
                                    <div className="ops-actions" style={{ padding: 0 }}>
                                      {brandAssetList.map((a) => (
                                        <button
                                          key={a.key}
                                          type="button"
                                          onClick={() => patchBlock(block.id, { src: a.url })}
                                        >
                                          <ImageIcon size={12} /> Use brand {a.key}
                                        </button>
                                      ))}
                                    </div>
                                  )}
                                  <div className="ops-fields">
                                    <label>
                                      Alt text (accessibility)
                                      <input
                                        disabled={!canEdit}
                                        value={block.alt}
                                        onFocus={() => {
                                          focusTargetRef.current = {
                                            kind: "block",
                                            blockId: block.id,
                                            field: "alt",
                                          };
                                        }}
                                        onChange={(e) =>
                                          patchBlock(block.id, { alt: e.target.value })
                                        }
                                      />
                                    </label>
                                    <label>
                                      Width
                                      <select
                                        disabled={!canEdit}
                                        value={block.width}
                                        onChange={(e) =>
                                          patchBlock(block.id, {
                                            width: e.target.value === "medium" ? "medium" : "full",
                                          })
                                        }
                                      >
                                        <option value="full">Full width (100%)</option>
                                        <option value="medium">Medium (360px)</option>
                                      </select>
                                    </label>
                                  </div>
                                  <label>
                                    Caption (optional)
                                    <input
                                      disabled={!canEdit}
                                      value={block.caption}
                                      onFocus={() => {
                                        focusTargetRef.current = {
                                          kind: "block",
                                          blockId: block.id,
                                          field: "caption",
                                        };
                                      }}
                                      onChange={(e) =>
                                        patchBlock(block.id, { caption: e.target.value })
                                      }
                                    />
                                  </label>
                                </>
                              )}

                              {block.type === "button" && (
                                <>
                                  <div className="ops-fields">
                                    <label>
                                      Button label
                                      <input
                                        disabled={!canEdit}
                                        value={block.label}
                                        onFocus={() => {
                                          focusTargetRef.current = {
                                            kind: "block",
                                            blockId: block.id,
                                            field: "label",
                                          };
                                        }}
                                        onChange={(e) =>
                                          patchBlock(block.id, { label: e.target.value })
                                        }
                                      />
                                    </label>
                                    <label>
                                      Link destination (first-party security links are server-generated)
                                      <select
                                        disabled={!canEdit}
                                        value={block.urlType}
                                        onChange={(e) =>
                                          patchBlock(block.id, {
                                            urlType: e.target.value as ButtonUrlType,
                                          })
                                        }
                                      >
                                        {BUTTON_URL_OPTIONS.map((opt) => (
                                          <option key={opt.value} value={opt.value}>
                                            {opt.label}
                                          </option>
                                        ))}
                                      </select>
                                    </label>
                                  </div>
                                  {block.urlType === "custom_https" && (
                                    <label>
                                      Custom HTTPS URL
                                      <input
                                        type="url"
                                        disabled={!canEdit}
                                        value={block.customUrl}
                                        placeholder="https://paystrax.example/merchant-review"
                                        onChange={(e) =>
                                          patchBlock(block.id, { customUrl: e.target.value })
                                        }
                                      />
                                    </label>
                                  )}
                                  <div className="ops-fields">
                                    <label>
                                      Button style
                                      <select
                                        disabled={!canEdit}
                                        value={block.style}
                                        onChange={(e) =>
                                          patchBlock(block.id, {
                                            style: e.target.value === "secondary" ? "secondary" : "primary",
                                          })
                                        }
                                      >
                                        <option value="primary">Primary solid</option>
                                        <option value="secondary">Secondary outline</option>
                                      </select>
                                    </label>
                                    <label>
                                      Alignment
                                      <select
                                        disabled={!canEdit}
                                        value={block.align}
                                        onChange={(e) =>
                                          patchBlock(block.id, {
                                            align: e.target.value === "center" ? "center" : "left",
                                          })
                                        }
                                      >
                                        <option value="left">Left</option>
                                        <option value="center">Center</option>
                                      </select>
                                    </label>
                                  </div>
                                </>
                              )}

                              {block.type === "spacer" && (
                                <label>
                                  Spacer height
                                  <select
                                    disabled={!canEdit}
                                    value={block.size}
                                    onChange={(e) =>
                                      patchBlock(block.id, {
                                        size: e.target.value as "sm" | "md" | "lg",
                                      })
                                    }
                                  >
                                    <option value="sm">Small (10px)</option>
                                    <option value="md">Medium (20px)</option>
                                    <option value="lg">Large (30px)</option>
                                  </select>
                                </label>
                              )}

                              {block.type === "footer" && (
                                <>
                                  <label>
                                    Footer note
                                    <textarea
                                      rows={3}
                                      disabled={!canEdit}
                                      value={block.text}
                                      onFocus={() => {
                                        focusTargetRef.current = {
                                          kind: "block",
                                          blockId: block.id,
                                          field: "text",
                                        };
                                      }}
                                      onDragOver={(e) => e.preventDefault()}
                                      onDrop={(e) =>
                                        handleFieldDrop(e, {
                                          kind: "block",
                                          blockId: block.id,
                                          field: "text",
                                        })
                                      }
                                      onChange={(e) =>
                                        patchBlock(block.id, { text: e.target.value })
                                      }
                                    />
                                  </label>
                                  <label className="ops-check">
                                    <input
                                      type="checkbox"
                                      disabled={!canEdit}
                                      checked={block.showSupportDetails}
                                      onChange={(e) =>
                                        patchBlock(block.id, {
                                          showSupportDetails: e.target.checked,
                                        })
                                      }
                                    />
                                    <span>Include published brand support contact details</span>
                                  </label>
                                  <label className="ops-check">
                                    <input
                                      type="checkbox"
                                      disabled={!canEdit}
                                      checked={block.includeUnsubscribeLink}
                                      onChange={(e) =>
                                        patchBlock(block.id, {
                                          includeUnsubscribeLink: e.target.checked,
                                        })
                                      }
                                    />
                                    <span>
                                      Include first-party campaign unsubscribe link (&#123;&#123;unsubscribe_url&#125;&#125; — required for marketing)
                                    </span>
                                  </label>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Server Validation Feedback */}
                  {liveValidation && (
                    <div
                      className={`eb-validation-box ${
                        liveValidation.validForPublish ? "is-ok" : "is-err"
                      }`}
                      data-template-validation={liveValidation.validForPublish ? "valid" : "invalid"}
                    >
                      <strong>
                        {liveValidation.validForPublish
                          ? "Publish validation passed"
                          : "Publish validation blocked — resolve before publishing:"}
                      </strong>
                      {liveValidation.errors.length > 0 && (
                        <ul>
                          {liveValidation.errors.map((err, i) => (
                            <li key={i}>{err}</li>
                          ))}
                        </ul>
                      )}
                      {liveValidation.warnings.length > 0 && (
                        <ul>
                          {liveValidation.warnings.map((w, i) => (
                            <li key={i}>Note: {w}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}

                  {/* Save / Publish / Capture Bar */}
                  <div className="ops-save">
                    <div className="ops-actions" style={{ padding: 0 }}>
                      {canEdit && (
                        <button
                          type="button"
                          className="ops-primary"
                          disabled={busy}
                          onClick={() => void handleSaveDraft()}
                          data-save-draft-btn
                        >
                          <Save size={14} /> Save draft
                        </button>
                      )}
                      {canEdit && data?.canCapturePreview && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleCapturePreview()}
                          data-capture-preview-btn
                        >
                          <Send size={14} /> Capture preview copy
                        </button>
                      )}
                    </div>

                    {isPublisher && (
                      <div className="ops-actions" style={{ padding: 0 }}>
                        <input
                          aria-label="Publish revision note"
                          placeholder="Revision note (optional)"
                          value={publishNote}
                          onChange={(e) => setPublishNote(e.target.value)}
                          style={{
                            width: 190,
                            minHeight: 34,
                            padding: "4px 8px",
                            borderRadius: 4,
                            border: "1px solid #aab4a9",
                            background: "#fff",
                            fontSize: 12,
                          }}
                        />
                        <button
                          type="button"
                          className="ops-primary"
                          disabled={busy || !liveValidation?.validForPublish}
                          onClick={() => void handlePublish()}
                          data-publish-template-btn
                        >
                          <Layers size={14} /> Publish revision
                        </button>
                      </div>
                    )}
                  </div>
                </section>
              </div>

              {/* RIGHT PANE: Sandboxed Desktop / Mobile / Plain-Text Preview */}
              <div className="eb-preview-pane">
                <section className="ops-section">
                  <div className="ops-section-head">
                    <h2>Live preview (synthetic data)</h2>
                    <div className="ops-actions" style={{ padding: 0 }}>
                      <button
                        type="button"
                        aria-pressed={previewViewport === "desktop"}
                        onClick={() => setPreviewViewport("desktop")}
                        data-preview-desktop
                      >
                        <Monitor size={14} /> Desktop
                      </button>
                      <button
                        type="button"
                        aria-pressed={previewViewport === "mobile"}
                        onClick={() => setPreviewViewport("mobile")}
                        data-preview-mobile
                      >
                        <Smartphone size={14} /> Mobile
                      </button>
                      <button
                        type="button"
                        aria-pressed={previewViewport === "text"}
                        onClick={() => setPreviewViewport("text")}
                        data-preview-text
                      >
                        <FileText size={14} /> Plain text
                      </button>
                    </div>
                  </div>

                  {preview && (
                    <div className="eb-preview-meta">
                      <div>
                        <strong>Subject:</strong> <span>{preview.subject}</span>
                      </div>
                      {preview.preheader && (
                        <div>
                          <strong>Preheader:</strong> <span>{preview.preheader}</span>
                        </div>
                      )}
                      <div>
                        <span>Synthetic preview data only (Alex Rivera · alex.rivera@example.invalid) — zero real credentials.</span>
                      </div>
                    </div>
                  )}

                  <div className="eb-preview-stage">
                    {preview ? (
                      previewViewport === "text" ? (
                        <pre className="eb-preview-text" data-preview-plain-output>
                          {preview.text}
                        </pre>
                      ) : (
                        <iframe
                          title="Rendered email preview"
                          sandbox=""
                          srcDoc={preview.html}
                          className={`eb-preview-frame ${
                            previewViewport === "mobile" ? "is-mobile" : ""
                          }`}
                          data-preview-iframe={previewViewport}
                        />
                      )
                    ) : (
                      <p className="ops-empty">Preview compiles automatically as you edit blocks.</p>
                    )}
                  </div>
                </section>
              </div>
            </div>
          ) : (
            <section className="ops-section">
              <div className="ops-empty">
                <strong>No email template selected</strong>
                <p>
                  Built-in default templates remain active for all transactional auth events until a published template is explicitly assigned.
                </p>
                {canEdit && (
                  <button
                    type="button"
                    className="ops-primary"
                    onClick={() => setShowCreateForm(true)}
                  >
                    <Plus size={14} /> Create first template draft
                  </button>
                )}
              </div>
            </section>
          )}
        </div>
      )}

      {tab === "bindings" && data && (
        <>
          <section className="ops-section">
            <div className="ops-section-head">
              <h2>Transactional send event assignments</h2>
              <span>Default built-in templates remain active as rollback/fallback</span>
            </div>
            <div className="ops-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Send event</th>
                    <th>Active template</th>
                    <th>Requirements</th>
                    <th>Publisher assignment</th>
                  </tr>
                </thead>
                <tbody>
                  {data.events
                    .filter((ev) => ev.bindableTransactional)
                    .map((ev) => {
                      const key = ev.key as TransactionalBindableEventKey;
                      const activeBinding = data.bindings[key];
                      const candidates = data.templates.filter(
                        (t) =>
                          t.status === "active" &&
                          t.category === "transactional" &&
                          t.publishedVersion !== null &&
                          (t.eventKey === key || t.eventKey === "")
                      );
                      return (
                        <tr key={key} data-event-binding-row={key}>
                          <td>
                            <strong>{ev.label}</strong>
                            <small>{ev.description}</small>
                          </td>
                          <td>
                            {activeBinding ? (
                              <>
                                <span className="ops-tag eb-badge-pub">
                                  {activeBinding.templateName} (v{activeBinding.versionNumber})
                                </span>
                                <small>
                                  Assigned by {activeBinding.assignedBy}
                                </small>
                              </>
                            ) : (
                              <span className="ops-tag">Built-in default template</span>
                            )}
                          </td>
                          <td>
                            {ev.requiredPlaceholders.length
                              ? ev.requiredPlaceholders.map((p) => `{{${p}}}`).join(", ")
                              : "No OTP/reset placeholders allowed"}
                          </td>
                          <td>
                            {isPublisher ? (
                              <div className="ops-actions" style={{ padding: 0 }}>
                                <select
                                  aria-label={`Assign template for ${ev.label}`}
                                  defaultValue={activeBinding?.templateId || ""}
                                  onChange={(e) => {
                                    const tplId = e.target.value;
                                    if (!tplId) {
                                      void handleUnassignEvent(key);
                                    } else {
                                      void handleAssignEvent(key, tplId);
                                    }
                                  }}
                                  style={{ minHeight: 34, padding: "4px 8px" }}
                                >
                                  <option value="">Built-in default template</option>
                                  {candidates.map((c) => (
                                    <option key={c.id} value={c.id}>
                                      {c.name} (published v{c.publishedVersion!.versionNumber})
                                    </option>
                                  ))}
                                </select>
                                {activeBinding && (
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => void handleUnassignEvent(key)}
                                  >
                                    <RotateCcw size={13} /> Reset to default
                                  </button>
                                )}
                              </div>
                            ) : (
                              <small>Publisher role required to change live bindings</small>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="ops-section">
            <div className="ops-section-head">
              <h2>Marketing campaign templates (separate from transactional auth mail)</h2>
              <span>{data.publishedMarketingTemplates.length} published</span>
            </div>
            <div className="ops-source">
              <div>
                <strong>Published marketing templates are selected per campaign draft in Contacts &amp; campaigns</strong>
                <p>
                  Marketing templates require &#123;&#123;unsubscribe_url&#125;&#125; and cannot reference OTP or password-reset variables. Unspecified destinations remain unassigned with no arbitrary recipients.
                </p>
              </div>
              <span className="ops-tag">Marketing only</span>
            </div>
          </section>
        </>
      )}

      {tab === "history" && (
        <section className="ops-section">
          <div className="ops-section-head">
            <h2>
              Published revision history
              {selectedTemplate ? ` — ${selectedTemplate.name}` : ""}
            </h2>
            <span>{selectedTemplate?.versions.length ?? 0} immutable revisions</span>
          </div>
          {selectedTemplate?.versions.length ? (
            <div className="ops-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Version</th>
                    <th>Subject</th>
                    <th>Event</th>
                    <th>Published by</th>
                    <th>Note</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedTemplate.versions.map((ver) => {
                    const isCurrent = selectedTemplate.publishedVersionId === ver.id;
                    return (
                      <tr key={ver.id}>
                        <td>
                          <strong>v{ver.versionNumber}</strong>
                          {isCurrent && <small>Active published revision</small>}
                        </td>
                        <td>{ver.subject}</td>
                        <td>{ver.eventKey || "unassigned"}</td>
                        <td>
                          {ver.publishedBy}
                          <small>{new Date(ver.publishedAt).toLocaleString()}</small>
                        </td>
                        <td>{ver.note || "—"}</td>
                        <td>
                          <div className="ops-actions" style={{ padding: 0 }}>
                            {canEdit && (
                              <button
                                type="button"
                                onClick={() => {
                                  setDraftSubject(ver.subject);
                                  setDraftPreheader(ver.preheader);
                                  setDraftBlocks(ver.blocks);
                                  setDirty(true);
                                  setTab("builder");
                                  setFeedback(`Loaded v${ver.versionNumber} into draft editor (not saved yet).`);
                                }}
                              >
                                <Type size={13} /> Load into draft
                              </button>
                            )}
                            {isPublisher && !isCurrent && (
                              <button
                                type="button"
                                className="ops-primary"
                                disabled={busy}
                                onClick={() => void handleRollback(ver.id, true)}
                                data-rollback-version={ver.versionNumber}
                              >
                                <RotateCcw size={13} /> Roll back to v{ver.versionNumber}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="ops-empty">
              No published revisions yet for this template. Draft changes stay isolated until published by a publisher.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
