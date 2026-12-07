"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUp,
  ArrowUpRight,
  CornerDownRight,
  ImagePlus,
  Paperclip,
  Phone,
  RotateCcw,
  ShieldAlert,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { PaystraxBrandLockup } from "./BrandSignature";
import type { ResolvedAdvisorAction } from "@/lib/ai/actions";
import type { BrandConfig } from "@/lib/brand";
import "./advisor.css";

type Language = "en" | "bn";
type Need = "general" | "onboarding" | "integration" | "support";
type Page = "home" | "merchant-review" | "privacy";
type ProviderMode = "local" | "gemini" | "openrouter";
type HandoffReason = "account_opening" | "support" | "contact" | "fallback" | "boundary" | null;
type Contact = {
  phone: string;
  phoneConfigured: boolean;
  url: string;
  supportRoute: string;
  loginRoute: string;
};
type Turn = {
  role: "user" | "assistant";
  content: string;
  id: string;
  handoff?: boolean;
  handoffReason?: HandoffReason;
  actions?: ResolvedAdvisorAction[];
  imageLabel?: string;
  retry?: string;
};
type PendingAttachment = {
  file: File;
  previewUrl: string;
  sizeLabel: string;
};
type Props = {
  brand: BrandConfig;
  preview?: boolean;
  page?: Page;
  onOpenApplication?: (industry?: string) => void;
};

const ALLOWED_IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const DEFAULT_MAX_IMAGE_BYTES = 2 * 1024 * 1024;

