import { BRAND } from "@/config/brand";

export interface NavItem {
  label: string;
  href: string;
  desc: string;
  badge?: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Products",
    items: [
      {
        label: "Merchant Accounts",
        href: "/products/merchant-accounts/",
        desc: "Setup shaped around your business and markets.",
      },
      {
        label: "Payment Gateway",
        href: "/products/payment-gateway/",
        desc: "Integration, transaction tracking and notifications.",
      },
      {
        label: "Checkout Studio",
        href: "/features/checkout/",
        desc: "A checkout that feels like your brand.",
      },
      {
        label: "Crypto Payouts",
        href: "/features/payouts/",
        desc: "Payout workflows across enabled networks.",
      },
      {
        label: "KYC Management",
        href: "/products/kyc-management/",
        desc: "Structured business & document onboarding.",
      },
      {
        label: "Company Setup",
        href: "/products/company-setup/",
        desc: "Company formation alongside your payment setup.",
      },
      {
        label: "All business features",
        href: "/features/",
        desc: "Explore the full platform suite.",
      },
    ],
  },
  {
    label: "Infrastructure",
    items: [
      {
        label: "Dedicated processing",
        href: "/infrastructure/dedicated-processing/",
        desc: "One considered infrastructure foundation.",
      },
      {
        label: "Private network",
        href: "/solutions/private-network/",
        desc: "Connected provider and channel routing.",
      },
      {
        label: "My clusters",
        href: "/infrastructure/clusters/",
        desc: "Dedicated cluster management.",
        badge: "Soon",
      },
      {
        label: "Invoicing",
        href: "/infrastructure/invoicing/",
        desc: "Structured billing and invoice workflows.",
        badge: "Soon",
      },
      {
        label: "API & integrations",
        href: "/developers/",
        desc: "Developer guides and store integrations.",
      },
    ],
  },
  {
    label: "Solutions",
    items: [
      {
        label: "All payment solutions",
        href: "/solutions/",
        desc: "Overview of supported payment workflows.",
      },
      {
        label: "Payment methods",
        href: "/payment-methods/",
        desc: "Cards, wallets, bank transfers and crypto.",
      },
      {
        label: "Tap to Pay",
        href: "/solutions/tap-to-pay/",
        desc: "Phone-based contactless in-person payments.",
      },
      {
        label: "Payment links",
        href: "/solutions/payment-links/",
        desc: "Shareable links for fast collection.",
      },
      {
        label: "Bank transfers",
        href: "/solutions/bank-transfers/",
        desc: "SEPA and local bank transfer rails.",
      },
    ],
  },
  {
    label: "Industries",
    items: [
      {
        label: "CBD & Vape",
        href: "/industries/cbd-vape/",
        desc: "Tailored payment setups for regulated retail.",
      },
      {
        label: "Nutra & Supplements",
        href: "/industries/supplements/",
        desc: "Subscription and one-time checkout flows.",
      },
      {
        label: "Adult",
        href: "/industries/adult/",
        desc: "Discreet, resilient processing setups.",
      },
      {
        label: "Gambling & Betting",
        href: "/industries/gaming/",
        desc: "Fast deposits and multi-method support.",
      },
      {
        label: "Forex & Prop Firms",
        href: "/industries/forex/",
        desc: "Global client funding and payouts.",
      },
      {
        label: "Crypto & Digital Products",
        href: "/industries/digital-products/",
        desc: "Digital goods and crypto-enabled flows.",
      },
      {
        label: "All industries",
        href: "/industries/",
        desc: "Explore all supported verticals.",
      },
    ],
  },
  {
    label: "Resources",
    items: [
      {
        label: "API Documentation",
        href: "/docs/en/",
        desc: "Guides, endpoints and webhook specs.",
      },
      {
        label: "Service status",
        href: "/status/?lang=en",
        desc: "Archived endpoint status snapshot.",
      },
      {
        label: "Journal",
        href: "/blog/",
        desc: "Perspectives on checkout and engineering.",
      },
      {
        label: "Guides & resources",
        href: "/resources/",
        desc: "Launch checklists and payment guides.",
      },
      {
        label: "Integrations",
        href: "/integrations/",
        desc: "Connect your storefront and backend.",
      },
      {
        label: "FAQ",
        href: "/faq/",
        desc: "Common onboarding and setup questions.",
      },
      {
        label: `About ${BRAND.name}`,
        href: "/about/",
        desc: "Company background and operator details.",
      },
    ],
  },
];

