"use client";

import { useEffect } from "react";
import { ArrowRight } from "lucide-react";
import { AUTH_CONFIG } from "@/config/auth";

export function ApplyMerchantLink({
  className = "hp-btn hp-btn-primary",
  label = "Apply as a merchant",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <a
      href={AUTH_CONFIG.applyPath}
      className={className}
    >
      <span>{label}</span>
      <ArrowRight size={16} aria-hidden="true" />
    </a>
  );
}

export function LegacyApplyRedirect() {
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("apply") === "1") {
      window.location.replace(AUTH_CONFIG.applyPath);
    }
  }, []);
  return null;
}