const copy = {
  en: {
    title: "Payment Advisor",
    close: "Close advisor",
    reset: "Clear conversation",
    resetDone: "Conversation cleared. Nothing is saved.",
    welcome: "How can we help?",
    intro:
      "Ask about signup, email verification codes, password resets, merchant review, or reaching our team.",
    input: "Write a question…",
    send: "Send question",
    stop: "Stop response",
    retry: "Try again",
    working: "Preparing verified guidance…",
    stopped: "Response stopped.",
    privacy:
      "No permanent chat history or stored screenshots. Never share OTPs, passwords, reset links, or card numbers.",
    contact: "Contact support",
    reviewGuide: "Merchant review guide",
    login: "Merchant sign-in",
    callCardTitle: "Official support line",
    callAction: "Tap to call",
    noPhoneTitle: "Direct support",
    noPhoneNote:
      "No public phone number is configured yet. Use a verified PayStrax support route below.",
    topics: "Choose a topic",
    general: "Getting started",
    onboarding: "Eligibility",
    integration: "Integration",
    support: "Support",
    sound: "Reply sound",
    on: "on",
    off: "off",
    language: "Reply language",
    draft: "Draft preview",
    local: "Verified local guidance",
    gemini: "Direct Gemini + verified guidance",
    openrouter: "OpenRouter free + verified guidance",
    offline:
      "The advisor could not be reached right now. Use the official support options below or try again.",
    preview:
      "This is a draft preview using unpublished brand settings. Contact the team for account-specific terms.",
    welcomeLabel: "Suggested questions",
    apply: "Start a merchant inquiry",
    panel: "Open Payment Advisor",
    you: "You",
    nextActions: "Verified next actions",
    attachScreenshot: "Attach redacted screenshot (PNG, JPEG, or WebP, max 2 MB)",
    screenshotPreviewAlt: "Attached redacted screenshot preview",
    removeScreenshot: "Remove",
    screenshotAttachedChip: "Redacted screenshot attached",
    screenshotAttachedNotice: "Screenshot attached. Confirm redaction before sending.",
    screenshotRemovedNotice: "Screenshot removed.",
    screenshotDefaultPrompt:
      "Please diagnose the visible PayStrax error in this redacted screenshot.",
    redactWarning:
      "Hide or crop OTPs, reset links, passwords, card/IBAN numbers, and personal data before sending. Metadata is stripped and images are never saved.",
    visionConsentLabel:
      "I redacted sensitive details and agree to send this screenshot to the configured vision AI provider for diagnosis.",
    visionUnavailableTitle: "Screenshot AI analysis is not enabled right now",
    visionUnavailableBody:
      "Your image has not been uploaded or stored. Remove it to troubleshoot in text, or contact official support.",
    continueTextOnly: "Remove image & use text",
    showSupportOptions: "Official support options",
    invalidImageType:
      "Only PNG, JPEG, or WebP screenshots are accepted. SVGs, PDFs, and other file types are blocked.",
    invalidImageSize:
      "Screenshot exceeds the 2 MB limit. Crop or compress the image before attaching.",
    consentRequired:
      "Check the redaction & vision consent box before sending a screenshot, or remove the image to continue in text.",
  },
  bn: {
    title: "পেমেন্ট অ্যাডভাইজার",
    close: "অ্যাডভাইজার বন্ধ করুন",
    reset: "কথোপকথন মুছুন",
    resetDone: "কথোপকথন মুছে ফেলা হয়েছে। কোনো ইতিহাস সংরক্ষণ করা হয় না।",
    welcome: "কীভাবে সাহায্য করতে পারি?",
    intro:
      "সাইন-আপ, ইমেইল ভেরিফিকেশন কোড, পাসওয়ার্ড রিসেট, মার্চেন্ট রিভিউ বা সহায়তা নিয়ে প্রশ্ন করুন।",
    input: "আপনার প্রশ্ন লিখুন…",
    send: "প্রশ্ন পাঠান",
    stop: "উত্তর থামান",
    retry: "আবার চেষ্টা করুন",
    working: "যাচাইকৃত উত্তর প্রস্তুত হচ্ছে…",
    stopped: "উত্তর থামানো হয়েছে।",
    privacy:
      "স্থায়ী চ্যাট ইতিহাস বা স্ক্রিনশট রাখা হয় না। OTP, পাসওয়ার্ড, রিসেট লিংক বা কার্ড নম্বর দেবেন না।",
    contact: "সহায়তায় যোগাযোগ",
    reviewGuide: "মার্চেন্ট রিভিউ গাইড",
    login: "মার্চেন্ট সাইন-ইন",
    callCardTitle: "অফিশিয়াল সাপোর্ট নম্বর",
    callAction: "কল করুন",
    noPhoneTitle: "সরাসরি সহায়তা",
    noPhoneNote:
      "পাবলিক ফোন নম্বর এখনো যুক্ত করা হয়নি। নিচের যাচাইকৃত PayStrax সহায়তা মাধ্যম ব্যবহার করুন।",
    topics: "বিষয় বাছুন",
    general: "শুরু করুন",
    onboarding: "যোগ্যতা",
    integration: "ইন্টিগ্রেশন",
    support: "সহায়তা",
    sound: "উত্তরের শব্দ",
    on: "চালু",
    off: "বন্ধ",
    language: "উত্তরের ভাষা",
    draft: "খসড়া প্রিভিউ",
    local: "স্থানীয় নির্দেশিকা",
    gemini: "ডাইরেক্ট Gemini ও যাচাইকৃত নির্দেশিকা",
    openrouter: "OpenRouter ফ্রি ও যাচাইকৃত নির্দেশিকা",
    offline:
      "এই মুহূর্তে অ্যাডভাইজারের সঙ্গে সংযোগ করা যাচ্ছে না। নিচের অফিশিয়াল মাধ্যম ব্যবহার করুন বা আবার চেষ্টা করুন।",
    preview: "এটি খসড়া প্রিভিউ। অ্যাকাউন্ট-নির্দিষ্ট শর্তের জন্য টিমের সঙ্গে যোগাযোগ করুন।",
    welcomeLabel: "প্রস্তাবিত প্রশ্ন",
    apply: "মার্চেন্ট আবেদন শুরু করুন",
    panel: "পেমেন্ট অ্যাডভাইজার খুলুন",
    you: "আপনি",
    nextActions: "যাচাইকৃত পরবর্তী ধাপ",
    attachScreenshot: "রিড্যাক্টেড স্ক্রিনশট যুক্ত করুন (PNG, JPEG বা WebP, সর্বোচ্চ ২ MB)",
    screenshotPreviewAlt: "যুক্ত রিড্যাক্টেড স্ক্রিনশটের প্রিভিউ",
    removeScreenshot: "সরান",
    screenshotAttachedChip: "রিড্যাক্টেড স্ক্রিনশট যুক্ত হয়েছে",
    screenshotAttachedNotice: "স্ক্রিনশট যুক্ত হয়েছে। পাঠানোর আগে রিড্যাকশন নিশ্চিত করুন।",
    screenshotRemovedNotice: "স্ক্রিনশট সরানো হয়েছে।",
    screenshotDefaultPrompt:
      "এই রিড্যাক্টেড স্ক্রিনশটে দেখানো PayStrax ত্রুটিটি নির্ণয় করতে সাহায্য করুন।",
    redactWarning:
      "পাঠানোর আগে OTP কোড, রিসেট লিংক, পাসওয়ার্ড, কার্ড/IBAN নম্বর ও ব্যক্তিগত তথ্য ঢেকে বা ক্রপ করুন। মেটাডেটা মুছে ফেলা হয় এবং ছবি সংরক্ষণ করা হয় না।",
    visionConsentLabel:
      "আমি সংবেদনশীল তথ্য সরিয়েছি এবং নির্ণয়ের জন্য এই স্ক্রিনশট কনফিগার করা ভিশন এআই প্রোভাইডারে পাঠাতে সম্মত।",
    visionUnavailableTitle: "স্ক্রিনশট এআই বিশ্লেষণ এখন সক্রিয় নয়",
    visionUnavailableBody:
      "আপনার ছবি আপলোড বা সংরক্ষণ করা হয়নি। টেক্সটে সমাধান পেতে ছবিটি সরান, অথবা অফিশিয়াল সাপোর্টে যোগাযোগ করুন।",
    continueTextOnly: "ছবি সরিয়ে টেক্সটে বলুন",
    showSupportOptions: "অফিশিয়াল সাপোর্ট দেখুন",
    invalidImageType:
      "শুধুমাত্র PNG, JPEG বা WebP স্ক্রিনশট গ্রহণ করা হয়। SVG, PDF বা অন্য ফাইল অনুমোদিত নয়।",
    invalidImageSize:
      "স্ক্রিনশট ২ MB সীমা ছাড়িয়ে গেছে। যুক্ত করার আগে ক্রপ বা কম্প্রেস করুন।",
    consentRequired:
      "স্ক্রিনশট পাঠানোর আগে রিড্যাকশন ও সম্মতি বক্সে টিক দিন, অথবা ছবিটি সরিয়ে টেক্সটে প্রশ্ন করুন।",
  },
};

