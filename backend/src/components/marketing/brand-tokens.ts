import type { CSSProperties } from "react";
import type { BrandConfig } from "@/lib/brand";

export function brandTokens(b: BrandConfig): CSSProperties {
  return {
    "--brand-primary": b.primary, "--brand-secondary": b.secondary, "--brand-accent": b.accent,
    "--brand-paper": b.background, "--brand-surface": b.surface, "--brand-text": b.text,
    "--brand-border": b.border, "--brand-radius": b.radius === "Square" ? "0px" : b.radius === "Round" ? "24px" : "8px",
    ...(b.font === "System" ? {"--font-editorial":"system-ui, sans-serif","--font-display":"system-ui, sans-serif"} : {}),
  } as CSSProperties;
}
