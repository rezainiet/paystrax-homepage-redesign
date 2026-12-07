/**
 * Versioned, source-backed PayStrax Advisor knowledge map.
 * Every entry cites the app behavior checked and tracks
 * unknowns/conflicts explicitly so the Advisor never invents capabilities,
 * fees, timelines, statuses, or contacts.
 */

export const ADVISOR_KNOWLEDGE_VERSION = "2026-12-06.merchant-guidance.v2";

export interface KnowledgeMapEntry {
  id: string;
  category: string;
  title: string;
  bnTitle: string;
  sources: readonly string[];
  routes: readonly string[];
  keywords: readonly string[];
  bnKeywords: readonly string[];
  /** Concise 1–3 sentence short-mode answer (English). */
  shortAnswer: string;
  /** Concise 1–3 sentence short-mode answer (Bangla). */
  bnShortAnswer: string;
  /** Full grounded context for LLM / detail mode (English). */
  content: string;
  /** Full grounded context for LLM / detail mode (Bangla). */
  bnContent: string;
  /** At most one useful next step/link in short mode (English). */
  nextStep?: string;
  /** At most one useful next step/link in short mode (Bangla). */
  bnNextStep?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export interface TrackedUnknown {
  id: string;
  topic: string;
  status: "unknown_not_published" | "private_inaccessible" | "provider_gated";
  guidanceEn: string;
  guidanceBn: string;
  sourceNote: string;
}

export interface ResolvedDocConflict {
  id: string;
  conflictingSources: readonly string[];
  authoritativeSources: readonly string[];
  resolution: string;
}

export const ADVISOR_TRACKED_UNKNOWNS: readonly TrackedUnknown[] = [
  {
    id: "processing_fees",
    topic: "Processing fees, rates, and rolling reserves",
    status: "unknown_not_published",
    guidanceEn:
      "Exact fee percentages, reserve ratios, and pricing are not published; they are quoted during underwriting based on your business profile.",
    guidanceBn:
      "নির্দিষ্ট ফি শতাংশ বা রিজার্ভ হার প্রকাশিত নয়; আপনার ব্যবসার ধরন অনুযায়ী আন্ডাররাইটিংয়ে এগুলো নির্ধারিত হয়।",
    sourceNote: "src/lib/brand.ts FAQs; no fee schedule exists in live code.",
  },
  {
    id: "approval_timeline",
    topic: "Underwriting or KYB/KYC approval duration",
    status: "unknown_not_published",
    guidanceEn:
      "Approval timelines are not fixed and approval is never guaranteed; timing depends on your industry, jurisdiction, and underwriting review.",
    guidanceBn:
      "অনুমোদনের নির্দিষ্ট সময়সীমা প্রকাশিত নয় এবং অনুমোদনের নিশ্চয়তা দেওয়া হয় না; এটি ব্যবসার খাত, অঞ্চল ও আন্ডাররাইটিং রিভিউয়ের ওপর নির্ভর করে।",
    sourceNote: "src/app/merchant-review/page.tsx; /app/apply/.",
  },
  {
    id: "settlement_timing",
    topic: "Settlement cutoffs and T+N payout windows",
    status: "provider_gated",
    guidanceEn:
      "Settlement schedules are not published upfront and payouts are currently unavailable; settlement follows separately under agreed merchant terms once a real provider is connected.",
    guidanceBn:
      "সেটেলমেন্ট সময়সূচি আগে থেকে প্রকাশিত নয় এবং বর্তমানে পেআউট বন্ধ আছে; বাস্তব প্রোভাইডার যুক্ত হলে সম্মত শর্ত অনুযায়ী পেমেন্ট কনফার্মেশনের পর আলাদাভাবে সেটেলমেন্ট হয়।",
    sourceNote: "src/components/marketing/HeroPaymentCommercial.tsx; src/app/merchant/page.tsx.",
  },
  {
    id: "corridor_availability",
    topic: "Exact country, currency, or payment-method availability per entity",
    status: "unknown_not_published",
    guidanceEn:
      "PayStrax does not publish blanket country, currency, or payment-method guarantees; eligibility is confirmed for your legal entity during underwriting.",
    guidanceBn:
      "নির্দিষ্ট দেশ, মুদ্রা বা পেমেন্ট পদ্ধতির অগ্রিম নিশ্চয়তা প্রকাশিত নয়; আন্ডাররাইটিংয়ের সময় আপনার প্রতিষ্ঠানের জন্য প্রাপ্যতা নিশ্চিত করা হয়।",
    sourceNote: "src/components/marketing/CircusPayHomepage.tsx (#acceptance).",
  },
  {
    id: "live_payments_launch_date",
    topic: "Launch date for live payment processing, payouts, or live API keys",
    status: "unknown_not_published",
    guidanceEn:
      "No public launch date is published for live payment processing, payouts, or live API keys.",
    guidanceBn:
      "লাইভ পেমেন্ট প্রসেসিং, পেআউট বা লাইভ API কী চালুর কোনো নির্দিষ্ট তারিখ প্রকাশিত নয়।",
    sourceNote: "src/app/merchant/page.tsx; src/components/marketing/DeveloperWorkbench.tsx.",
  },
  {
    id: "certifications_licenses",
    topic: "Regulatory licenses, PCI level claims, or acquirer names",
    status: "unknown_not_published",
    guidanceEn:
      "PayStrax does not publish specific PCI level claims, regulatory license numbers, or acquirer names here.",
    guidanceBn:
      "এখানে নির্দিষ্ট PCI স্তর, রেগুলেটরি লাইসেন্স নম্বর বা অ্যাকোয়ারারের নাম প্রকাশিত নয়।",
    sourceNote: "docs-and-assets/BRAND_IDENTITY_AUDIT.md; docs-and-assets/SECURITY_AND_COMPLIANCE_REVIEW.md.",
  },
  {
    id: "support_hours_sla",
    topic: "Support operating hours or ticket response SLA",
    status: "unknown_not_published",
    guidanceEn:
      "Support operating hours and response-time SLAs are not published.",
    guidanceBn:
      "সাপোর্ট অফিসের সময়সূচি বা উত্তর দেওয়ার নির্দিষ্ট SLA প্রকাশিত নয়।",
    sourceNote: "src/lib/brand.ts; src/app/merchant/page.tsx.",
  },
  {
    id: "account_or_application_state",
    topic: "Individual account status, application review state, or email delivery logs",
    status: "private_inaccessible",
    guidanceEn:
      "Public chat cannot inspect private merchant accounts, application review states, or email delivery logs.",
    guidanceBn:
      "পাবলিক চ্যাট থেকে ব্যক্তিগত মার্চেন্ট অ্যাকাউন্ট, আবেদনের অবস্থা বা ইমেইল ডেলিভারি লগ দেখা যায় না।",
    sourceNote: "src/app/api/ai-advisor/route.ts; src/lib/admin/applications.ts.",
  },
];

export const ADVISOR_RESOLVED_CONFLICTS: readonly ResolvedDocConflict[] = [
  {
    id: "conflict-demo-sandbox-routes",
    conflictingSources: [
      "docs-and-assets/COMPLETE_FEATURE_INVENTORY.md",
      "docs-and-assets/PLATFORM_ARCHITECTURE.md",
    ],
    authoritativeSources: [
      "src/middleware.ts",
      "src/components/marketing/MerchantPlatformShowcase.tsx",
      "src/app/merchant/page.tsx",
    ],
    resolution:
      "The signed-in merchant workspace is /dashboard. Legacy demo routes such as /transactions, /payments/* and /funds/* remain private and are non-authoritative for live financial capability.",
  },
  {
    id: "conflict-openai-legacy-guide",
    conflictingSources: ["docs-and-assets/AI_INTEGRATION_GUIDE.md"],
    authoritativeSources: [
      "src/lib/ai/provider.ts",
      "src/app/api/ai-advisor/route.ts",
    ],
    resolution:
      "Advisor uses configured, allowlisted Gemini or OpenRouter models, with a reference-based local answer when remote routing is unavailable.",
  },
  {
    id: "conflict-hardcoded-legal-entity",
    conflictingSources: [
      "src/app/growth/launch/page.tsx (disabled via middleware)",
      "docs-and-assets/COMPLETE_FEATURE_INVENTORY.md",
    ],
    authoritativeSources: [
      "docs-and-assets/BRAND_IDENTITY_AUDIT.md",
      "src/lib/brand.ts",
    ],
    resolution:
      "Hard-coded company registration and share-capital claims were removed; only publisher-approved brand.legalName is authoritative when non-empty.",
  },
];

export const ADVISOR_KNOWLEDGE_MAP: readonly KnowledgeMapEntry[] = [
  {
    id: "km-platform-overview",
    category: "About PayStrax",
    title: "What PayStrax does",
    bnTitle: "PayStrax কী করে",
    sources: ["src/app/page.tsx", "src/app/merchant-review/page.tsx", "src/components/platform/dashboard-content.tsx"],
    routes: ["/", "/merchant-review", "/dashboard"],
    keywords: ["paystrax", "payment solutions", "payment infrastructure", "what is paystrax", "what does paystrax do", "payment platform", "payment services"],
    bnKeywords: ["পেমেন্ট সমাধান", "পেমেন্ট প্ল্যাটফর্ম", "পেমেন্ট অবকাঠামো", "paystrax কী", "paystrax কি"],
    shortAnswer: "PayStrax helps merchants apply for payment services and prepare for underwriting. Approved applicants can verify their email to access the merchant dashboard, including support and sandbox developer tools. Live payment processing and payouts are currently unavailable.",
    bnShortAnswer: "PayStrax মার্চেন্টদের পেমেন্ট সেবার জন্য আবেদন ও আন্ডাররাইটিংয়ের প্রস্তুতি নিতে সাহায্য করে। অনুমোদিত আবেদনকারী ইমেইল যাচাই করে সাপোর্ট ও স্যান্ডবক্স ডেভেলপার টুলসহ মার্চেন্ট ড্যাশবোর্ড ব্যবহার করতে পারেন। লাইভ পেমেন্ট ও পেআউট এখন চালু নেই।",
    content: "PayStrax accepts merchant applications for underwriting review. Merchants can discuss cards, digital wallets, bank transfers and local payment methods during review. The dashboard offers support, account security, sandbox API keys and test webhook signing secrets. Live payments, payouts, live API access and webhook event delivery are unavailable.",
    bnContent: "PayStrax আন্ডাররাইটিং রিভিউয়ের জন্য মার্চেন্ট আবেদন নেয়। রিভিউতে কার্ড, ডিজিটাল ওয়ালেট, ব্যাংক ট্রান্সফার ও স্থানীয় পেমেন্ট পদ্ধতি নিয়ে আলোচনা করা যায়। ড্যাশবোর্ডে সাপোর্ট, অ্যাকাউন্ট নিরাপত্তা, স্যান্ডবক্স API কী ও টেস্ট ওয়েবহুক সাইনিং সিক্রেট আছে। লাইভ পেমেন্ট, পেআউট, লাইভ API বা ওয়েবহুক ইভেন্ট ডেলিভারি চালু নেই।",
  },
  {
    id: "km-sandbox-developers",
    category: "Sandbox developer tools",
    title: "Sandbox API keys and webhook signing secrets",
    bnTitle: "স্যান্ডবক্স API কী ও ওয়েবহুক সাইনিং সিক্রেট",
    sources: ["src/components/platform/developer-credentials.tsx", "src/lib/merchant/developer-store.mjs"],
    routes: ["/dashboard/developers"],
    keywords: ["sandbox api key", "generate sandbox api key", "sandbox api", "test api key", "sandbox key", "signing secret", "sandbox webhook", "generate webhook", "generate api key", "webhook delivery", "webhook events"],
    bnKeywords: ["স্যান্ডবক্স এপিআই কী", "টেস্ট কী", "ওয়েবহুক সিক্রেট", "ওয়েবহুক ডেলিভারি"],
    shortAnswer: "After verifying your email, open Dashboard → Developers. You can generate a sandbox API key under API keys or a signing secret under Webhooks. Copy the secret when it is shown once. Live API access, payment operations and webhook event delivery are disabled.",
    bnShortAnswer: "ইমেইল যাচাইয়ের পর ড্যাশবোর্ডের Developers-এ যান। API keys থেকে স্যান্ডবক্স কী অথবা Webhooks থেকে সাইনিং সিক্রেট তৈরি করুন। সিক্রেট একবার দেখানো হয়। লাইভ API, পেমেন্ট অপারেশন ও ওয়েবহুক ইভেন্ট ডেলিভারি বন্ধ।",
    content: "In Dashboard → Developers, enter a label and submit Generate API key. To create a webhook signing secret, enter a label and an HTTPS endpoint and submit Generate webhook. The full secret is shown once, and only its ending is visible after reload. These credentials do not enable API payment calls or outbound webhook event delivery.",
    bnContent: "ড্যাশবোর্ডের Developers-এ লেবেল দিয়ে Generate API key চাপুন। ওয়েবহুক সাইনিং সিক্রেটের জন্য লেবেল ও HTTPS এন্ডপয়েন্ট দিয়ে Generate webhook চাপুন। পূর্ণ সিক্রেট একবার দেখা যায়। রিলোডের পর কেবল শেষের অংশ দেখা যায়। এগুলো দিয়ে পেমেন্ট কল বা ওয়েবহুক ইভেন্ট পাঠানো যায় না।",
  },
  {
    id: "km-business-verification",
    category: "Business verification",
    title: "Business verification and KYC documents",
    bnTitle: "ব্যবসা যাচাই ও KYC নথি",
    sources: ["src/components/platform/dashboard-content.tsx", "src/lib/merchant/support-channel.ts"],
    routes: ["/dashboard/verification"],
    keywords: ["submit kyc", "upload kyc", "kyc documents", "kyb documents", "business verification", "identity documents", "document upload", "passport"],
    bnKeywords: ["ব্যবসা যাচাই", "কেওয়াইসি", "নথি আপলোড", "পরিচয়পত্র", "পাসপোর্ট"],
    shortAnswer: "Email verification and business verification are separate. Submit KYC under Dashboard → Business verification opens a “Not available yet” message. Contact PayStrax support on Telegram for the next steps and keep identity documents out of chat.",
    bnShortAnswer: "ইমেইল যাচাই ও ব্যবসা যাচাই আলাদা। ড্যাশবোর্ডের Business verification-এ Submit KYC চাপলে “Not available yet” দেখাবে। পরবর্তী ধাপ জানতে Telegram-এ PayStrax সাপোর্টে যোগাযোগ করুন। চ্যাটে পরিচয়পত্র পাঠাবেন না।",
    content: "The merchant dashboard has no KYC document upload. Dashboard → Business verification → Submit KYC links to PayStrax Telegram support for instructions. Email OTP verifies control of the email address; it does not complete business verification.",
    bnContent: "মার্চেন্ট ড্যাশবোর্ডে KYC নথি আপলোড করা যায় না। Business verification-এর Submit KYC থেকে নির্দেশনার জন্য Telegram সাপোর্টে যাওয়া যায়। ইমেইল OTP শুধু ইমেইলের মালিকানা যাচাই করে। ব্যবসা যাচাই আলাদা।",
  },
  {
    id: "km-signup",
    category: "Signup & Registration",
    title: "Creating a Merchant Portal Account",
    bnTitle: "মার্চেন্ট পোর্টাল অ্যাকাউন্ট তৈরি (সাইন-আপ)",
    sources: [
      "src/app/register/page.tsx",
      "/app/apply/",
      "src/app/api/merchant/[action]/route.ts",
      "src/lib/merchant/store.mjs",
    ],
    routes: ["/", "/register", "/verify-email", "/login"],
    keywords: [
      "sign up",
      "signup",
      "register",
      "create account",
      "new account",
      "open account",
      "registration", "get started", "start application", "apply for an account", "apply for a merchant account", "approved email", "sign up before approval", "signup before approval",
      "password length",
      "14 characters",
    ],
    bnKeywords: [
      "সাইন আপ",
      "সাইন-আপ",
      "রেজিস্টার",
      "নিবন্ধন",
      "নতুন অ্যাকাউন্ট",
      "অ্যাকাউন্ট খুলব",
      "অ্যাকাউন্ট তৈরি",
      "খুলতে চাই",
    ],
    shortAnswer:
      "Submit a merchant application from the homepage. After approval, sign up at /register with the same work email and verify it with the six-digit code to open your dashboard.",
    bnShortAnswer:
      "হোমপেজ থেকে মার্চেন্ট আবেদন জমা দিন। অনুমোদনের পর একই কাজের ইমেইল দিয়ে /register-এ সাইন আপ করুন। ছয় অঙ্কের কোড দিয়ে ইমেইল যাচাই করলে ড্যাশবোর্ড খুলবে।",
    content:
      "The application confirmation page includes a reference and Telegram support. A PayStrax administrator must approve the application before that work email can register. Signup sends a single-use six-digit code valid for 10 minutes. Verify the email to enter /dashboard. Existing users can sign in or use /forgot-password. Live financial services require separate approval and provider activation.",
    bnContent:
      "আবেদন জমা হলে নিশ্চিতকরণ পাতায় রেফারেন্স ও Telegram সাপোর্ট পাবেন। PayStrax অ্যাডমিন অনুমোদন দিলে আবেদনের ইমেইল দিয়ে সাইন আপ করতে পারবেন। ১০ মিনিট মেয়াদি একবার ব্যবহারযোগ্য ছয় অঙ্কের কোড দিয়ে ইমেইল যাচাই করলে /dashboard খুলবে। আগে অ্যাকাউন্ট থাকলে সাইন ইন করুন বা /forgot-password ব্যবহার করুন। লাইভ আর্থিক সেবার জন্য আলাদা অনুমোদন ও প্রোভাইডার সংযোগ প্রয়োজন।",
    nextStep: "Submit your application from the homepage. Use /register once approved.",
    bnNextStep: "হোমপেজ থেকে আবেদন দিন। অনুমোদন পেলে /register ব্যবহার করুন।",
    ctaLabel: "Open the homepage",
    ctaHref: "/",
  },
  {
    id: "km-otp-verification",
    category: "Email OTP Verification",
    title: "Email Verification Code (OTP) & Resend Rules",
    bnTitle: "ইমেইল যাচাই কোড (OTP) ও রিসেন্ড নিয়ম",
    sources: [
      "src/app/verify-email/page.tsx",
      "src/components/layout/MerchantForm.tsx",
      "src/app/api/merchant/[action]/route.ts",
      "src/lib/merchant/store.mjs",
    ],
    routes: ["/verify-email", "/register", "/login"],
    keywords: [
      "otp",
      "verification code",
      "verify email",
      "6-digit",
      "six digit",
      "resend",
      "code expired",
      "didn't receive code",
      "no code",
      "email code",
      "invalid code",
      "code locked",
    ],
    bnKeywords: [
      "ওটিপি",
      "কোড",
      "ইমেইল কোড",
      "যাচাই কোড",
      "কোড আসেনি",
      "কোড পাইনি",
      "রিসেন্ড",
      "মেয়াদ শেষ",
      "ভেরিফাই",
    ],
    shortAnswer:
      "Verification codes are single-use 6-digit codes valid for 10 minutes (up to 5 wrong tries before locking). If a code is missing or expired, use Resend verification code on /verify-email after the 60-second cooldown—each new code invalidates older ones.",
    bnShortAnswer:
      "ইমেইল যাচাই কোড হলো ১০ মিনিট মেয়াদি একবার-ব্যবহারযোগ্য ৬-অঙ্কের কোড (৫ বার ভুল দিলে কোড লক হয়)। কোড না পেলে বা মেয়াদ শেষ হলে ৬০ সেকেন্ড পর /verify-email থেকে 'Resend verification code' চাপুন—নতুন কোড এলে আগের কোড বাতিল হয়ে যায়।",
    content:
      "Email verification on /verify-email uses a single-use 6-digit numeric OTP valid for 10 minutes. Each code allows up to 5 incorrect attempts before it locks and must be replaced. On /verify-email, clicking 'Resend verification code' enforces a 60-second cooldown (up to 5 requests per 10 minutes per email) and immediately invalidates any prior unused code so only the newest code works. Never paste your OTP in chat; public chat cannot view email delivery logs or verify accounts.",
    bnContent:
      "/verify-email-এ ১০ মিনিট মেয়াদি একবার-ব্যবহারযোগ্য ৬-অঙ্কের OTP কোড ব্যবহার হয়। সর্বোচ্চ ৫ বার ভুল চেষ্টা করলে সেই কোড লক হয়ে যায় এবং নতুন কোড নিতে হয়। /verify-email-এ 'Resend verification code' বাটনে ৬০ সেকেন্ডের কুলডাউন (১০ মিনিটে সর্বোচ্চ ৫ বার) থাকে এবং নতুন কোড পাঠালে আগের অব্যবহৃত কোড সঙ্গে সঙ্গে বাতিল হয়ে যায়। কখনো চ্যাটে OTP শেয়ার করবেন না; পাবলিক চ্যাট থেকে ইমেইল লগ দেখা বা অ্যাকাউন্ট যাচাই করা যায় না।",
    nextStep: "Next: enter or resend your code at /verify-email.",
    bnNextStep: "পরবর্তী ধাপ: /verify-email-এ কোড দিন বা নতুন কোড অনুরোধ করুন।",
    ctaLabel: "Open /verify-email",
    ctaHref: "/verify-email",
  },
  {
    id: "km-login",
    category: "Merchant Sign-In",
    title: "Merchant Sign-In & Login Troubleshooting",
    bnTitle: "মার্চেন্ট সাইন-ইন ও লগইন সহায়তা",
    sources: [
      "src/app/login/page.tsx",
      "src/components/layout/MerchantForm.tsx",
      "src/app/api/merchant/[action]/route.ts",
      "src/lib/merchant/store.mjs",
    ],
    routes: ["/login", "/verify-email", "/forgot-password", "/merchant", "/admin/login"],
    keywords: [
      "login",
      "log in",
      "sign in",
      "signin",
      "can't log in",
      "cannot log in",
      "cant login",
      "wrong password",
      "too many attempts",
      "locked out",
      "session expired",
      "staff login",
      "admin login",
    ],
    bnKeywords: [
      "লগইন",
      "সাইন ইন",
      "সাইন-ইন",
      "ঢুকতে পারছি না",
      "লগইন হচ্ছে না",
      "ভুল পাসওয়ার্ড",
      "অ্যাকাউন্টে ঢুকতে",
    ],
    shortAnswer:
      "Sign in at /login with your work email and password. If email verification is pending, complete it before entering the dashboard. If you forgot your password, use /forgot-password.",
    bnShortAnswer:
      "/login-এ কাজের ইমেইল ও পাসওয়ার্ড দিয়ে সাইন ইন করুন। আগে ইমেইল যাচাই করা না থাকলে ড্যাশবোর্ডে ঢোকার আগে তা সম্পন্ন করুন। পাসওয়ার্ড ভুলে গেলে /forgot-password ব্যবহার করুন।",
    content:
      "Correct merchant credentials create an 8-hour HttpOnly session. Verified merchants can open /dashboard or the requested workspace page. Merchants with pending verification go to /verify-email. Incorrect credentials return a generic error. Sign-in is limited to 10 attempts per 10 minutes per account. Staff sign in at /admin/login.",
    bnContent:
      "সঠিক ইমেইল ও পাসওয়ার্ড দিলে ৮ ঘণ্টার নিরাপদ সেশন তৈরি হয়। যাচাইকৃত মার্চেন্টের জন্য /dashboard বা অনুরোধ করা পাতা খোলে। যাচাই বাকি থাকলে /verify-email খুলবে। প্রতি অ্যাকাউন্টে ১০ মিনিটে সর্বোচ্চ ১০ বার চেষ্টা করা যায়। স্টাফরা /admin/login ব্যবহার করেন।",
    nextStep: "Next: sign in at /login.",
    bnNextStep: "পরবর্তী ধাপ: /login-এ সাইন-ইন করুন।",
    ctaLabel: "Open /login",
    ctaHref: "/login",
  },
  {
    id: "km-password-reset",
    category: "Password Reset & Security",
    title: "Forgot Password, Reset Link & Password Change",
    bnTitle: "পাসওয়ার্ড রিসেট ও পাসওয়ার্ড পরিবর্তন",
    sources: [
      "src/app/forgot-password/page.tsx",
      "src/app/reset-password/page.tsx",
      "src/app/merchant/page.tsx",
      "src/app/api/merchant/[action]/route.ts",
      "src/lib/merchant/store.mjs",
    ],
    routes: ["/forgot-password", "/reset-password", "/merchant", "/login"],
    keywords: [
      "forgot password",
      "reset password",
      "password reset",
      "reset link",
      "change password",
      "update password",
      "new password",
      "lost password",
      "revoke sessions",
    ],
    bnKeywords: [
      "পাসওয়ার্ড",
      "পাসওয়ার্ড ভুলে",
      "পাসওয়ার্ড রিসেট",
      "পাসওয়ার্ড পরিবর্তন",
      "রিসেট লিংক",
    ],
    shortAnswer:
      "Request a single-use reset link at /forgot-password (valid 30 minutes; the confirmation message stays neutral whether or not an account exists). Setting a new 14–256 character password on /reset-password signs out all active sessions and sends a confirmation email.",
    bnShortAnswer:
      "/forgot-password থেকে একবার-ব্যবহারযোগ্য রিসেট লিংক অনুরোধ করুন (মেয়াদ ৩০ মিনিট; অ্যাকাউন্ট থাকুক বা না থাকুক একই নিরপেক্ষ বার্তা দেখায়)। /reset-password-এ ১৪–২৫৬ অক্ষরের নতুন পাসওয়ার্ড সেট করলে সব সক্রিয় সেশন লগআউট হয়ে যায় এবং নিশ্চিতকরণ ইমেইল পাঠানো হয়।",
    content:
      "Forgot password at /forgot-password always shows a neutral message and emails a single-use reset link valid for 30 minutes (60-second cooldown between requests; requesting a new link invalidates older unused links). On /reset-password, choose a 14–256 character password; completing the reset immediately revokes all active merchant sessions and sends a password-change confirmation email. Signed-in merchants can also change their password inside /dashboard/settings on the Security tab (which revokes all other sessions). Staff admin accounts do not have web password reset.",
    bnContent:
      "/forgot-password-এ কাজের ইমেইল দিলে সবসময় একটি নিরপেক্ষ বার্তা দেখায় এবং অ্যাকাউন্ট থাকলে ৩০ মিনিট মেয়াদি একবার-ব্যবহারযোগ্য রিসেট লিংক পাঠানো হয় (৬০ সেকেন্ডের কুলডাউন; নতুন লিংক নিলে আগেরটি বাতিল হয়)। /reset-password-এ ১৪–২৫৬ অক্ষরের নতুন পাসওয়ার্ড সেট করলে সব সক্রিয় সেশন বাতিল হয় এবং নিশ্চিতকরণ ইমেইল যায়। লগইন করা মার্চেন্টরা /dashboard/settings-এর Security ট্যাব থেকেও পাসওয়ার্ড বদলাতে পারেন (অন্যান্য সেশন বাতিল হয়)। স্টাফ অ্যাডমিন অ্যাকাউন্টের ওয়েব পাসওয়ার্ড রিসেট নেই।",
    nextStep: "Next: request a reset link at /forgot-password.",
    bnNextStep: "পরবর্তী ধাপ: /forgot-password-এ রিসেট লিংক অনুরোধ করুন।",
    ctaLabel: "Open /forgot-password",
    ctaHref: "/forgot-password",
  },
  {
    id: "km-merchant-portal",
    category: "Merchant Portal",
    title: "What You Can Do in the Verified Merchant Portal",
    bnTitle: "যাচাইকৃত মার্চেন্ট পোর্টালে কী করা যায়",
    sources: [
      "src/app/merchant/page.tsx",
      "src/components/marketing/MerchantPlatformShowcase.tsx",
      "src/lib/brand.ts",
    ],
    routes: ["/merchant", "/login", "/register"],
    keywords: [
      "merchant portal",
      "portal",
      "after signing up",
      "support ticket",
      "support history",
      "contact operations",
      "what can i do",
      "features",
    ],
    bnKeywords: [
      "মার্চেন্ট পোর্টাল",
      "পোর্টাল",
      "সাইন-আপের পর",
      "কী কী করা যায়",
      "সাপোর্ট হিস্ট্রি",
      "অপারেশনস",
    ],
    shortAnswer:
      "After verifying your email and signing in at /login, your /merchant portal lets you message merchant operations, view support history, and change your password. Live payments, settlements, and payouts remain unavailable until underwriting is approved and a real provider is connected.",
    bnShortAnswer:
      "ইমেইল যাচাই করে /login-এ সাইন-ইন করলে /merchant পোর্টালে অপারেশনস টিমকে বার্তা পাঠানো, সাপোর্ট হিস্ট্রি দেখা এবং পাসওয়ার্ড পরিবর্তন করা যায়। আন্ডাররাইটিং অনুমোদন ও বাস্তব প্রোভাইডার যুক্ত না হওয়া পর্যন্ত লাইভ পেমেন্ট, সেটেলমেন্ট ও পেআউট বন্ধ থাকে।",
    content:
      "Signed-in verified merchants at /merchant have access to: (1) Contact operations—submit support requests (subject up to 120 chars, message up to 3,000 chars, up to 12/hour) and view tenant-isolated replies under Support history; (2) Password & security—update password while revoking other active sessions; (3) Sign out. Live payment acceptance, settlement reporting, and payouts are explicitly unavailable until underwriting is approved and a real processing provider is integrated.",
    bnContent:
      "/merchant পোর্টালে যাচাইকৃত মার্চেন্টরা যা করতে পারেন: (১) অপারেশনস টিমের কাছে সাপোর্ট অনুরোধ পাঠানো (ঘণ্টায় সর্বোচ্চ ১২টি) এবং Support history-তে উত্তর দেখা; (২) Password & security থেকে পাসওয়ার্ড পরিবর্তন করা; (৩) সাইন-আউট করা। আন্ডাররাইটিং অনুমোদন ও বাস্তব প্রোভাইডার সংযোগ না হওয়া পর্যন্ত লাইভ পেমেন্ট, সেটেলমেন্ট ও পেআউট বন্ধ থাকে।",
    nextStep: "Next: sign in at /login or create an account at /register.",
    bnNextStep: "পরবর্তী ধাপ: /login-এ সাইন-ইন করুন অথবা /register-এ অ্যাকাউন্ট খুলুন।",
    ctaLabel: "Open /login",
    ctaHref: "/login",
  },
  {
    id: "km-unavailable-payments",
    category: "Unavailable Capabilities",
    title: "Availability of Payments, Payouts and Live API Credentials",
    bnTitle: "বর্তমানে অনুপলব্ধ পেমেন্ট, পেআউট, লাইভ এপিআই ও বন্ধ স্যান্ডবক্স",
    sources: [
      "src/middleware.ts",
      "src/app/merchant/page.tsx",
      "src/components/marketing/MerchantPlatformShowcase.tsx",
      "src/components/marketing/DeveloperWorkbench.tsx",
      "docs-and-assets/ADMIN_PANEL_STATUS.md",
    ],
    routes: ["/merchant-review", "/register"],
    keywords: [
      "payout",
      "payouts",
      "withdraw",
      "withdrawal",
      "accept payment",
      "live payment",
      "process payment",
      "sandbox",
      "demo",
      "dashboard",
      "checkout studio",
      "tap to pay",
      "pos",
      "virtual card",
      "crypto payout",
      "sepa transfer",
      "live api",
      "api key",
      "404",
    ],
    bnKeywords: [
      "পেআউট",
      "উইথড্র",
      "টাকা তুলতে",
      "লাইভ পেমেন্ট",
      "পেমেন্ট নিতে",
      "স্যান্ডবক্স",
      "ডেমো",
      "ড্যাশবোর্ড",
      "ভার্চুয়াল কার্ড",
      "এপিআই কী",
    ],
    shortAnswer:
      "Live payments, settlements, payouts and live API keys are unavailable. Sign in to /dashboard to view your account and verify your email to contact merchant operations.",
    bnShortAnswer:
      "লাইভ পেমেন্ট, সেটেলমেন্ট, পেআউট ও লাইভ API কী বর্তমানে বন্ধ। নিজের অ্যাকাউন্ট দেখতে /dashboard-এ সাইন ইন করুন এবং অপারেশনস সহায়তার জন্য ইমেইল যাচাই করুন।",
    content:
      "The authenticated /dashboard shows the merchant account and verification state. Live payments, settlement batches, payouts, virtual cards, POS and live API keys require underwriting approval and a connected provider. Checkout Studio offers an interactive sample without a publishing action.",
    bnContent:
      "/dashboard-এ নিজের মার্চেন্ট অ্যাকাউন্ট ও যাচাইয়ের অবস্থা দেখা যায়। লাইভ পেমেন্ট, সেটেলমেন্ট, পেআউট, কার্ড, POS ও লাইভ API কীর জন্য আন্ডাররাইটিং অনুমোদন ও প্রোভাইডার সংযোগ প্রয়োজন। Checkout Studio-তে ইন্টারঅ্যাকটিভ নমুনা দেখা যায়।",
    nextStep: "Next: read /merchant-review to prepare for underwriting.",
    bnNextStep: "পরবর্তী ধাপ: আন্ডাররাইটিং প্রস্তুতির জন্য /merchant-review দেখুন।",
    ctaLabel: "Read /merchant-review",
    ctaHref: "/merchant-review",
  },
  {
    id: "km-application-status",
    category: "Application Status Boundaries",
    title: "Merchant Inquiry Reference & Application Status Boundaries",
    bnTitle: "মার্চেন্ট আবেদনের রেফারেন্স ও স্ট্যাটাস সীমাবদ্ধতা",
    sources: [
      "src/lib/admin/applications.ts",
      "/app/apply/",
      "src/components/admin/Records.tsx",
      "docs-and-assets/ADMIN_PANEL_STATUS.md",
    ],
    routes: ["/merchant-review", "/login"],
    keywords: [
      "application status",
      "inquiry status",
      "reference",
      "cp-",
      "approved yet",
      "pending review",
      "check status",
      "my application",
      "track application",
    ],
    bnKeywords: [
      "আবেদনের অবস্থা",
      "স্ট্যাটাস",
      "রেফারেন্স",
      "অনুমোদন হয়েছে",
      "আমার আবেদন",
      "আবেদন যাচাই",
    ],
    shortAnswer:
      "I cannot check private application statuses from public chat, and there is no public status tracker. Keep your CP-... inquiry reference and contact our team via the official support card below—or sign in at /login to message operations from /merchant.",
    bnShortAnswer:
      "পাবলিক চ্যাট থেকে ব্যক্তিগত আবেদনের অবস্থা দেখা যায় না এবং কোনো পাবলিক স্ট্যাটাস ট্র্যাকার নেই। আপনার CP-... রেফারেন্স নম্বর সংরক্ষণ করুন এবং নিচের অফিশিয়াল সাপোর্ট মাধ্যম ব্যবহার করুন—অথবা /login-এ সাইন-ইন করে /merchant থেকে অপারেশনসে বার্তা পাঠান।",
    content:
      "Submitting a merchant inquiry on the homepage saves a CP-... reference in the internal operations intake queue (staff statuses: Received, In review, Closed). There is no self-service public status lookup, and this public advisor cannot inspect private records or confirm underwriting decisions. An internal staff review state does not grant a processing account, KYC clearance, or settlement entitlement. Share your CP-... reference only with merchant operations via official support or your verified /merchant portal (keep sensitive documents out of initial messages).",
    bnContent:
      "হোমপেজ থেকে মার্চেন্ট আবেদন জমা দিলে একটি CP-... রেফারেন্স সংরক্ষিত হয় এবং সেটি কেবল অভ্যন্তরীণ স্টাফ কিউতে (Received, In review, Closed) দেখা যায়। পাবলিক চ্যাট থেকে ব্যক্তিগত আবেদনের অবস্থা দেখা বা অনুমোদন নিশ্চিত করা সম্ভব নয়। স্টাফ রিভিউ স্ট্যাটাস মানেই প্রসেসিং অ্যাকাউন্ট বা KYC ছাড়পত্র নয়। আপনার CP-... রেফারেন্স নিয়ে নিচের অফিশিয়াল সাপোর্ট কার্ড বা যাচাইকৃত /merchant পোর্টালের মাধ্যমে অপারেশনস টিমের সঙ্গে যোগাযোগ করুন।",
    nextStep: "Next: use the official support card below with your CP-... reference.",
    bnNextStep: "পরবর্তী ধাপ: আপনার CP-... রেফারেন্স নিয়ে নিচের অফিশিয়াল সাপোর্ট কার্ড ব্যবহার করুন।",
    ctaLabel: "Read /merchant-review",
    ctaHref: "/merchant-review",
  },
  {
    id: "km-onboarding-underwriting",
    category: "Onboarding & Underwriting",
    title: "Merchant Review, Supported Industries & Eligibility",
    bnTitle: "মার্চেন্ট রিভিউ, খাত ও যোগ্যতা",
    sources: [
      "src/app/merchant-review/page.tsx",
      "src/components/marketing/CircusPayHomepage.tsx",
      "src/lib/brand.ts",
    ],
    routes: ["/merchant-review", "/"],
    keywords: [
      "onboard",
      "onboarding",
      "merchant review",
      "underwriting",
      "apply",
      "eligible",
      "eligibility",
      "high-risk",
      "high risk",
      "industry",
      "industries", "which industries do you support", "supported industries",
      "cbd",
      "vape",
      "nutra",
      "adult",
      "gambling",
      "betting",
      "forex",
      "prop firm",
      "crypto",
      "documents",
      "kyc",
      "kyb",
      "guarantee",
      "approval",
    ],
    bnKeywords: [
      "অনবোর্ডিং",
      "মার্চেন্ট রিভিউ",
      "আন্ডাররাইটিং",
      "যোগ্যতা",
      "খাত",
      "ইন্ডাস্ট্রি",
      "হাই-রিস্ক",
      "নথি",
      "কাগজপত্র",
      "অনুমোদন",
      "নিশ্চয়তা",
    ],
    shortAnswer:
      "PayStrax reviews eligible high-risk businesses across six highlighted verticals (CBD & Vape, Nutra, Adult, Gambling & Betting, Forex & Prop Firms, Crypto & Digital Products) plus other complex models. Every inquiry requires business verification and underwriting—approval is never guaranteed.",
    bnShortAnswer:
      "PayStrax ছয়টি বিশেষায়িত খাত (CBD & Vape, Nutra, Adult, Gambling & Betting, Forex & Prop Firms, Crypto & Digital Products) এবং অন্যান্য জটিল ব্যবসার আবেদন পর্যালোচনা করে। প্রতিটি আবেদনে ব্যবসা যাচাই ও আন্ডাররাইটিং প্রয়োজন—অনুমোদনের নিশ্চয়তা দেওয়া হয় না।",
    content:
      "Merchant review begins in three steps: (1) describe your legal/trading name, website, products, sales channels, and target regions (Europe, North America, LATAM, Asia, Middle East, Africa); (2) prepare registration, ownership, applicable licensing, and fulfilment/refund policies; (3) review commercial terms before real provider onboarding. Highlighted verticals: CBD & Vape, Nutra & Supplements, Adult, Gambling & Betting, Forex & Prop Firms, and Crypto & Digital Products. Approval timelines and document checklists depend on vertical and jurisdiction; approval is never guaranteed and compliance is never bypassed.",
    bnContent:
      "মার্চেন্ট রিভিউ তিনটি ধাপে এগোয়: (১) ব্যবসার নাম, ওয়েবসাইট, পণ্য, বিক্রয় মাধ্যম ও গ্রাহকের বাজার (ইউরোপ, উত্তর আমেরিকা, লাতিন আমেরিকা, এশিয়া, মধ্যপ্রাচ্য, আফ্রিকা) জানান; (২) নিবন্ধন, মালিকানা, প্রযোজ্য লাইসেন্স এবং ডেলিভারি/রিফান্ড নীতি প্রস্তুত রাখুন; (৩) বাস্তব প্রোভাইডার যুক্ত হওয়ার আগে বাণিজ্যিক শর্ত পর্যালোচনা করুন। প্রধান ছয়টি খাত: CBD & Vape, Nutra & Supplements, Adult, Gambling & Betting, Forex & Prop Firms ও Crypto & Digital Products। অনুমোদন কখনোই নিশ্চিত নয় এবং কোনো কমপ্লায়েন্স বাদ দেওয়া হয় না।",
    nextStep: "Next: read the 4-step checklist at /merchant-review.",
    bnNextStep: "পরবর্তী ধাপ: ৪ ধাপের প্রস্তুতি তালিকা দেখতে /merchant-review পড়ুন।",
    ctaLabel: "Read /merchant-review",
    ctaHref: "/merchant-review",
  },
  {
    id: "km-fees-settlement",
    category: "Fees & Settlement",
    title: "Fees, Reserves & Payment Confirmation vs Settlement",
    bnTitle: "ফি, রিজার্ভ ও কনফার্মেশন বনাম সেটেলমেন্ট",
    sources: [
      "src/lib/brand.ts",
      "src/components/marketing/HeroPaymentCommercial.tsx",
      "src/components/marketing/CircusPayHomepage.tsx",
    ],
    routes: ["/merchant-review"],
    keywords: [
      "fee",
      "fees",
      "pricing",
      "rate",
      "percentage",
      "cost",
      "charge",
      "reserve",
      "rolling reserve",
      "settlement",
      "confirmation",
      "t+1",
      "t+2",
    ],
    bnKeywords: [
      "ফি",
      "চার্জ",
      "খরচ",
      "রেট",
      "শতাংশ",
      "রিজার্ভ",
      "সেটেলমেন্ট",
      "কনফার্মেশন",
    ],
    shortAnswer:
      "PayStrax does not publish flat fee rates, reserve percentages, or blanket settlement windows—those are confirmed during underwriting. Payment confirmation is also distinct from settlement, which follows separately under agreed merchant terms.",
    bnShortAnswer:
      "PayStrax নির্দিষ্ট ফ্ল্যাট ফি, রিজার্ভ হার বা একক সেটেলমেন্ট সময়সূচি প্রকাশ করে না—এগুলো আন্ডাররাইটিংয়ে নির্ধারিত হয়। পেমেন্ট কনফার্মেশন এবং সেটেলমেন্ট আলাদা; সেটেলমেন্ট সম্মত শর্ত অনুযায়ী পরে সম্পন্ন হয়।",
    content:
      "Processing fees, any applicable rolling reserve, and settlement schedules depend on your business profile, industry, ticket size, customer markets, and commercial terms agreed during underwriting. Payment confirmation means a payment is confirmed at checkout, whereas settlement follows separately under agreed merchant terms once a real provider is connected.",
    bnContent:
      "প্রসেসিং ফি, প্রযোজ্য রিজার্ভ এবং সেটেলমেন্ট সময়সূচি আপনার ব্যবসার ধরন, খাত, লেনদেনের আকার, বাজার ও আন্ডাররাইটিংয়ে সম্মত শর্তের ওপর নির্ভর করে। পেমেন্ট কনফার্মেশন এবং সেটেলমেন্ট দুটি আলাদা ধাপ—বাস্তব প্রোভাইডার যুক্ত হওয়ার পর সম্মত শর্ত অনুযায়ী সেটেলমেন্ট সম্পন্ন হয়।",
    nextStep: "Next: submit a merchant review inquiry on the homepage for tailored terms.",
    bnNextStep: "পরবর্তী ধাপ: আপনার ব্যবসার উপযোগী শর্ত জানতে হোমপেজে মার্চেন্ট রিভিউ আবেদন দিন।",
    ctaLabel: "Read /merchant-review",
    ctaHref: "/merchant-review",
  },
  {
    id: "km-payment-methods-integration",
    category: "Payment Methods & Integration",
    title: "Payment Methods for Review & Conceptual API Overview",
    bnTitle: "আলোচনাযোগ্য পেমেন্ট পদ্ধতি ও ধারণাগত এপিআই পরিচিতি",
    sources: [
      "src/lib/brand.ts",
      "src/components/marketing/CircusPayHomepage.tsx",
      "src/components/marketing/DeveloperWorkbench.tsx",
    ],
    routes: ["/#developers", "/merchant-review"],
    keywords: [
      "payment method",
      "methods",
      "card",
      "cards",
      "wallet",
      "bank transfer",
      "sepa",
      "local method",
      "api",
      "webhook",
      "developer",
      "integration",
      "integrate",
      "hmac",
      "countries",
      "regions",
      "currency",
    ],
    bnKeywords: [
      "পেমেন্ট পদ্ধতি",
      "কার্ড",
      "ওয়ালেট",
      "ব্যাংক ট্রান্সফার",
      "এপিআই",
      "ওয়েবহুক",
      "ইন্টিগ্রেশন",
      "ডেভেলপার",
      "দেশ",
      "অঞ্চল",
      "মুদ্রা",
    ],
    shortAnswer:
      "During underwriting you can discuss Cards, Digital wallets, Bank transfers, and Local methods across target regions, and inspect conceptual HTTPS JSON and webhook examples in #developers. Live API credentials and enabled methods are issued only after underwriting and provider onboarding.",
    bnShortAnswer:
      "আন্ডাররাইটিংয়ে কার্ড, ডিজিটাল ওয়ালেট, ব্যাংক ট্রান্সফার ও স্থানীয় পেমেন্ট পদ্ধতি নিয়ে আলোচনা করা যায় এবং #developers অংশে ধারণাগত HTTPS JSON ও ওয়েবহুক উদাহরণ দেখা যায়। লাইভ API কী ও চালু পদ্ধতি কেবল অনুমোদন ও প্রোভাইডার যুক্ত হওয়ার পরেই দেওয়া হয়।",
    content:
      "Published payment methods available to discuss during review include Cards, Digital wallets, Bank transfers, and Local methods across Europe, North America, LATAM, Asia, Middle East, and Africa, subject to entity underwriting. The #developers section shows conceptual HTTPS JSON checkout and signed webhook patterns only—live API endpoints, credentials, and webhooks remain disabled until underwriting approval and verified provider setup.",
    bnContent:
      "রিভিউ চলাকালীন কার্ড, ডিজিটাল ওয়ালেট, ব্যাংক ট্রান্সফার ও স্থানীয় পেমেন্ট পদ্ধতি নিয়ে আলোচনা করা যায় এবং ইউরোপ, উত্তর আমেরিকা, লাতিন আমেরিকা, এশিয়া, মধ্যপ্রাচ্য ও আফ্রিকার বাজার যাচাই করা হয়। #developers অংশে কেবল ধারণাগত HTTPS JSON ও ওয়েবহুক কাঠামো দেখানো আছে—লাইভ API এন্ডপয়েন্ট ও কী অনুমোদন এবং বাস্তব প্রোভাইডার যুক্ত হওয়ার পর প্রদান করা হয়।",
    nextStep: "Next: review #developers or prepare requirements at /merchant-review.",
    bnNextStep: "পরবর্তী ধাপ: #developers দেখুন অথবা /merchant-review-এ প্রয়োজনীয় তথ্য প্রস্তুত করুন।",
    ctaLabel: "Read /merchant-review",
    ctaHref: "/merchant-review",
  },
  {
    id: "km-privacy-support",
    category: "Support & Privacy",
    title: "Official Human Support & Information Handling",
    bnTitle: "অফিশিয়াল মানব সহায়তা ও তথ্য নিরাপত্তা",
    sources: [
      "src/app/privacy/page.tsx",
      "src/app/api/ai-advisor/route.ts",
      "src/components/admin/SupportSettings.tsx",
      "src/lib/brand.ts",
    ],
    routes: ["/privacy", "/login", "/merchant-review"],
    keywords: [
      "support",
      "human",
      "contact",
      "specialist",
      "phone",
      "call",
      "number",
      "telegram",
      "email",
      "team",
      "privacy",
      "data",
      "security",
      "safe",
    ],
    bnKeywords: [
      "সাপোর্ট",
      "সহায়তা",
      "যোগাযোগ",
      "ফোন",
      "কল",
      "নম্বর",
      "মানুষ",
      "টিম",
      "প্রাইভেসি",
      "নিরাপত্তা",
      "গোপনীয়তা",
    ],
    shortAnswer:
      "Contact the PayStrax team on Telegram using the support button. Verified merchants can also message operations in the dashboard. Email is used for account verification and password resets.",
    bnShortAnswer:
      "সাপোর্ট বাটন থেকে Telegram-এ PayStrax টিমের সঙ্গে যোগাযোগ করুন। যাচাইকৃত মার্চেন্টরা ড্যাশবোর্ড থেকেও অপারেশনস টিমকে বার্তা পাঠাতে পারেন। ইমেইল অ্যাকাউন্ট যাচাই ও পাসওয়ার্ড রিসেটের জন্য ব্যবহার হয়।",
    content:
      "The homepage assistant and dashboard point to PayStrax Telegram support. Verified merchants can sign in at /login and open a support ticket in Dashboard → Support. Keep card numbers, CVVs, IBANs, passwords, OTPs, reset tokens and API keys out of chat. See /privacy for data handling.",
    bnContent:
      "হোমপেজ অ্যাসিস্ট্যান্ট ও ড্যাশবোর্ডে PayStrax Telegram সাপোর্টের লিংক আছে। যাচাইকৃত মার্চেন্টরা /login-এ সাইন-ইন করে ড্যাশবোর্ডের Support-এ টিকিট খুলতে পারেন। চ্যাটে কার্ড নম্বর, CVV, IBAN, পাসওয়ার্ড, OTP, রিসেট লিংক বা API কী দেবেন না। তথ্য নিরাপত্তার বিস্তারিত /privacy পাতায় আছে।",
    nextStep: "Next: use the official support card below or review /privacy.",
    bnNextStep: "পরবর্তী ধাপ: নিচের অফিশিয়াল সাপোর্ট কার্ড ব্যবহার করুন অথবা /privacy দেখুন।",
    ctaLabel: "Read /privacy",
    ctaHref: "/privacy",
  },
];
