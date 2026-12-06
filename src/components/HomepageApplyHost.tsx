"use client";

import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { MerchantApplicationModal } from "./MerchantApplicationModal";

export function ApplyMerchantButton({
  className = "hp-btn hp-btn-primary",
  label = "Apply as a merchant",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new CustomEvent("paystrax:open-apply"))}
    >
      <span>{label}</span>
      <ArrowRight size={16} aria-hidden="true" />
    </button>
  );
}

export function HomepageApplyHost() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let raf = 0;
    if (new URLSearchParams(window.location.search).get("apply") === "1") {
      raf = window.requestAnimationFrame(() => setOpen(true));
    }
    const onOpen = () => setOpen(true);
    window.addEventListener("paystrax:open-apply", onOpen);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("paystrax:open-apply", onOpen);
    };
  }, []);

  return <MerchantApplicationModal open={open} onClose={() => setOpen(false)} />;
}
