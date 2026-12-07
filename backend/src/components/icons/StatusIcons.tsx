import React from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Clock, Info, WifiOff } from "lucide-react";
import { cn } from "@/lib/format";

/**
 * Original PayStrax domain icons drawn on a 24x24 grid with 1.85px stroke,
 * round caps/joins, and optical alignment matching Lucide icons.
 * Used only where Lucide leaves a meaningful payments-domain gap.
 */

/** Payment confirmation: card/receipt frame integrated with a crisp confirmation check. */
export function PaymentConfirmedIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={cn("shrink-0", className)}
    >
      <path d="M5 4.5h10.5L19 8v4" />
      <path d="M5 4.5v15a1 1 0 0 0 1 1h5.5" />
      <path d="M8.5 9.5h6" />
      <path d="M8.5 13h3.5" />
      <path d="m14.5 18.2 2.1 2.1 4.4-4.6" />
    </svg>
  );
}

/** Settlement cycle: stacked ledger bars showing settlement occurs on a separate agreed schedule. */
export function SettlementCycleIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={cn("shrink-0", className)}
    >
      <rect x="3.5" y="5" width="13" height="5" rx="1.5" />
      <rect x="7.5" y="14" width="13" height="5" rx="1.5" />
      <path d="M16.5 7.5h2a2 2 0 0 1 2 2v1.5" />
      <path d="M7.5 16.5h-2a2 2 0 0 1-2-2V13" />
    </svg>
  );
}

/** Pending activation: architectural segmented ring indicating provider/underwriting gate. */
export function PendingActivationIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={cn("shrink-0", className)}
    >
      <path d="M12 3a9 9 0 0 1 8.49 6" />
      <path d="M20.49 15A9 9 0 0 1 12 21a9 9 0 0 1-8.49-6" strokeDasharray="2.5 3.2" />
      <path d="M3.51 9A9 9 0 0 1 12 3" />
      <path d="M12 8v4.2l2.8 1.6" />
    </svg>
  );
}

export type SemanticTone = "confirmed" | "pending" | "settlement" | "warning" | "error" | "offline" | "info";

const TONE_STYLES: Record<SemanticTone, string> = {
  confirmed: "border-[#B9D5C4] bg-[#E8F3EC] text-[#145339]",
  pending: "border-[#E3CBA3] bg-[#FCF4E4] text-[#7A4B0C]",
  settlement: "border-[#C7D4CE] bg-[#EEF3F0] text-[#1E4738]",
  warning: "border-[#E6C3A1] bg-[#FDF1E6] text-[#8A3B12]",
  error: "border-[#E5B8AE] bg-[#FCEBE7] text-[#8F2815]",
  offline: "border-[#D1CFC7] bg-[#F2F1EC] text-[#4C4A43]",
  info: "border-[#C8D4DA] bg-[#EFF4F6] text-[#1D4859]",
};

export function SemanticStatusBadge({
  tone,
  label,
  className,
}: {
  tone: SemanticTone;
  label: string;
  className?: string;
}) {
  const Icon =
    tone === "confirmed"
      ? CheckCircle2
      : tone === "pending"
        ? PendingActivationIcon
        : tone === "settlement"
          ? SettlementCycleIcon
          : tone === "warning"
            ? AlertTriangle
            : tone === "error"
              ? AlertCircle
              : tone === "offline"
                ? WifiOff
                : Info;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[5px] border px-2 py-0.5 text-[11.5px] font-semibold leading-snug",
        TONE_STYLES[tone],
        className
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function StatusInlineIcon({
  tone,
  className = "h-4 w-4",
}: {
  tone: SemanticTone;
  className?: string;
}) {
  const Icon =
    tone === "confirmed"
      ? PaymentConfirmedIcon
      : tone === "pending"
        ? Clock
        : tone === "settlement"
          ? SettlementCycleIcon
          : tone === "warning"
            ? AlertTriangle
            : tone === "error"
              ? AlertCircle
              : tone === "offline"
                ? WifiOff
                : Info;
  return <Icon className={cn("shrink-0", className)} aria-hidden="true" />;
}
