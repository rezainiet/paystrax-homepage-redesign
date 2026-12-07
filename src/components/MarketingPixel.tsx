"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";

const pixelId = "1059945833715114";
const storageKey = "paystrax-marketing-consent";

type Choice = "allow" | "decline";
type Pixel = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: Pixel;
  loaded: boolean;
  version: string;
};

const pixelWindow = () => window as Window & { fbq?: Pixel; _fbq?: Pixel };
const subscribeToHydration = () => () => {};
let initialized = false;
let lastTrackedPath: string | null = null;

function loadPixel() {
  const browser = pixelWindow();
  if (!browser.fbq) {
    const queue: unknown[][] = [];
    const fbq = Object.assign(
      (...args: unknown[]) => {
        if (fbq.callMethod) fbq.callMethod(...args);
        else queue.push(args);
      },
      { queue, loaded: true, version: "2.0" },
    ) as Pixel;
    fbq.push = fbq;
    browser.fbq = browser._fbq = fbq;
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.append(script);
  }
  return browser.fbq;
}

export function MarketingPixel() {
  const pathname = usePathname();
  const settings = useRef<HTMLButtonElement>(null);
  const [choice, setChoice] = useState<Choice | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const stored = localStorage.getItem(storageKey);
      return stored === "allow" || stored === "decline" ? stored : null;
    } catch {
      return null;
    }
  });
  const ready = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (!ready) return;
    if (choice !== "allow") {
      pixelWindow().fbq?.("consent", "revoke");
      lastTrackedPath = null;
      return;
    }
    const fbq = loadPixel();
    fbq("consent", "grant");
    if (!initialized) {
      fbq("set", "autoConfig", false, pixelId);
      fbq("init", pixelId);
      initialized = true;
    }
    if (pathname && lastTrackedPath !== pathname) {
      fbq("track", "PageView");
      lastTrackedPath = pathname;
    }
  }, [ready, choice, pathname]);

  function save(next: Choice) {
    try {
      localStorage.setItem(storageKey, next);
    } catch {
      // The choice still applies to the current visit.
    }
    setChoice(next);
    setEditing(false);
    if (editing) settings.current?.focus();
  }

  return (
    <>
      <button ref={settings} type="button" className="cookie-settings" onClick={() => setEditing(true)}>
        Cookie settings
      </button>
      {ready && (choice === null || editing) && (
        <section className="marketing-consent" aria-label="Marketing cookies">
          <p>Allow marketing cookies so PayStrax can measure its ads on Meta.</p>
          <div className="marketing-consent-actions">
            <button type="button" onClick={() => save("decline")}>Decline</button>
            <button type="button" onClick={() => save("allow")}>Allow marketing cookies</button>
          </div>
        </section>
      )}
    </>
  );
}