const questions: Record<Language, Record<Need, string[]>> = {
  en: {
    general: [
      "How do I create and verify a merchant portal account?",
      "My 6-digit verification code didn't arrive",
      "Can I accept live payments or withdraw payouts today?",
    ],
    onboarding: [
      "How does merchant review and underwriting work?",
      "What documents should I prepare before applying?",
      "Does submitting an application guarantee approval?",
    ],
    integration: [
      "What is the difference between payment confirmation and settlement?",
      "Are live API keys or the sandbox dashboard available yet?",
      "What can I do inside /merchant today?",
    ],
    support: [
      "I forgot my password—how do I reset it?",
      "Can I check my application status here?",
      "How can I contact human support?",
    ],
  },
  bn: {
    general: [
      "নতুন মার্চেন্ট পোর্টাল অ্যাকাউন্ট কীভাবে খুলব ও যাচাই করব?",
      "আমার ৬-অঙ্কের ভেরিফিকেশন কোড আসেনি",
      "এখন কি লাইভ পেমেন্ট নেওয়া বা পেআউট তোলা যাবে?",
    ],
    onboarding: [
      "মার্চেন্ট রিভিউ ও আন্ডাররাইটিং কীভাবে কাজ করে?",
      "আবেদনের আগে কী কী নথি প্রস্তুত রাখা উচিত?",
      "আবেদন করলেই কি অনুমোদন নিশ্চিত হয়?",
    ],
    integration: [
      "পেমেন্ট কনফার্মেশন ও সেটেলমেন্টের মধ্যে পার্থক্য কী?",
      "এখন কি লাইভ API কী বা স্যান্ডবক্স চালু আছে?",
      "সাইন-আপের পর /merchant পোর্টালে কী কী করা যায়?",
    ],
    support: [
      "আমি পাসওয়ার্ড ভুলে গেছি, কীভাবে রিসেট করব?",
      "এখান থেকে কি আমার আবেদনের অবস্থা জানা যাবে?",
      "মানব সহায়তা বা সাপোর্টে কীভাবে যোগাযোগ করব?",
    ],
  },
};

const needs: Need[] = ["general", "onboarding", "integration", "support"];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function resolveContact(value: Partial<Contact> | undefined, brand: BrandConfig): Contact {
  const fromBrandPhone = /^\+[1-9]\d{7,14}$/.test(brand.supportPhone) ? brand.supportPhone : "";
  const fromBrandUrl = /^https:\/\//i.test(brand.contactUrl) ? brand.contactUrl : "";
  if (value === undefined) {
    return {
      phone: fromBrandPhone,
      phoneConfigured: Boolean(fromBrandPhone),
      url: fromBrandUrl,
      supportRoute: "/merchant-review",
      loginRoute: "/login",
    };
  }
  const phone =
    typeof value.phone === "string" && /^\+[1-9]\d{7,14}$/.test(value.phone) ? value.phone : "";
  const url = typeof value.url === "string" && /^https:\/\//i.test(value.url) ? value.url : "";
  const supportRoute =
    typeof value.supportRoute === "string" && value.supportRoute.startsWith("/")
      ? value.supportRoute
      : "/merchant-review";
  const loginRoute =
    typeof value.loginRoute === "string" && value.loginRoute.startsWith("/")
      ? value.loginRoute
      : "/login";
  return {
    phone,
    phoneConfigured: Boolean(phone),
    url,
    supportRoute,
    loginRoute,
  };
}

function defaultNeed(page: Page, section: string): Need {
  if (page === "privacy" || section === "faq") return "support";
  if (page === "merchant-review" || ["solutions", "how-it-works", "trust"].includes(section))
    return "onboarding";
  return ["platform", "developers", "acceptance"].includes(section) ? "integration" : "general";
}

function languageFor(text: string, current: Language): Language {
  if (/[\u0980-\u09ff]/u.test(text)) return "bn";
  if (
    /\b(amar|ami|kivabe|parchi\s*na|ashe\s*nai|bhule|vule|somossa|hocche\s*na|taka|lagbe)\b/i.test(
      text
    )
  ) {
    return "bn";
  }
  return /\b(how|what|my|can|does|need|please|where|which|could|help|tell|want|thank|is|are|otp|password|login|reset)\b/i.test(
    text
  )
    ? "en"
    : current;
}

function parseProviderMode(raw: unknown): ProviderMode {
  if (raw === "gemini" || raw === "openrouter") return raw;
  return "local";
}

