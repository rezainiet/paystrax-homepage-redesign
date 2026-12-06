"use client";

import { useRef, useState } from "react";
import { BRAND } from "@/config/brand";

export function EnquiryDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [copyStatus, setCopyStatus] = useState("");

  const handleCopy = async () => {
    const field = textareaRef.current;
    if (!field) return;
    try {
      await navigator.clipboard.writeText(field.value);
      setCopyStatus("Copied. You can now paste your message into Telegram.");
    } catch {
      field.focus();
      field.select();
      setCopyStatus(
        "Select and copy the message, then paste it into Telegram."
      );
    }
  };

  return (
    <dialog
      id="enquiry-dialog"
      ref={dialogRef}
      aria-labelledby="enquiry-title"
      onClick={(e) => {
        const dialog = dialogRef.current;
        if (e.target === dialog && dialog) {
          const b = dialog.getBoundingClientRect();
          if (
            e.clientX < b.left ||
            e.clientX > b.right ||
            e.clientY < b.top ||
            e.clientY > b.bottom
          ) {
            dialog.close();
          }
        }
      }}
    >
      <button
        type="button"
        className="dialog-close"
        aria-label="Close dialog"
        onClick={() => dialogRef.current?.close()}
      >
        ×
      </button>
      <p className="eyebrow">YOUR ENQUIRY</p>
      <h2 id="enquiry-title">Ready to share.</h2>
      <p>
        Your message has been prepared on your device. Copy it, then open our
        Telegram contact to send it.
      </p>
      <textarea
        id="enquiry-message"
        ref={textareaRef}
        readOnly
        aria-label="Prepared enquiry"
        rows={8}
      ></textarea>
      <div className="button-row">
        <button
          className="button primary"
          id="copy-enquiry"
          onClick={handleCopy}
        >
          Copy message
        </button>
        {BRAND.telegramUrl ? (
          <a
            className="button outline"
            href={BRAND.telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open Telegram ↗
          </a>
        ) : (
          <button
            type="button"
            className="button outline"
            disabled
            aria-disabled="true"
            title="Telegram URL pending"
          >
            Telegram pending
          </button>
        )}
      </div>
      <p id="copy-status" role="status">
        {copyStatus}
      </p>
    </dialog>
  );
}