export const PAYMENT_LOGOS = [
  { src: "/artwork/reference-v2/visa.svg", alt: "Visa", width: 72, height: 28 },
  { src: "/artwork/reference-v2/mastercard.svg", alt: "Mastercard", width: 72, height: 28 },
  { src: "/artwork/reference-v2/applepay.svg", alt: "Apple Pay", width: 72, height: 28 },
  { src: "/artwork/reference-v2/googlepay.svg", alt: "Google Pay", width: 72, height: 28 },
];

export const CRYPTO_LOGOS = [
  { src: "/artwork/reference-v2/bitcoin.svg", alt: "Bitcoin" },
  { src: "/artwork/reference-v2/ethereum.svg", alt: "Ethereum" },
  { src: "/artwork/reference-v2/tether.svg", alt: "Tether" },
  { src: "/artwork/reference-v2/solana.svg", alt: "Solana" },
];

export const ECOSYSTEM_PRODUCTS = [
  {
    href: "/products/merchant-accounts/",
    img: "/design/preview/product-accounts-800.webp",
    img480: "/design/preview/product-accounts-480.webp",
    alt: "Illustration of Merchant Accounts",
    title: "Merchant Accounts",
    description:
      "A payment setup shaped around your business, markets and processing needs.",
    tag: "Core Account",
  },
  {
    href: "/products/payment-gateway/",
    img: "/design/preview/product-gateway-800.webp",
    img480: "/design/preview/product-gateway-480.webp",
    alt: "Illustration of Payment Gateway",
    title: "Payment Gateway",
    description:
      "Bring your payment integration, transaction tracking and notifications together.",
    tag: "Integration",
  },
  {
    href: "/features/checkout/",
    img: "/design/preview/product-checkout-800.webp",
    img480: "/design/preview/product-checkout-480.webp",
    alt: "Illustration of Checkout Studio",
    title: "Checkout Studio",
    description:
      "Create a checkout that feels like your brand, across payment methods.",
    tag: "Experience",
  },
  {
    href: "/features/payouts/",
    img: "/design/preview/product-crypto-800.webp",
    img480: "/design/preview/product-crypto-480.webp",
    alt: "Illustration of Crypto Payouts",
    title: "Crypto Payouts",
    description:
      "Manage your payout workflow with the currencies and networks enabled for your account.",
    tag: "Settlement",
  },
  {
    href: "/products/kyc-management/",
    img: "/design/preview/product-kyc-800.webp",
    img480: "/design/preview/product-kyc-480.webp",
    alt: "Illustration of KYC Management",
    title: "KYC Management",
    description:
      "A clear path from business information to document review and onboarding.",
    tag: "Onboarding",
  },
  {
    href: "/products/company-setup/",
    img: "/design/preview/product-company-800.webp",
    img480: "/design/preview/product-company-480.webp",
    alt: "Illustration of Company Setup",
    title: "Company Setup",
    description:
      "Discuss company formation requirements alongside your payment setup.",
    tag: "Formation",
  },
];