export function triggerAdvisorWithPrompt(prompt?: string) {
  window.dispatchEvent(new CustomEvent("circuspay:open-advisor", { detail: { prompt } }));
}

export function AIAdvisorWidget({
  brand,
  preview = false,
  page = "home",
  onOpenApplication,
}: Props) {
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState<Language>("en");
  const [need, setNeed] = useState<Need>(defaultNeed(page, ""));
  const [section, setSection] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<ProviderMode>("local");
  const [visionAvailable, setVisionAvailable] = useState(false);
  const [maxImageBytes, setMaxImageBytes] = useState(DEFAULT_MAX_IMAGE_BYTES);
  const [contact, setContact] = useState<Contact>(() => resolveContact(undefined, brand));
  const [sound, setSound] = useState(false);
  const [notice, setNotice] = useState("");
  const [attachment, setAttachment] = useState<PendingAttachment | null>(null);
  const [imageNoticeAccepted, setImageNoticeAccepted] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const audio = useRef<AudioContext | null>(null);
  const playingSound = useRef(false);
  const controller = useRef<AbortController | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const composer = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const transcript = useRef<HTMLDivElement>(null);
  const latestTurnEl = useRef<HTMLDivElement | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const attachmentUrlRef = useRef<string | null>(null);

  const t = copy[language];
  const suggested =
    language === "en" && need === "general" && brand.suggestions.length
      ? brand.suggestions
      : questions[language][need];

  const clearAttachment = useCallback((announce?: string) => {
    if (attachmentUrlRef.current) {
      URL.revokeObjectURL(attachmentUrlRef.current);
      attachmentUrlRef.current = null;
    }
    setAttachment(null);
    setImageNoticeAccepted(false);
    setUploadError("");
    if (fileInput.current) fileInput.current.value = "";
    if (announce) setNotice(announce);
  }, []);

  const stop = useCallback(() => {
    controller.current?.abort();
    controller.current = null;
    setBusy(false);
  }, []);

  useEffect(() => {
    return () => {
      controller.current?.abort();
      if (attachmentUrlRef.current) {
        URL.revokeObjectURL(attachmentUrlRef.current);
        attachmentUrlRef.current = null;
      }
      void audio.current?.close();
    };
  }, []);

  const close = useCallback(() => {
    stop();
    clearAttachment();
    setOpen(false);
    if (dialog.current?.open) dialog.current.close();
    opener.current?.focus({ preventScroll: true });
  }, [stop, clearAttachment]);

  const show = useCallback(
    (prompt = "") => {
      if (!dialog.current?.open) {
        opener.current =
          document.activeElement instanceof HTMLElement ? document.activeElement : null;
      }
      const source = document.activeElement?.closest("section[id]")?.id;
      const current =
        source ||
        Array.from(document.querySelectorAll("main section[id]")).find((el) => {
          const r = el.getBoundingClientRect();
          return r.top < window.innerHeight * 0.5 && r.bottom > 100;
        })?.id ||
        "";
      setSection(current);
      setNeed(defaultNeed(page, current));
      if (prompt) setInput(prompt);
      setOpen(true);
    },
    [page]
  );

  useEffect(() => {
    const handler = (event: Event) =>
      show((event as CustomEvent<{ prompt?: string }>).detail?.prompt);
    window.addEventListener("circuspay:open-advisor", handler);
    return () => window.removeEventListener("circuspay:open-advisor", handler);
  }, [show]);

  useEffect(() => {
    if (!open || !dialog.current) return;
    const el = dialog.current;
    const mq = window.matchMedia("(max-width: 767px)");
    const synchronize = () => {
      if (el.open) el.close();
      if (mq.matches) el.showModal();
      else el.show();
      composer.current?.focus({ preventScroll: true });
    };
    synchronize();
    mq.addEventListener("change", synchronize);
    return () => mq.removeEventListener("change", synchronize);
  }, [open]);

  // Primary-doc mobile virtual keyboard adaptation via VisualViewport API (MDN)
  useEffect(() => {
    if (!open || !dialog.current) return;
    const el = dialog.current;
    const vv = window.visualViewport;
    if (!vv) return;

    const syncViewport = () => {
      const isMobile = window.matchMedia("(max-width: 767px)").matches;
      if (!isMobile) {
        el.style.removeProperty("--advisor-vvh");
        el.style.removeProperty("--advisor-vvo");
        return;
      }
      const keyboardOffset = Math.max(
        0,
        Math.round(window.innerHeight - vv.height - vv.offsetTop)
      );
      el.style.setProperty("--advisor-vvh", `${Math.round(vv.height)}px`);
      el.style.setProperty("--advisor-vvo", `${keyboardOffset}px`);
    };

    syncViewport();
    vv.addEventListener("resize", syncViewport);
    vv.addEventListener("scroll", syncViewport);
    window.addEventListener("resize", syncViewport);
    return () => {
      vv.removeEventListener("resize", syncViewport);
      vv.removeEventListener("scroll", syncViewport);
      window.removeEventListener("resize", syncViewport);
      el.style.removeProperty("--advisor-vvh");
      el.style.removeProperty("--advisor-vvo");
    };
  }, [open]);

  useEffect(() => {
    if (!open || preview) return;
    const ctrl = new AbortController();
    fetch("/api/ai-advisor", { cache: "no-store", signal: ctrl.signal })
      .then(async (res) => {
        if (!res.ok) return;
        const info = await res.json();
        if (!ctrl.signal.aborted) {
          setContact(resolveContact(info.contact, brand));
          setMode(parseProviderMode(info.provider ?? info.mode));
          setVisionAvailable(Boolean(info.visionAvailable));
          if (typeof info.maxImageBytes === "number" && info.maxImageBytes > 0) {
            setMaxImageBytes(info.maxImageBytes);
          }
        }
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, [open, preview, brand]);

  // Smart scroll positioning: keep start of newest assistant reply readable on small mobile viewports
  useEffect(() => {
    if (!open || !transcript.current) return;
    if (busy) {
      transcript.current.scrollTop = transcript.current.scrollHeight;
      return;
    }
    if (!turns.length) return;
    const last = turns[turns.length - 1];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (last.role === "assistant" && latestTurnEl.current) {
      latestTurnEl.current.scrollIntoView({
        behavior: reduced ? "auto" : "smooth",
        block: "nearest",
      });
    } else {
      transcript.current.scrollTop = transcript.current.scrollHeight;
    }
  }, [open, turns, busy]);

  function toggleSound() {
    if (sound) {
      playingSound.current = false;
      setSound(false);
      return;
    }
    try {
      audio.current ||= new AudioContext();
      void audio.current
        .resume()
        .then(() => {
          playingSound.current = true;
          setSound(true);
        })
        .catch(() => setSound(false));
    } catch {
      setSound(false);
    }
  }

  function chime() {
    const ctx = audio.current;
    if (!playingSound.current || !ctx || ctx.state !== "running" || document.hidden) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tone = ctx.createOscillator();
    const envelope = ctx.createGain();
    const now = ctx.currentTime;
    tone.type = "sine";
    tone.frequency.setValueAtTime(587, now);
    tone.frequency.exponentialRampToValueAtTime(740, now + 0.08);
    envelope.gain.setValueAtTime(0.001, now);
    envelope.gain.exponentialRampToValueAtTime(0.02, now + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    tone.connect(envelope);
    envelope.connect(ctx.destination);
    tone.start(now);
    tone.stop(now + 0.13);
    tone.onended = () => {
      tone.disconnect();
      envelope.disconnect();
    };
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError("");

    const mime = (file.type || "").split(";")[0].trim().toLowerCase();
    if (!ALLOWED_IMAGE_TYPES.has(mime)) {
      setUploadError(t.invalidImageType);
      event.target.value = "";
      return;
    }
    if (file.size === 0 || file.size > maxImageBytes) {
      setUploadError(t.invalidImageSize);
      event.target.value = "";
      return;
    }

    if (attachmentUrlRef.current) {
      URL.revokeObjectURL(attachmentUrlRef.current);
    }
    const previewUrl = URL.createObjectURL(file);
    attachmentUrlRef.current = previewUrl;
    setAttachment({
      file,
      previewUrl,
      sizeLabel: formatFileSize(file.size),
    });
    setImageNoticeAccepted(false);
    setNotice(t.screenshotAttachedNotice);
  }

  async function send(raw: string, retry = false) {
    if (controller.current) return;
    const activeAttachment = retry ? null : attachment;
    const rawTrimmed = raw.trim();

    if (activeAttachment) {
      if (!visionAvailable) {
        setUploadError(t.visionUnavailableBody);
        return;
      }
      if (!imageNoticeAccepted) {
        setUploadError(t.consentRequired);
        return;
      }
    }

    const text = rawTrimmed || (activeAttachment ? t.screenshotDefaultPrompt : "");
    if (!text) return;

    const lang = languageFor(text, language);
    const words = copy[lang];
    setLanguage(lang);
    setInput("");
    setNotice("");
    setUploadError("");

    const baseTurns = retry
      ? turns.slice(0, -1)
      : [
          ...turns,
          {
            role: "user" as const,
            content: text,
            id: crypto.randomUUID(),
            imageLabel: activeAttachment?.file.name,
          },
        ];
    const payloadMessages = baseTurns
      .slice(-6)
      .map((item) => ({ role: item.role, content: item.content }));

    const fileToSend = activeAttachment?.file ?? null;
    if (activeAttachment) {
      clearAttachment();
    }

    setTurns(baseTurns);
    const active = new AbortController();
    controller.current = active;
    setBusy(true);
    let timedOut = false;
    const timer = window.setTimeout(() => {
      timedOut = true;
      active.abort();
    }, 22_000);

    try {
      let answer: string;
      let handoff: boolean;
      let handoffReason: HandoffReason = null;
      let retryable = false;
      let actions: ResolvedAdvisorAction[] = [];

      if (preview) {
        const faq = brand.faqs.find((f) => f.q.toLowerCase() === text.toLowerCase());
        answer = faq?.a || words.preview;
        handoff = !faq;
        handoffReason = handoff ? "support" : null;
      } else {
        let res: Response;
        const jsonPayload = {
          messages: payloadMessages,
          language: lang,
          context: { page, section, need },
        };

        if (fileToSend) {
          const form = new FormData();
          form.append("payload", JSON.stringify(jsonPayload));
          form.append("imageNoticeAccepted", "true");
          form.append("image", fileToSend, fileToSend.name);
          res = await fetch("/api/ai-advisor", {
            method: "POST",
            signal: active.signal,
            body: form,
          });
        } else {
          res = await fetch("/api/ai-advisor", {
            method: "POST",
            signal: active.signal,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(jsonPayload),
          });
        }

        const payload = await res.json();
        if (typeof payload.answer !== "string" || !payload.answer.trim()) {
          throw new Error(payload.error || "No answer returned.");
        }
        if (active.signal.aborted || active !== controller.current) return;
        answer = payload.answer;
        handoff = Boolean(payload.handoff || !res.ok);
        handoffReason = payload.handoffReason ?? (handoff ? "support" : null);
        retryable = Boolean(payload.retryable);
        actions = Array.isArray(payload.actions) ? payload.actions : [];
        setMode(parseProviderMode(payload.provider ?? payload.mode));
        if (typeof payload.visionAvailable === "boolean") {
          setVisionAvailable(payload.visionAvailable);
        }
        setContact(resolveContact(payload.contact, brand));
      }

      if (active === controller.current) {
        setTurns((prev) => [
          ...prev,
          {
            role: "assistant",
            content: answer,
            id: crypto.randomUUID(),
            handoff,
            handoffReason,
            actions,
            retry: retryable ? text : undefined,
          },
        ]);
        chime();
      }
    } catch (err) {
      if (active === controller.current && (!active.signal.aborted || timedOut)) {
        setMode("local");
        const errorText =
          err instanceof Error && err.message && !timedOut && !/fetch/i.test(err.message)
            ? err.message
            : words.offline;
        setTurns((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content: errorText,
            handoff: true,
            handoffReason: "fallback",
            retry: fileToSend ? undefined : text,
          },
        ]);
      }
    } finally {
      clearTimeout(timer);
      if (active === controller.current) {
        controller.current = null;
        setBusy(false);
        composer.current?.focus({ preventScroll: true });
      }
    }
  }

  function reset() {
    stop();
    clearAttachment();
    setTurns([]);
    setInput("");
    setNotice(t.resetDone);
    composer.current?.focus();
  }

  function renderActionButtons(actions?: ResolvedAdvisorAction[]) {
    if (!actions || actions.length === 0) return null;
    return (
      <div className="advisor-actions" role="group" aria-label={t.nextActions} data-advisor-actions>
        {actions.map((action) => {
          const cls = `advisor-action-btn ${action.emphasis === "primary" ? "is-primary" : ""}`;
          if (action.kind === "tel" && action.href) {
            return (
              <a
                key={action.id}
                href={action.href}
                className={cls}
                data-advisor-action={action.id}
              >
                <Phone size={13} aria-hidden="true" />
                <span>{action.label}</span>
              </a>
            );
          }
          if (action.kind === "external" && action.href) {
            return (
              <a
                key={action.id}
                href={action.href}
                target="_blank"
                rel="noopener noreferrer"
                className={cls}
                data-advisor-action={action.id}
              >
                <span>{action.label}</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            );
          }
          if (action.kind === "drawer" && onOpenApplication) {
            return (
              <button
                key={action.id}
                type="button"
                className={cls}
                data-advisor-action={action.id}
                onClick={() => {
                  close();
                  onOpenApplication();
                }}
              >
                <span>{action.label}</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </button>
            );
          }
          if (action.href) {
            return (
              <Link
                key={action.id}
                href={action.href}
                className={cls}
                data-advisor-action={action.id}
                onClick={close}
              >
                <span>{action.label}</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </Link>
            );
          }
          return null;
        })}
      </div>
    );
  }

  function renderHandoffCard(reason?: HandoffReason) {
    const hasPhone = contact.phoneConfigured && Boolean(contact.phone);
    return (
      <div
        className={`advisor-handoff-card ${hasPhone ? "" : "is-unconfigured"}`}
        data-handoff-card
      >
        <div className="advisor-handoff-head">
          <span className="advisor-handoff-eyebrow">
            {hasPhone ? t.callCardTitle : t.noPhoneTitle}
          </span>
        </div>
        {hasPhone ? (
          <a href={`tel:${contact.phone}`} className="advisor-call-btn">
            <span className="advisor-call-btn-main">
              <Phone size={15} aria-hidden="true" />
              <span>{t.callAction}</span>
            </span>
            <bdi>{contact.phone}</bdi>
          </a>
        ) : (
          <p className="advisor-unconfigured-note">{t.noPhoneNote}</p>
        )}
        <div className="advisor-handoff-links">
          {contact.url && (
            <a href={contact.url} target="_blank" rel="noopener noreferrer">
              {t.contact}
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          )}
          <Link href={contact.supportRoute} onClick={close}>
            {t.reviewGuide}
            <ArrowUpRight size={13} aria-hidden="true" />
          </Link>
          <Link href={contact.loginRoute} onClick={close}>
            {t.login}
            <ArrowUpRight size={13} aria-hidden="true" />
          </Link>
          {onOpenApplication && (reason === "account_opening" || need === "onboarding") && (
            <button
              type="button"
              onClick={() => {
                close();
                onOpenApplication();
              }}
            >
              {t.apply}
              <ArrowUpRight size={13} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    );
  }

  const statusText = preview
    ? t.draft
    : mode === "gemini"
      ? t.gemini
      : mode === "openrouter"
        ? t.openrouter
        : t.local;

  const canSubmit = attachment
    ? visionAvailable && imageNoticeAccepted
    : Boolean(input.trim());

  return (
    <>
      <button
        type="button"
        className={`advisor-launch ${page === "home" ? "advisor-launch-home" : ""}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => (open ? close() : show())}
        aria-label={t.panel}
      >
        <PaystraxBrandLockup brand={brand} surface="dark" compactOnly size="md" />
        <span>{t.title}</span>
        <span className="advisor-launch-dot" aria-hidden="true" />
      </button>

      <dialog
        ref={dialog}
        className="advisor-dialog"
        lang={language}
        aria-labelledby="advisor-title"
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            close();
          }
        }}
      >
        <div className="advisor-inner">
          <header className="advisor-head">
            <PaystraxBrandLockup brand={brand} surface="dark" compactOnly size="lg" />
            <div className="advisor-name">
              <h2 id="advisor-title">{t.title}</h2>
              <span className="advisor-status" data-advisor-mode={mode}>
                <span
                  className={`advisor-status-dot ${mode !== "local" && !preview ? "" : "is-local"}`}
                  aria-hidden="true"
                />
                {statusText}
              </span>
            </div>
            <div className="advisor-head-actions">
              <button
                type="button"
                onClick={toggleSound}
                aria-pressed={sound}
                aria-label={`${t.sound}: ${sound ? t.on : t.off}`}
                title={`${t.sound} (${sound ? t.on : t.off})`}
              >
                {sound ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
              </button>
              <button type="button" onClick={reset} aria-label={t.reset} title={t.reset}>
                <RotateCcw aria-hidden="true" />
              </button>
              <button type="button" onClick={close} aria-label={t.close} title={t.close}>
                <X aria-hidden="true" />
              </button>
            </div>
          </header>

          <div className="advisor-tools">
            <div className="advisor-lang-group" role="group" aria-label={t.language}>
              <button
                type="button"
                aria-pressed={language === "en"}
                disabled={busy}
                onClick={() => setLanguage("en")}
              >
                EN
              </button>
              <button
                type="button"
                aria-pressed={language === "bn"}
                disabled={busy}
                onClick={() => setLanguage("bn")}
              >
                বাংলা
              </button>
            </div>
            <div className="advisor-quick-contact">
              {contact.phoneConfigured ? (
                <a href={`tel:${contact.phone}`}>
                  <Phone size={13} aria-hidden="true" />
                  <bdi>{contact.phone}</bdi>
                </a>
              ) : contact.url ? (
                <a href={contact.url} target="_blank" rel="noopener noreferrer">
                  {t.contact}
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              ) : (
                <Link href={contact.supportRoute} onClick={close}>
                  {t.reviewGuide}
                  <ArrowUpRight size={13} aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>

          <div className="advisor-feed" ref={transcript}>
            {!turns.length && (
              <div className="advisor-welcome">
                <h3>{t.welcome}</h3>
                <p>{t.intro}</p>
                <div className="advisor-topics" role="group" aria-label={t.topics}>
                  {needs.map((n) => (
                    <button
                      type="button"
                      key={n}
                      aria-pressed={need === n}
                      onClick={() => setNeed(n)}
                    >
                      {t[n]}
                    </button>
                  ))}
                </div>
                <div className="advisor-prompts" aria-label={t.welcomeLabel}>
                  {suggested.slice(0, 3).map((q, i) => (
                    <button type="button" key={i} onClick={() => void send(q)}>
                      <CornerDownRight size={15} aria-hidden="true" />
                      <span>{q}</span>
                    </button>
                  ))}
                </div>
                {need === "support" && renderHandoffCard("support")}
              </div>
            )}

            <div
              role="log"
              aria-live="polite"
              aria-atomic="false"
              aria-relevant="additions"
              aria-busy={busy}
              className="advisor-history"
            >
              {turns.map((turn, i) => (
                <div
                  key={turn.id}
                  ref={i === turns.length - 1 ? latestTurnEl : null}
                  className={`advisor-turn ${turn.role}`}
                >
                  <span className="sr-only">{turn.role === "user" ? t.you : t.title}</span>
                  {turn.imageLabel && (
                    <span className="advisor-turn-chip">
                      <Paperclip size={12} aria-hidden="true" />
                      {t.screenshotAttachedChip}
                    </span>
                  )}
                  <p>{turn.content}</p>
                  {turn.role === "assistant" && renderActionButtons(turn.actions)}
                  {turn.handoff && renderHandoffCard(turn.handoffReason)}
                  {turn.retry && i === turns.length - 1 && !busy && (
                    <button
                      type="button"
                      className="advisor-retry"
                      onClick={() => void send(turn.retry!, true)}
                    >
                      <RotateCcw size={13} aria-hidden="true" />
                      {t.retry}
                    </button>
                  )}
                </div>
              ))}
            </div>

            <p className="advisor-notice" role="status" aria-live="polite" aria-atomic="true">
              {busy ? (
                <>
                  <span className="advisor-typing" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </span>
                  <span>{t.working}</span>
                </>
              ) : (
                notice
              )}
            </p>
          </div>

          <form
            className="advisor-compose"
            onSubmit={(e) => {
              e.preventDefault();
              void send(input);
            }}
          >
            {uploadError && (
              <p className="advisor-upload-error" role="alert" data-advisor-upload-error>
                <ShieldAlert size={14} aria-hidden="true" />
                <span>{uploadError}</span>
              </p>
            )}

            {attachment && (
              <div className="advisor-attachment" data-advisor-attachment>
                <div className="advisor-attachment-top">
                  <img
                    src={attachment.previewUrl}
                    alt={t.screenshotPreviewAlt}
                    className="advisor-attachment-thumb"
                  />
                  <div className="advisor-attachment-meta">
                    <strong title={attachment.file.name}>{attachment.file.name}</strong>
                    <span>{attachment.sizeLabel}</span>
                  </div>
                  <button
                    type="button"
                    className="advisor-attachment-remove"
                    onClick={() => {
                      clearAttachment(t.screenshotRemovedNotice);
                      composer.current?.focus({ preventScroll: true });
                    }}
                    aria-label={t.removeScreenshot}
                    data-remove-screenshot
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    <span>{t.removeScreenshot}</span>
                  </button>
                </div>

                <p className="advisor-redact-warn" data-redaction-warning>
                  <ShieldAlert size={14} aria-hidden="true" />
                  <span>{t.redactWarning}</span>
                </p>

                {visionAvailable ? (
                  <label className="advisor-vision-consent">
                    <input
                      type="checkbox"
                      checked={imageNoticeAccepted}
                      onChange={(e) => {
                        setImageNoticeAccepted(e.target.checked);
                        setUploadError("");
                      }}
                      data-image-notice-checkbox
                    />
                    <span>{t.visionConsentLabel}</span>
                  </label>
                ) : (
                  <div className="advisor-vision-off" data-vision-unavailable-notice>
                    <strong>{t.visionUnavailableTitle}</strong>
                    <p>{t.visionUnavailableBody}</p>
                    <div className="advisor-vision-off-actions">
                      <button
                        type="button"
                        onClick={() => {
                          clearAttachment(t.screenshotRemovedNotice);
                          composer.current?.focus({ preventScroll: true });
                        }}
                      >
                        {t.continueTextOnly}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          clearAttachment();
                          setNeed("support");
                          if (turns.length > 0) {
                            setTurns((prev) => [
                              ...prev,
                              {
                                id: crypto.randomUUID(),
                                role: "assistant",
                                content: t.visionUnavailableBody,
                                handoff: true,
                                handoffReason: "support",
                              },
                            ]);
                          }
                        }}
                      >
                        {t.showSupportOptions}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="advisor-compose-row">
              {!preview && (
                <>
                  <input
                    ref={fileInput}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    tabIndex={-1}
                    aria-label={t.attachScreenshot}
                    onChange={handleFileChange}
                    data-screenshot-input
                  />
                  <button
                    type="button"
                    className="advisor-attach-btn"
                    disabled={busy}
                    onClick={() => fileInput.current?.click()}
                    aria-label={t.attachScreenshot}
                    title={t.attachScreenshot}
                    data-attach-screenshot-btn
                  >
                    <ImagePlus size={18} aria-hidden="true" />
                  </button>
                </>
              )}
              <input
                ref={composer}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={1200}
                aria-label={t.input}
                placeholder={t.input}
              />
              {busy ? (
                <button
                  type="button"
                  className="advisor-send-btn"
                  onClick={() => {
                    stop();
                    setNotice(t.stopped);
                    composer.current?.focus();
                  }}
                  aria-label={t.stop}
                >
                  <Square size={15} aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="submit"
                  className="advisor-send-btn"
                  disabled={!canSubmit}
                  aria-label={t.send}
                >
                  <ArrowUp size={18} aria-hidden="true" />
                </button>
              )}
            </div>
            <div className="advisor-compose-meta">
              <p>{t.privacy}</p>
              {need === "onboarding" && onOpenApplication && (
                <button
                  className="advisor-apply"
                  type="button"
                  onClick={() => {
                    close();
                    onOpenApplication();
                  }}
                >
                  {t.apply}
                  <ArrowUpRight size={13} aria-hidden="true" />
                </button>
              )}
            </div>
          </form>
        </div>
      </dialog>
    </>
  );
}
