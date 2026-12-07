"use client";

import React, { useEffect } from "react";
import { ChevronDown, Copy, Check, X } from "lucide-react";
import { cn } from "@/lib/format";

/* ---------------- Editorial Financial Figure (Fractional Cents) ---------------- */
export function Money({
  amount,
  currency = "EUR",
  size = "md",
  signed = false,
  className,
}: {
  amount: number;
  currency?: "EUR" | "USD" | "GBP" | "USDT";
  size?: "sm" | "md" | "lg" | "hero";
  signed?: boolean;
  className?: string;
}) {
  const abs = Math.abs(amount);
  const sign = signed ? (amount < 0 ? "−" : "+") : amount < 0 ? "−" : "";
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(abs);
  const [whole, cents] = formatted.split(".");
  const prefix = currency === "EUR" ? "€" : currency === "GBP" ? "£" : currency === "USD" ? "$" : "";
  const suffix = currency === "USDT" ? " USDT" : "";

  return (
    <span
      className={cn(
        "tabular-nums tracking-[-0.025em]",
        size === "hero" && "text-[32px] sm:text-[36px] font-semibold leading-none text-[#0C1116]",
        size === "lg" && "text-[22px] font-semibold leading-tight text-[#0C1116]",
        size === "md" && "text-[14px] font-medium text-[#0C1116]",
        size === "sm" && "text-[13px] font-medium text-[#0C1116]",
        className
      )}
    >
      {sign}
      {prefix}
      {whole}
      <span
        className={cn(
          "font-normal text-[#7F8895]",
          size === "hero" && "text-[22px] sm:text-[24px]",
          size === "lg" && "text-[16px]"
        )}
      >
        .{cents}
      </span>
      {suffix && (
        <span className="ml-1 font-mono text-[0.65em] font-medium tracking-normal text-[#525B66]">
          USDT
        </span>
      )}
    </span>
  );
}

