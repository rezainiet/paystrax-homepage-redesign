import { BRAND } from "@/config/brand";

export function BrandWordmark() {
  return <span className="wordmark-name">{BRAND.wordmarkLead}<span className="wordmark-accent">{BRAND.wordmarkAccent}</span></span>;
}
