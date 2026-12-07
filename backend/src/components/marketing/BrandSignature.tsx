import React from "react";
import { cn } from "@/lib/format";
import type { BrandConfig } from "@/lib/brand";

/**
 * PayStrax Master Brand Mark geometry constants (viewBox 0 0 32 32).
 * Engineered so the geometric "P" and terracotta confirmation stroke retain
 * >= 2.0 viewBox units of optical separation (>= 1px clear gap at 16px).
 * Minimum size: 16x16 px. Clear space: >= 0.25x mark height (>= 0.5x in hero/social).
 */
export const PAYSTRAX_MARK_VIEWBOX = "0 0 32 32";
export const PAYSTRAX_P_PATH = "M9.5 23.75V8.25H15.85A4.6 4.6 0 0 1 15.85 17.45H9.5";
export const PAYSTRAX_CHECK_PATH = "M14.8 21.8L18.1 25L24.8 18";

export type BrandMarkVariant = "dark" | "inverted" | "light" | "mono-dark" | "mono-light";

export function PaystraxBrandMark({
  className = "h-7 w-7",
  inverted = false,
  variant,
  compact = false,
}: {
  className?: string;
  inverted?: boolean;
  variant?: BrandMarkVariant;
  /** Slightly heavier stroke weights for <= 20px optical clarity */
  compact?: boolean;
}) {
  const resolvedVariant: BrandMarkVariant = variant ?? (inverted ? "inverted" : "dark");

  const palette: Record<
    BrandMarkVariant,
    { bg: string; border: string; p: string; check: string }
  > = {
    dark: {
      bg: "#111110",
      border: "#111110",
      p: "#F5F3EE",
      check: "#EC8760",
    },
    inverted: {
      bg: "#1B1A18",
      border: "rgba(245,243,238,0.22)",
      p: "#F5F3EE",
      check: "#EC8760",
    },
    light: {
      bg: "#F5F3EE",
      border: "#CFCBC1",
      p: "#111110",
      check: "#B13C20",
    },
    "mono-dark": {
      bg: "#111110",
      border: "#111110",
      p: "#FFFFFF",
      check: "#FFFFFF",
    },
    "mono-light": {
      bg: "none",
      border: "currentColor",
      p: "currentColor",
      check: "currentColor",
    },
  };

  const c = palette[resolvedVariant];
  const pStroke = compact ? 3.4 : 3.1;
  const checkStroke = compact ? 3.2 : 2.95;

  return (
    <svg
      viewBox={PAYSTRAX_MARK_VIEWBOX}
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={cn("shrink-0", className)}
    >
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="7.5"
        fill={c.bg}
        stroke={c.border}
        strokeWidth="1.25"
      />
      <path
        d={PAYSTRAX_P_PATH}
        stroke={c.p}
        strokeWidth={pStroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={PAYSTRAX_CHECK_PATH}
        stroke={c.check}
        strokeWidth={checkStroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Shared horizontal PayStrax wordmark + mark lockup that respects published
 * admin brand overrides while keeping optical alignment consistent across
 * public pages, auth, merchant portal, admin console, and Advisor.
 */
export function PaystraxBrandLockup({
  brand,
  surface = "light",
  size = "md",
  compactOnly = false,
  className,
  wordmarkClassName,
}: {
  brand?: Pick<BrandConfig, "name" | "assets">;
  surface?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  compactOnly?: boolean;
  className?: string;
  wordmarkClassName?: string;
}) {
  const brandName = brand?.name || "PayStrax";
  const assets = brand?.assets;

  const customAssetUrl = compactOnly
    ? assets?.compactMark || ""
    : surface === "dark"
      ? assets?.darkLogo || assets?.secondaryLogo || assets?.compactMark || ""
      : assets?.lightLogo || assets?.primaryLogo || assets?.compactMark || "";

  const markSize =
    size === "sm" ? "h-6 w-6" : size === "lg" ? "h-8 w-8" : "h-7 w-7";
  const imgSize =
    size === "sm"
      ? "h-6 max-w-24"
      : size === "lg"
        ? "h-8 max-w-36"
        : "h-7 max-w-28";
  const textSize =
    size === "sm"
      ? "text-[14.5px]"
      : size === "lg"
        ? "text-[18.5px]"
        : "text-[16px]";

  if (compactOnly) {
    return customAssetUrl ? (
      <img
        src={customAssetUrl}
        alt=""
        aria-hidden="true"
        className={cn(markSize, "shrink-0 rounded-[6px] object-contain", className)}
      />
    ) : (
      <PaystraxBrandMark
        className={cn(markSize, className)}
        variant={surface === "dark" ? "inverted" : "dark"}
        compact={size === "sm"}
      />
    );
  }

  return (
    <span className={cn("inline-flex shrink-0 items-center gap-2.5", className)}>
      {customAssetUrl ? (
        <img
          src={customAssetUrl}
          alt=""
          aria-hidden="true"
          className={cn(imgSize, "shrink-0 object-contain")}
        />
      ) : (
        <PaystraxBrandMark
          className={markSize}
          variant={surface === "dark" ? "inverted" : "dark"}
          compact={size === "sm"}
        />
      )}
      <span
        className={cn(
          "hp-display font-bold leading-none tracking-[-0.03em]",
          textSize,
          surface === "dark" ? "text-[#F5F3EE]" : "text-[var(--brand-text,#111110)]",
          wordmarkClassName
        )}
      >
        {brandName}
      </span>
    </span>
  );
}

/**
 * Subtle geometric architectural corner/section registration motif derived from the brand mark.
 */
export function BrandRuleAccent({ dark = false }: { dark?: boolean }) {
  return (
    <span aria-hidden="true" className="inline-flex items-center gap-1.5">
      <span className="h-1.5 w-1.5 rounded-[2px] bg-[var(--brand-accent,#B13C20)]" />
      <span className={cn("h-px w-6", dark ? "bg-white/25" : "bg-[#111110]/25")} />
    </span>
  );
}
