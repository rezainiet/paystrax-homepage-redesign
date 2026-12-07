import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { RenderedEmail } from "./templates";

export type MailTransportMode = "capture" | "resend" | "postmark" | "sendgrid" | "unconfigured";

export interface OutboundEmail {
  to: string;
  rendered: RenderedEmail;
}

export interface MailDeliveryResult {
  ok: true;
  mode: Exclude<MailTransportMode, "unconfigured">;
  id: string;
  capturedPath?: string;
}

const RESERVED_SYNTHETIC_DOMAINS = [".invalid", ".example", ".localhost", ".test"];

function isSyntheticRecipient(address: string): boolean {
  const lower = address.trim().toLowerCase();
  return RESERVED_SYNTHETIC_DOMAINS.some((suffix) => lower.endsWith(suffix));
}

export function resolveMailTransportMode(): MailTransportMode {
  const raw = (process.env.CIRCUSPAY_MAIL_TRANSPORT || "").trim().toLowerCase();
  if (raw === "capture" || raw === "resend" || raw === "postmark" || raw === "sendgrid") {
    return raw;
  }
  if (process.env.NODE_ENV !== "production" || process.env.CIRCUSPAY_LOCAL_PREVIEW === "true") {
    return "capture";
  }
  return "unconfigured";
}

export function resolveMailCaptureDir(): string {
  const explicit = process.env.CIRCUSPAY_MAIL_CAPTURE_DIR?.trim();
  if (explicit) return path.resolve(explicit);
  const dbPath = process.env.CIRCUSPAY_DB_PATH?.trim();
  if (dbPath) return path.join(path.dirname(path.resolve(dbPath)), "mail-capture");
  return path.resolve(".local-data", "mail-capture");
}

function resolveSender(): { from: string; replyTo?: string } {
  const from = (process.env.CIRCUSPAY_MAIL_FROM || "").trim();
  const replyTo = (process.env.CIRCUSPAY_MAIL_REPLY_TO || "").trim() || undefined;
  return {
    from: from || "PayStrax <no-reply@paystrax.invalid>",
    replyTo,
  };
}

export function getMailTransportStatus(): {
  transport: MailTransportMode;
  configured: boolean;
  fromConfigured: boolean;
} {
  const transport = resolveMailTransportMode();
  const fromConfigured = Boolean(process.env.CIRCUSPAY_MAIL_FROM?.trim());
  const configured =
    transport === "capture" ||
    (transport === "resend" && Boolean(process.env.RESEND_API_KEY?.trim()) && fromConfigured) ||
    (transport === "postmark" && Boolean(process.env.POSTMARK_SERVER_TOKEN?.trim()) && fromConfigured) ||
    (transport === "sendgrid" && Boolean(process.env.SENDGRID_API_KEY?.trim()) && fromConfigured);

  return { transport, configured, fromConfigured };
}

export async function sendTransactionalEmail(outbound: OutboundEmail): Promise<MailDeliveryResult> {
  const mode = resolveMailTransportMode();
  const { from, replyTo } = resolveSender();
  const id = randomUUID();
  const to = outbound.to.trim().toLowerCase();

  if (mode === "unconfigured") {
    throw new Error("Transactional email transport is not configured.");
  }

  if (mode === "capture") {
    const dir = resolveMailCaptureDir();
    await mkdir(dir, { recursive: true, mode: 0o700 });
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const base = `${stamp}-${outbound.rendered.templateId}-${id.slice(0, 8)}`;
    const htmlFile = path.join(dir, `${base}.html`);
    const textFile = path.join(dir, `${base}.txt`);
    const jsonFile = path.join(dir, `${base}.json`);

    await writeFile(htmlFile, outbound.rendered.html, { encoding: "utf8", mode: 0o600 });
    await writeFile(textFile, outbound.rendered.text, { encoding: "utf8", mode: 0o600 });
    await writeFile(
      jsonFile,
      JSON.stringify(
        {
          id,
          capturedAt: new Date().toISOString(),
          mode: "capture",
          templateId: outbound.rendered.templateId,
          from,
          replyTo: replyTo || null,
          to,
          subject: outbound.rendered.subject,
          text: outbound.rendered.text,
          htmlFile,
          textFile,
        },
        null,
        2
      ),
      { encoding: "utf8", mode: 0o600 }
    );
    return { ok: true, mode: "capture", id, capturedPath: jsonFile };
  }

  // Safeguard: never transmit synthetic test addresses to live external mail providers
  if (isSyntheticRecipient(to)) {
    throw new Error("Refusing to send synthetic test address through a live mail provider.");
  }

  if (!process.env.CIRCUSPAY_MAIL_FROM?.trim()) {
    throw new Error("CIRCUSPAY_MAIL_FROM must be set for live mail delivery.");
  }

  if (mode === "resend") {
    const apiKey = process.env.RESEND_API_KEY?.trim();
    if (!apiKey) throw new Error("RESEND_API_KEY is required when CIRCUSPAY_MAIL_TRANSPORT=resend.");
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: replyTo,
        subject: outbound.rendered.subject,
        html: outbound.rendered.html,
        text: outbound.rendered.text,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`Resend API error (HTTP ${res.status}).`);
    return { ok: true, mode: "resend", id };
  }

  if (mode === "postmark") {
    const token = process.env.POSTMARK_SERVER_TOKEN?.trim();
    if (!token) throw new Error("POSTMARK_SERVER_TOKEN is required when CIRCUSPAY_MAIL_TRANSPORT=postmark.");
    const res = await fetch("https://api.postmarkapp.com/email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-Postmark-Server-Token": token,
      },
      body: JSON.stringify({
        From: from,
        To: to,
        ReplyTo: replyTo,
        Subject: outbound.rendered.subject,
        HtmlBody: outbound.rendered.html,
        TextBody: outbound.rendered.text,
        MessageStream: process.env.POSTMARK_MESSAGE_STREAM || "outbound",
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`Postmark API error (HTTP ${res.status}).`);
    return { ok: true, mode: "postmark", id };
  }

  const sgKey = process.env.SENDGRID_API_KEY?.trim();
  if (!sgKey) throw new Error("SENDGRID_API_KEY is required when CIRCUSPAY_MAIL_TRANSPORT=sendgrid.");
  const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${sgKey}`,
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: to }] }],
      from: { email: from.match(/<([^>]+)>/)?.[1] || from, name: from.includes("<") ? from.split("<")[0].trim() : undefined },
      reply_to: replyTo ? { email: replyTo } : undefined,
      subject: outbound.rendered.subject,
      content: [
        { type: "text/plain", value: outbound.rendered.text },
        { type: "text/html", value: outbound.rendered.html },
      ],
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`SendGrid API error (HTTP ${res.status}).`);
  return { ok: true, mode: "sendgrid", id };
}