export const INDUSTRIES = [
  {
    href: "/industries/cbd-vape/",
    img: "/design/preview/cbd-800.webp",
    title: "CBD & Vape",
    note: "Regulated commerce",
  },
  {
    href: "/industries/supplements/",
    img: "/design/preview/supplements-800.webp",
    title: "Nutra & Supplements",
    note: "Direct-to-consumer",
  },
  {
    href: "/industries/adult/",
    img: "/design/preview/adult-800.webp",
    title: "Adult",
    note: "Digital & subscription",
  },
  {
    href: "/industries/gaming/",
    img: "/design/preview/gaming-800.webp",
    title: "Gambling & Betting",
    note: "High-concurrency",
  },
  {
    href: "/industries/forex/",
    img: "/design/preview/forex-800.webp",
    title: "Forex & Prop Firms",
    note: "Global funding",
  },
  {
    href: "/industries/digital-products/",
    img: "/design/preview/crypto-800.webp",
    title: "Crypto & Digital Products",
    note: "Digital assets",
  },
];

export const REGIONS = [
  "Europe",
  "North America",
  "LATAM",
  "Asia",
  "Africa",
  "Middle East",
];

export const ONBOARDING_STEPS = [
  {
    index: "01",
    title: "Apply",
    description: "Tell us about your business and payment needs.",
  },
  {
    index: "02",
    title: "KYC",
    description: "Complete your business and document review.",
  },
  {
    index: "03",
    title: "Get set up",
    description: "Agree your terms and configure your integration.",
  },
  {
    index: "04",
    title: "Start processing",
    description: "Launch your payment experience with our team.",
  },
];

export const JOURNAL_STORIES = [
  {
    href: "/blog/a-clearer-checkout/",
    img: "/design/paystracks/journal-checkout-800.webp",
    category: "CHECKOUT",
    title: "The details that make a better checkout.",
  },
  {
    href: "/blog/payment-webhooks-explained/",
    img: "/design/paystracks/journal-webhooks-800.webp",
    category: "ENGINEERING",
    title: "Keep your store in the loop.",
  },
  {
    href: "/blog/store-integration-launch-checklist/",
    img: "/design/paystracks/journal-launch-800.webp",
    category: "GUIDES",
    title: "A thoughtful path to launch.",
  },
];

export const FOOTER_COLUMNS = [
  {
    heading: "Products",
    links: [
      { label: "Merchant Accounts", href: "/products/merchant-accounts/" },
      { label: "Payment Gateway", href: "/products/payment-gateway/" },
      { label: "Checkout Studio", href: "/features/checkout/" },
      { label: "Crypto Payouts", href: "/features/payouts/" },
      { label: "KYC Management", href: "/products/kyc-management/" },
      { label: "Company Setup", href: "/products/company-setup/" },
    ],
  },
  {
    heading: "Infrastructure",
    links: [
      { label: "Dedicated processing", href: "/infrastructure/dedicated-processing/" },
      { label: "Private network", href: "/solutions/private-network/" },
      { label: "My clusters · Soon", href: "/infrastructure/clusters/" },
      { label: "Invoicing · Soon", href: "/infrastructure/invoicing/" },
      { label: "Payment methods", href: "/payment-methods/" },
      { label: "API Documentation", href: "/docs/" },
    ],
  },
  {
    heading: "Industries",
    links: [
      { label: "CBD & Vape", href: "/industries/cbd-vape/" },
      { label: "Nutra & Supplements", href: "/industries/supplements/" },
      { label: "Adult", href: "/industries/adult/" },
      { label: "Gambling & Betting", href: "/industries/gaming/" },
      { label: "Forex & Prop Firms", href: "/industries/forex/" },
      { label: "Crypto & Digital Products", href: "/industries/digital-products/" },
    ],
  },
  {
    heading: "Resources",
    links: [
      { label: "API Documentation", href: "/docs/en/" },
      { label: "Service status", href: "/status/?lang=en" },
      { label: "Journal", href: "/blog/" },
      { label: "Integrations", href: "/integrations/" },
      { label: "Support", href: "/app/support/" },
      { label: "FAQ", href: "/faq/" },
      { label: "Pricing", href: "/pricing/" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About us", href: "/about/" },
      { label: "Contact", href: "/contact/" },
      { label: "Privacy", href: "/privacy/" },
      { label: "Terms", href: "/terms/" },
      { label: "Legal", href: "/legal/" },
    ],
  },
];