/* ---------------- Clean Page Header (Zero AI Eyebrow Kicker) ---------------- */
export function PageHeader({
  title,
  description,
  badge,
  actions,
  bordered = false,
}: {
  eyebrow?: string; // kept optional for backwards compatibility but intentionally suppressed in clean layout
  title: string;
  description?: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  bordered?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
        bordered ? "border-b border-[#E6E8EC] pb-5" : "pb-1"
      )}
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-[20px] sm:text-[22px] font-semibold leading-7 tracking-[-0.025em] text-[#0C1116]">
            {title}
          </h1>
          {badge}
        </div>
        {description && (
          <p className="mt-0.5 text-[13.5px] leading-5 text-[#525B66]">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

/* ---------------- Subtle Surface Container (Used Sparingly, Never Nested) ---------------- */
export function Panel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-lg border border-[#E6E8EC] bg-white", className)}>
      {children}
    </div>
  );
}

/* ---------------- Borderless Inline Metric Strip (Stripe / Mercury Style) ---------------- */
export interface KpiItem {
  label: string;
  value: string;
  subtext?: string;
  delta?: string;
  deltaTone?: "positive" | "negative" | "neutral";
  active?: boolean;
  onClick?: () => void;
}

export function KpiLedgerStrip({
  items,
  columns = 4,
  loading = false,
}: {
  items: KpiItem[];
  columns?: 3 | 4 | 5;
  loading?: boolean;
}) {
  const gridCols =
    columns === 5
      ? "grid-cols-2 sm:grid-cols-3 xl:grid-cols-5"
      : columns === 3
        ? "grid-cols-1 sm:grid-cols-3"
        : "grid-cols-2 lg:grid-cols-4";

  return (
    <div
      className={cn(
        "grid border-y border-[#E6E8EC] bg-white",
        gridCols
      )}
    >
      {items.map((item, i) => {
        const Tag = item.onClick ? "button" : "div";
        return (
          <Tag
            key={item.label}
            type={item.onClick ? "button" : undefined}
            onClick={item.onClick}
            className={cn(
              "relative px-4 py-3.5 text-left transition-colors first:pl-0",
              i > 0 && "border-t border-[#E6E8EC] sm:border-t-0",
              columns === 3 && i > 0 && "sm:border-l sm:border-[#E6E8EC] sm:pl-5",
              columns === 4 &&
                (i % 2 === 1 ? "border-l border-[#E6E8EC] pl-4" : "pl-0") +
                  (i >= 2 ? " border-t lg:border-t-0" : "") +
                  (i > 0 ? " lg:border-l lg:border-[#E6E8EC] lg:pl-5" : ""),
              columns === 5 &&
                (i > 0 ? "xl:border-l xl:border-[#E6E8EC] xl:pl-5" : ""),
              item.onClick && "cursor-pointer hover:bg-[#F7F8F9]",
              item.active && "bg-[#F7F8F9]/80"
            )}
          >
            {item.active && (
              <span className="absolute inset-x-0 top-0 h-[2px] bg-[#0A586B]" aria-hidden="true" />
            )}
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-medium text-[#525B66]">{item.label}</span>
              {item.delta && !loading && (
                <span
                  className={cn(
                    "text-[11.5px] font-medium tabular-nums",
                    item.deltaTone === "positive" && "text-[#0E7A48]",
                    item.deltaTone === "negative" && "text-[#B42318]",
                    (!item.deltaTone || item.deltaTone === "neutral") && "text-[#7F8895]"
                  )}
                >
                  {item.delta}
                </span>
              )}
            </div>
            {loading ? (
              <div className="mt-1.5 h-6 w-24 animate-pulse rounded bg-[#EFF1F4]" />
            ) : (
              <p className="mt-1 text-[20px] sm:text-[21px] font-semibold leading-6 tracking-[-0.025em] text-[#0C1116] tabular-nums">
                {item.value}
              </p>
            )}
            {item.subtext && (
              <p className="mt-1 text-[11.5px] text-[#7F8895] tabular-nums">{item.subtext}</p>
            )}
          </Tag>
        );
      })}
    </div>
  );
}

/* ---------------- Buttons ---------------- */
export type ButtonVariant = "primary" | "brand" | "secondary" | "ghost" | "danger";

export function Button({
  variant = "secondary",
  size = "md",
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-md font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer whitespace-nowrap",
        size === "sm" && "h-8 px-2.5 text-[12.5px]",
        size === "md" && "h-9 px-3.5 text-[13px]",
        size === "lg" && "h-10 px-4 text-[13.5px]",
        variant === "primary" && "bg-[#0C1116] text-white hover:bg-[#222933]",
        variant === "brand" && "bg-[#0A586B] text-white hover:bg-[#074453]",
        variant === "secondary" &&
          "border border-[#D5D9DF] bg-white text-[#0C1116] hover:bg-[#F7F8F9] hover:border-[#BFC5CE]",
        variant === "ghost" && "text-[#4E5764] hover:bg-[#F1F3F5] hover:text-[#0C1116]",
        variant === "danger" && "bg-[#B42318] text-white hover:bg-[#912018]",
        className
      )}
    >
      {children}
    </button>
  );
}

/* ---------------- Restrained Status Indicator (Exception-First Semantics) ---------------- */
export type StatusTone = "success" | "warning" | "danger" | "brand" | "neutral";

export function StatusBadge({
  label,
  tone = "neutral",
  dot = true,
  subtle = true,
}: {
  label: string;
  tone?: StatusTone;
  dot?: boolean;
  subtle?: boolean;
}) {
  // Normal/healthy states use quiet typography + semantic dot (no noisy colored box wall!)
  // Actionable exceptions (warning / danger) receive a gentle borderless soft tint.
  if (subtle && (tone === "success" || tone === "neutral")) {
    return (
      <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#4E5764] whitespace-nowrap">
        {dot && (
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full shrink-0",
              tone === "success" ? "bg-[#109457]" : "bg-[#9AA2AE]"
            )}
          />
        )}
        <span className={tone === "success" ? "text-[#0C1116]" : "text-[#525B66]"}>{label}</span>
      </span>
    );
  }

  const styles: Record<StatusTone, { wrap: string; dot: string }> = {
    success: { wrap: "bg-[#EDF8F2] text-[#0E7A48]", dot: "bg-[#109457]" },
    warning: { wrap: "bg-[#FEF6E7] text-[#9A5504]", dot: "bg-[#D97706]" },
    danger: { wrap: "bg-[#FEF2F2] text-[#B42318]", dot: "bg-[#DC2626]" },
    brand: { wrap: "bg-[#EEF6F8] text-[#0A586B]", dot: "bg-[#0A586B]" },
    neutral: { wrap: "bg-[#F4F5F7] text-[#4E5764]", dot: "bg-[#7F8895]" },
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-[11.5px] font-medium whitespace-nowrap",
        styles[tone].wrap
      )}
    >
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", styles[tone].dot)} />}
      {label}
    </span>
  );
}

