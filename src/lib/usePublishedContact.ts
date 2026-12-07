"use client";

import { useEffect, useState } from "react";
import { BRAND } from "@/config/brand";

export interface PublishedContact {
  telegramUrl: string;
  contactEmail: string;
  supportEmail: string;
  supportPhone: string;
  loaded: boolean;
}

const EMPTY_CONTACT: PublishedContact = {
  telegramUrl: BRAND.telegramUrl,
  contactEmail: "",
  supportEmail: "",
  supportPhone: "",
  loaded: false,
};

/**
 * Fetches published communication settings from `/api/brand` on mount (`no-store`)
 * so admin updates appear on reload without rebuilding the static frontend.
 */
export function usePublishedContact(): PublishedContact {
  const [contact, setContact] = useState<PublishedContact>(EMPTY_CONTACT);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/brand", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        setContact({
          telegramUrl: (typeof data.contactUrl === "string" && data.contactUrl.trim()) || BRAND.telegramUrl,
          contactEmail: typeof data.contactEmail === "string" ? data.contactEmail : "",
          supportEmail: typeof data.supportEmail === "string" ? data.supportEmail : "",
          supportPhone: typeof data.supportPhone === "string" ? data.supportPhone : "",
          loaded: true,
        });
      })
      .catch(() => {
        if (!cancelled) setContact((prev) => ({ ...prev, loaded: true }));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return contact;
}
