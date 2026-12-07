"use client";

import { useEffect, useRef, useState } from "react";

const pixelId = "1059945833715114";
const consentKey = "cp_homepage_marketing_consent";
type Command = (...args: unknown[]) => void;
type Pixel = Command & { callMethod?: Command; queue: unknown[][]; push: Command; loaded: boolean; version: string };
type PixelWindow = Window & {fbq?: Pixel; _fbq?: Pixel};

function pixel() {
  const browser = window as PixelWindow;
  if (browser.fbq) return browser.fbq;
  const send = ((...args: unknown[]) => {
    if (send.callMethod) send.callMethod.apply(send, args);
    else send.queue.push(args);
  }) as Pixel;
  send.queue = [];
  send.push = send;
  send.loaded = true;
  send.version = "2.0";
  browser.fbq = browser._fbq = send;
  send("set", "autoConfig", false, pixelId);
  send("init", pixelId);
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.append(script);
  return send;
}

export function HomepagePixel() {
  const [consent, setConsent] = useState<"yes" | "no" | null | undefined>();
  const [showOptions, setShowOptions] = useState(false);
  const viewSent = useRef(false);
  useEffect(() => {
    let value: string | null = null;
    try { value = window.localStorage.getItem(consentKey); } catch {}
    setConsent(value === "yes" || value === "no" ? value : null);
  }, []);
  useEffect(() => {
    if (consent !== "yes") return;
    const send = pixel();
    send("consent", "grant");
    if (!viewSent.current) {
      send("trackSingle", pixelId, "PageView");
      viewSent.current = true;
    }
  }, [consent]);

  function choose(value: "yes" | "no") {
    if (value === "no") (window as PixelWindow).fbq?.("consent", "revoke");
    try { window.localStorage.setItem(consentKey, value); } catch {}
    setConsent(value);
    setShowOptions(false);
  }
  if (consent === undefined) return null;

  return <section className="border-t border-foreground/10 px-6 py-4 text-sm" aria-label="Marketing cookies">
    {consent !== null && !showOptions ? <button type="button" onClick={() => setShowOptions(true)} className="underline underline-offset-4">Cookie settings</button> :
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3">
        <p className="flex-1 basis-56">Allow Meta Pixel to measure visits to this page? <a href="/privacy" className="underline">Privacy information</a></p>
        <button type="button" onClick={() => choose("no")} className="rounded-full border border-foreground/30 px-4 py-2">Reject marketing cookies</button>
        <button type="button" onClick={() => choose("yes")} className="rounded-full bg-foreground px-4 py-2 text-background">Allow marketing cookies</button>
      </div>}
  </section>;
}