/* ---------------- Underline Tab Strip (Stripe / Linear Pattern) ---------------- */
export function UnderlineTabs<T extends string>({
  tabs,
  value,
  onChange,
  className,
}: {
  tabs: Array<{ id: T; label: string; count?: number }>;
  value: T;
  onChange: (id: T) => void;
  className?: string;
}) {
  return (
    <div
      className={cn("flex items-center gap-3.5 sm:gap-5 overflow-x-auto border-b border-[#E6E8EC]", className)}
      role="tablist"
    >
      {tabs.map((t) => {
        const active = value === t.id;
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(t.id)}
            className={cn(
              "relative inline-flex items-center gap-1.5 pb-2.5 pt-1 text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer",
              active ? "text-[#0C1116] font-semibold" : "text-[#525B66] hover:text-[#0C1116]"
            )}
          >
            <span>{t.label}</span>
            {typeof t.count === "number" && (
              <span
                className={cn(
                  "font-mono text-[11px] tabular-nums",
                  active ? "text-[#0A586B]" : "text-[#7F8895]"
                )}
              >
                {t.count}
              </span>
            )}
            {active && (
              <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#0C1116]" />
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------- Custom Accessible Single-Caret Select ---------------- */
export function SelectField({
  value,
  onChange,
  options,
  ariaLabel,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
  ariaLabel: string;
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const activeOption = options.find((o) => o.value === value) ?? options[0];

  React.useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={cn("relative inline-flex", className)}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex h-8.5 w-full items-center justify-between gap-2 rounded-md border border-[#D5D9DF] bg-white px-2.5 text-[12.5px] font-medium text-[#0C1116] whitespace-nowrap hover:border-[#BFC5CE] focus:border-[#0A586B] cursor-pointer"
      >
        <span className="truncate">{activeOption?.label}</span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 shrink-0 text-[#7F8895] transition-transform",
            open && "rotate-180"
          )}
          aria-hidden="true"
        />
      </button>
      {open && (
        <div
          role="listbox"
          aria-label={ariaLabel}
          className="absolute right-0 top-full z-40 mt-1 min-w-full w-max rounded-md border border-[#D5D9DF] bg-white p-1 shadow-[0_8px_24px_-6px_rgba(12,17,22,0.12)]"
        >
          {options.map((opt) => {
            const selected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center justify-between gap-3 rounded px-2.5 py-1.5 text-left text-[12.5px] whitespace-nowrap cursor-pointer",
                  selected
                    ? "bg-[#F4F5F7] font-semibold text-[#0C1116]"
                    : "text-[#4E5764] hover:bg-[#F7F8F9] hover:text-[#0C1116]"
                )}
              >
                <span>{opt.label}</span>
                {selected && <Check className="h-3.5 w-3.5 shrink-0 text-[#0A586B]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ---------------- Accessible High-Contrast Switch ---------------- */
export function ToggleSwitch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <div className="min-w-0">
        <p className="text-[13.5px] font-medium text-[#0C1116]">{label}</p>
        {description && <p className="mt-0.5 text-[12.5px] text-[#7F8895]">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-5.5 w-10 shrink-0 items-center rounded-full border transition-colors cursor-pointer",
          checked ? "border-[#0A586B] bg-[#0A586B]" : "border-[#9AA2AE] bg-[#DCE0E6]"
        )}
      >
        <span
          className={cn(
            "inline-block h-4 w-4 rounded-full bg-white shadow-2xs transition-transform",
            checked ? "translate-x-5" : "translate-x-0.5"
          )}
        />
      </button>
    </div>
  );
}

/* ---------------- Copyable Value / Code Panel ---------------- */
export function CopyButton({
  value,
  label = "Copy",
  variant = "secondary",
  size = "sm",
  onCopied,
}: {
  value: string;
  label?: string;
  variant?: ButtonVariant;
  size?: "sm" | "md";
  onCopied?: () => void;
}) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // noop
    }
    setCopied(true);
    onCopied?.();
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Button type="button" variant={variant} size={size} onClick={handleCopy}>
      {copied ? <Check className="h-3.5 w-3.5 text-[#0E7A48]" /> : <Copy className="h-3.5 w-3.5" />}
      <span>{copied ? "Copied" : label}</span>
    </Button>
  );
}

export function CodeBlock({
  code,
  languageLabel,
  onCopied,
}: {
  code: string;
  languageLabel?: string;
  onCopied?: () => void;
}) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // noop
    }
    setCopied(true);
    onCopied?.();
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="overflow-hidden rounded-lg border border-[#1E2530] bg-[#0D1117] text-[#E6EDF3]">
      <div className="flex items-center justify-between border-b border-[#1E2530] bg-[#141922] px-3.5 py-2">
        <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#8B98A9]">
          {languageLabel || "Code"}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-[11.5px] font-medium text-[#CBD5E1] hover:bg-[#1E2530] cursor-pointer"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-[#34D399]" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[12px] leading-[1.68] text-[#E6EDF3] whitespace-pre-wrap break-words">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function useDialogFocus(open: boolean, close: () => void) {
  const root = React.useRef<HTMLDivElement>(null);
  const closeRef = React.useRef(close);
  useEffect(() => { closeRef.current = close; }, [close]);
  useEffect(() => {
    if (!open || !root.current) return;
    const container = root.current;
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusable = () => Array.from(container.querySelectorAll<HTMLElement>("button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex='0']")).filter(el => el.getClientRects().length);
    (focusable()[0] || container).focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handle = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); closeRef.current(); }
      if (e.key !== "Tab") return;
      const items = focusable(), first = items[0], last = items.at(-1);
      if (!first) { e.preventDefault(); return; }
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    container.addEventListener("keydown", handle);
    return () => { container.removeEventListener("keydown",handle); document.body.style.overflow=overflow; if(trigger?.isConnected) trigger.focus(); };
  }, [open]);
  return root;
}

/* ---------------- Modal Dialog ---------------- */
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  maxWidth = "max-w-lg",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  const container = useDialogFocus(open, onClose);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C1116]/40 p-4"
      ref={container}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={cn(
          "w-full rounded-lg border border-[#D5D9DF] bg-white shadow-[0_24px_48px_-12px_rgba(12,17,22,0.18)] max-h-[90vh] overflow-y-auto",
          maxWidth
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E6E8EC] px-5 py-4">
          <div>
            <h2 className="text-[15.5px] font-semibold text-[#0C1116]">{title}</h2>
            {description && <p className="mt-0.5 text-[13px] text-[#525B66]">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-md p-1 text-[#7F8895] hover:bg-[#F4F5F7] hover:text-[#0C1116] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

/* ---------------- Slide-Over Drawer ---------------- */
export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const container = useDialogFocus(open, onClose);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0C1116]/30"
      ref={container}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-[#E6E8EC] bg-white shadow-[0_20px_48px_-12px_rgba(12,17,22,0.16)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E6E8EC] px-5 py-4">
          <div className="min-w-0">
            <h2 className="truncate text-[15.5px] font-semibold text-[#0C1116]">{title}</h2>
            {subtitle && (
              <p className="mt-0.5 truncate font-mono text-[12px] text-[#7F8895]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-md p-1 text-[#7F8895] hover:bg-[#F4F5F7] hover:text-[#0C1116] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

/* ---------------- Guided Empty State ---------------- */
export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="flex h-9 w-9 items-center justify-center rounded-md border border-[#E6E8EC] bg-[#F7F8F9] text-[#525B66]">
        {icon}
      </div>
      <h3 className="mt-3 text-[14px] font-semibold text-[#0C1116]">{title}</h3>
      <p className="mt-1 max-w-sm text-[13px] leading-5 text-[#7F8895]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
