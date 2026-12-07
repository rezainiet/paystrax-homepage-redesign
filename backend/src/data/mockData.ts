export type TxStatus = "Settled" | "Pending" | "Failed" | "Refunded";
export type PaymentMethodName = "Card" | "Apple Pay" | "Google Pay" | "SEPA" | "USDT (TRC-20)";

export interface Transaction {
  id: string;
  orderRef: string;
  customerName: string;
  customerEmail: string;
  country: string;
  countryCode: string;
  amount: number;
  fee: number;
  net: number;
  currency: "EUR";
  method: PaymentMethodName;
  methodDetail: string;
  status: TxStatus;
  date: string;
  time: string;
  threeDs: "Authenticated (v2.2)" | "Frictionless" | "N/A";
  channel: "Checkout Studio" | "WooCommerce" | "REST API" | "POS Terminal" | "Invoice";
}

export interface Customer {
  id: string;
  name: string;
  company: string;
  email: string;
  country: string;
  countryCode: string;
  orders: number;
  ltv: number;
  avgOrder: number;
  preferredMethod: PaymentMethodName;
  status: "Active" | "At Risk" | "New";
  lastPayment: string;
  createdAt: string;
}

export interface Invoice {
  id: string;
  number: string;
  customerName: string;
  customerEmail: string;
  amount: number;
  issued: string;
  due: string;
  status: "Paid" | "Pending" | "Overdue" | "Draft";
  description: string;
}

export interface Subscription {
  id: string;
  customerName: string;
  customerEmail: string;
  plan: string;
  interval: "Monthly" | "Quarterly" | "Annual";
  amount: number;
  nextPayment: string;
  status: "Active" | "Past due" | "Paused" | "Canceled";
  method: PaymentMethodName;
}

export interface SepaTransfer {
  id: string;
  reference: string;
  counterparty: string;
  ibanMasked: string;
  amount: number;
  date: string;
  direction: "Incoming" | "Withdrawal";
  status: "Completed" | "In transit" | "Pending";
}

export interface CryptoOperation {
  id: string;
  operation: "Auto-settlement" | "EUR -> USDT Conversion" | "TRC-20 Withdrawal" | "POS Activation Fee";
  asset: "USDT";
  network: "Tron (TRC-20)";
  amountUsdt: number;
  eurEquivalent: number;
  txHash: string;
  status: "Confirmed" | "Processing";
  date: string;
}

export interface PaymentMethodItem {
  id: string;
  name: string;
  currencies: string;
  region: "Global" | "Western Europe" | "Central Europe" | "Southern Europe";
  active: boolean;
  settlementSpeed: string;
  feeSummary: string;
}

export interface ReferralEntry {
  id: string;
  merchant: string;
  joined: string;
  status: "Active" | "Onboarding";
  volumeCollected: number;
  commission: number;
  bonus: number;
}

export interface LaunchDestination {
  code: string;
  country: string;
  structure: string;
  summary: string;
  priceLabel: string;
  priceCaption: string;
  recurringNote?: string;
  timeline: string;
  bankPartner: string;
  guaranteedBank: boolean;
  highlights: string[];
}

export const MERCHANT_ACCOUNTS = [
  {
    id: "merch_an_fr",
    name: "Atelier Nordique SAS",
    initials: "AN",
    role: "Primary Merchant · FR",
    email: "finance@atelier-nordique.example",
    currency: "EUR" as const,
    status: "Sandbox + Integration Active",
  },
  {
    id: "merch_an_uk",
    name: "Nordique Commerce Ltd",
    initials: "NC",
    role: "Linked Entity · UK",
    email: "ops@nordique-uk.example",
    currency: "EUR" as const,
    status: "KYB Approved",
  },
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: "notif_1",
    title: "SEPA payout settled",
    body: "€12,450.00 arrived at FR76 •••• 9104 (Ref CP-WD-8841).",
    time: "18m ago",
    unread: true,
    tone: "success" as const,
  },
  {
    id: "notif_2",
    title: "Checkout Studio draft saved",
    body: "Revision 4 of 'Atelier Minimal EUR' is ready to publish.",
    time: "2h ago",
    unread: true,
    tone: "brand" as const,
  },
  {
    id: "notif_3",
    title: "Webhook endpoint latency alert",
    body: "https://api.atelier-nordique.example/webhooks responded in 1,420ms.",
    time: "Yesterday",
    unread: false,
    tone: "warning" as const,
  },
];

export const TRANSACTIONS: Transaction[] = [
  {
    id: "txn_94f81a2c",
    orderRef: "ORD-2026-4819",
    customerName: "Camille Laurent",
    customerEmail: "c.laurent@maison-vermeil.example",
    country: "France",
    countryCode: "FR",
    amount: 1480.0,
    fee: 44.4,
    net: 1435.6,
    currency: "EUR",
    method: "Card",
    methodDetail: "Visa •••• 4242",
    status: "Settled",
    date: "2026-12-03",
    time: "16:42 CET",
    threeDs: "Authenticated (v2.2)",
    channel: "Checkout Studio",
  },
  {
    id: "txn_94f81a19",
    orderRef: "ORD-2026-4818",
    customerName: "Hendrik van Dijk",
    customerEmail: "hendrik@vanderberg-studio.example",
    country: "Netherlands",
    countryCode: "NL",
    amount: 640.5,
    fee: 19.22,
    net: 621.28,
    currency: "EUR",
    method: "Apple Pay",
    methodDetail: "Mastercard •••• 8810",
    status: "Settled",
    date: "2026-12-03",
    time: "15:18 CET",
    threeDs: "Frictionless",
    channel: "WooCommerce",
  },
  {
    id: "txn_94f819e4",
    orderRef: "ORD-2026-4817",
    customerName: "Lukas Meyer",
    customerEmail: "l.meyer@alpenwerk.example",
    country: "Germany",
    countryCode: "DE",
    amount: 2950.0,
    fee: 59.0,
    net: 2891.0,
    currency: "EUR",
    method: "SEPA",
    methodDetail: "DE89 •••• 3012",
    status: "Pending",
    date: "2026-12-03",
    time: "13:55 CET",
    threeDs: "N/A",
    channel: "Invoice",
  },
  {
    id: "txn_94f819b0",
    orderRef: "ORD-2026-4816",
    customerName: "Sofia Rossi",
    customerEmail: "sofia@atelier-brera.example",
    country: "Italy",
    countryCode: "IT",
    amount: 429.0,
    fee: 12.87,
    net: 416.13,
    currency: "EUR",
    method: "Google Pay",
    methodDetail: "Visa •••• 1904",
    status: "Settled",
    date: "2026-12-03",
    time: "11:24 CET",
    threeDs: "Frictionless",
    channel: "Checkout Studio",
  },
  {
    id: "txn_94f8197d",
    orderRef: "ORD-2026-4815",
    customerName: "Mateo Navarro",
    customerEmail: "m.navarro@solaris-bcn.example",
    country: "Spain",
    countryCode: "ES",
    amount: 1120.0,
    fee: 16.8,
    net: 1103.2,
    currency: "EUR",
    method: "USDT (TRC-20)",
    methodDetail: "TX8f...91eB",
    status: "Settled",
    date: "2026-12-02",
    time: "19:08 CET",
    threeDs: "N/A",
    channel: "REST API",
  },
  {
    id: "txn_94f8193a",
    orderRef: "ORD-2026-4814",
    customerName: "Claire Moreau",
    customerEmail: "claire@galerie-rivoli.example",
    country: "France",
    countryCode: "FR",
    amount: 315.0,
    fee: 0.0,
    net: 0.0,
    currency: "EUR",
    method: "Card",
    methodDetail: "Amex •••• 3001",
    status: "Failed",
    date: "2026-12-02",
    time: "17:40 CET",
    threeDs: "Authenticated (v2.2)",
    channel: "WooCommerce",
  },
  {
    id: "txn_94f818f1",
    orderRef: "ORD-2026-4813",
    customerName: "Jonas Lindholm",
    customerEmail: "jonas@krono-nord.example",
    country: "Sweden",
    countryCode: "SE",
    amount: 890.0,
    fee: 26.7,
    net: 863.3,
    currency: "EUR",
    method: "Card",
    methodDetail: "Mastercard •••• 5521",
    status: "Settled",
    date: "2026-12-02",
    time: "14:12 CET",
    threeDs: "Authenticated (v2.2)",
    channel: "REST API",
  },
  {
    id: "txn_94f818c2",
    orderRef: "ORD-2026-4812",
    customerName: "Elena Kowalski",
    customerEmail: "elena@visla-design.example",
    country: "Poland",
    countryCode: "PL",
    amount: 195.0,
    fee: 5.85,
    net: 189.15,
    currency: "EUR",
    method: "Apple Pay",
    methodDetail: "Visa •••• 7742",
    status: "Refunded",
    date: "2026-12-01",
    time: "18:04 CET",
    threeDs: "Frictionless",
    channel: "POS Terminal",
  },
  {
    id: "txn_94f8188e",
    orderRef: "ORD-2026-4811",
    customerName: "Marc-Antoine Weber",
    customerEmail: "ma.weber@helvetia-trade.example",
    country: "Switzerland",
    countryCode: "CH",
    amount: 3420.0,
    fee: 102.6,
    net: 3317.4,
    currency: "EUR",
    method: "Card",
    methodDetail: "Visa •••• 6190",
    status: "Settled",
    date: "2026-12-01",
    time: "10:36 CET",
    threeDs: "Authenticated (v2.2)",
    channel: "Invoice",
  },
  {
    id: "txn_94f81850",
    orderRef: "ORD-2026-4810",
    customerName: "Nadia Benali",
    customerEmail: "nadia@meridian-paris.example",
    country: "Belgium",
    countryCode: "BE",
    amount: 760.0,
    fee: 22.8,
    net: 737.2,
    currency: "EUR",
    method: "Google Pay",
    methodDetail: "Mastercard •••• 4409",
    status: "Settled",
    date: "2026-11-30",
    time: "16:22 CET",
    threeDs: "Frictionless",
    channel: "Checkout Studio",
  },
];

export const CUSTOMERS: Customer[] = [
  {
    id: "cus_01J9A1",
    name: "Camille Laurent",
    company: "Maison Vermeil SARL",
    email: "c.laurent@maison-vermeil.example",
    country: "France",
    countryCode: "FR",
    orders: 14,
    ltv: 18420.0,
    avgOrder: 1315.71,
    preferredMethod: "Card",
    status: "Active",
    lastPayment: "2026-12-03",
    createdAt: "2026-03-14",
  },
  {
    id: "cus_01J9A2",
    name: "Marc-Antoine Weber",
    company: "Helvetia Trade AG",
    email: "ma.weber@helvetia-trade.example",
    country: "Switzerland",
    countryCode: "CH",
    orders: 9,
    ltv: 24890.0,
    avgOrder: 2765.56,
    preferredMethod: "Card",
    status: "Active",
    lastPayment: "2026-12-01",
    createdAt: "2026-04-22",
  },
  {
    id: "cus_01J9A3",
    name: "Hendrik van Dijk",
    company: "Van der Berg Studio BV",
    email: "hendrik@vanderberg-studio.example",
    country: "Netherlands",
    countryCode: "NL",
    orders: 11,
    ltv: 8940.5,
    avgOrder: 812.77,
    preferredMethod: "Apple Pay",
    status: "Active",
    lastPayment: "2026-12-03",
    createdAt: "2026-05-09",
  },
  {
    id: "cus_01J9A4",
    name: "Lukas Meyer",
    company: "Alpenwerk GmbH",
    email: "l.meyer@alpenwerk.example",
    country: "Germany",
    countryCode: "DE",
    orders: 7,
    ltv: 15240.0,
    avgOrder: 2177.14,
    preferredMethod: "SEPA",
    status: "Active",
    lastPayment: "2026-12-03",
    createdAt: "2026-06-02",
  },
  {
    id: "cus_01J9A5",
    name: "Sofia Rossi",
    company: "Atelier Brera Srl",
    email: "sofia@atelier-brera.example",
    country: "Italy",
    countryCode: "IT",
    orders: 6,
    ltv: 3820.0,
    avgOrder: 636.67,
    preferredMethod: "Google Pay",
    status: "Active",
    lastPayment: "2026-12-03",
    createdAt: "2026-07-19",
  },
  {
    id: "cus_01J9A6",
    name: "Mateo Navarro",
    company: "Solaris BCN SL",
    email: "m.navarro@solaris-bcn.example",
    country: "Spain",
    countryCode: "ES",
    orders: 5,
    ltv: 6180.0,
    avgOrder: 1236.0,
    preferredMethod: "USDT (TRC-20)",
    status: "Active",
    lastPayment: "2026-12-02",
    createdAt: "2026-08-11",
  },
  {
    id: "cus_01J9A7",
    name: "Claire Moreau",
    company: "Galerie Rivoli SAS",
    email: "claire@galerie-rivoli.example",
    country: "France",
    countryCode: "FR",
    orders: 3,
    ltv: 1490.0,
    avgOrder: 496.67,
    preferredMethod: "Card",
    status: "At Risk",
    lastPayment: "2026-11-18",
    createdAt: "2026-09-25",
  },
  {
    id: "cus_01J9A8",
    name: "Jonas Lindholm",
    company: "Krono Nord AB",
    email: "jonas@krono-nord.example",
    country: "Sweden",
    countryCode: "SE",
    orders: 2,
    ltv: 1780.0,
    avgOrder: 890.0,
    preferredMethod: "Card",
    status: "New",
    lastPayment: "2026-12-02",
    createdAt: "2026-11-12",
  },
];

export const TREND_SERIES: Record<
  string,
  Array<{ label: string; revenue: number; transactions: number; approval: number }>
> = {
  "7d": [
    { label: "Nov 27", revenue: 6420, transactions: 14, approval: 94.2 },
    { label: "Nov 28", revenue: 8190, transactions: 19, approval: 95.8 },
    { label: "Nov 29", revenue: 7310, transactions: 16, approval: 93.5 },
    { label: "Nov 30", revenue: 9480, transactions: 22, approval: 96.4 },
    { label: "Dec 01", revenue: 11240, transactions: 25, approval: 97.1 },
    { label: "Dec 02", revenue: 8960, transactions: 20, approval: 94.9 },
    { label: "Dec 03", revenue: 12680, transactions: 28, approval: 96.8 },
  ],
  "30d": [
    { label: "Wk 1", revenue: 38400, transactions: 84, approval: 94.8 },
    { label: "Wk 2", revenue: 44120, transactions: 96, approval: 95.4 },
    { label: "Wk 3", revenue: 49850, transactions: 108, approval: 96.1 },
    { label: "Wk 4", revenue: 58280, transactions: 129, approval: 96.5 },
  ],
  "90d": [
    { label: "Sep", revenue: 118400, transactions: 262, approval: 94.4 },
    { label: "Oct", revenue: 142900, transactions: 318, approval: 95.6 },
    { label: "Nov", revenue: 168250, transactions: 371, approval: 96.1 },
    { label: "Dec", revenue: 190650, transactions: 417, approval: 96.5 },
  ],
  "12m": [
    { label: "Jun", revenue: 74200, transactions: 168, approval: 93.1 },
    { label: "Jul", revenue: 88900, transactions: 194, approval: 93.8 },
    { label: "Aug", revenue: 96400, transactions: 215, approval: 94.2 },
    { label: "Sep", revenue: 118400, transactions: 262, approval: 94.4 },
    { label: "Oct", revenue: 142900, transactions: 318, approval: 95.6 },
    { label: "Nov", revenue: 168250, transactions: 371, approval: 96.1 },
    { label: "Dec", revenue: 190650, transactions: 417, approval: 96.5 },
  ],
};

export const PAYMENT_BREAKDOWN = [
  { name: "Card payments", amount: 34820, share: 54.2, color: "#0F4C5C", approval: 96.2 },
  { name: "Apple Pay", amount: 12980, share: 20.2, color: "#2D7A8C", approval: 98.4 },
  { name: "SEPA Transfer", amount: 8140, share: 12.7, color: "#0D7A52", approval: 99.1 },
  { name: "Google Pay", amount: 4620, share: 7.2, color: "#636971", approval: 97.6 },
  { name: "USDT (TRC-20)", amount: 3720, share: 5.7, color: "#A14B08", approval: 100.0 },
];

export const COUNTRY_BREAKDOWN = [
  { code: "FR", country: "France", customers: 58, volume: 26420, share: 41 },
  { code: "DE", country: "Germany", customers: 31, volume: 14180, share: 22 },
  { code: "NL", country: "Netherlands", customers: 22, volume: 9640, share: 15 },
  { code: "CH", country: "Switzerland", customers: 14, volume: 7720, share: 12 },
  { code: "ES", country: "Spain", customers: 12, volume: 6320, share: 10 },
];

export const PAYMENT_METHODS_CATALOG: PaymentMethodItem[] = [
  { id: "cards", name: "Card payments", currencies: "EUR · USD · GBP · CHF", region: "Global", active: true, settlementSpeed: "T+2 business days", feeSummary: "2.4% + €0.25" },
  { id: "apple-pay", name: "Apple Pay", currencies: "Multiple currencies", region: "Global", active: true, settlementSpeed: "T+2 business days", feeSummary: "2.4% + €0.25" },
  { id: "google-pay", name: "Google Pay", currencies: "Multiple currencies", region: "Global", active: true, settlementSpeed: "T+2 business days", feeSummary: "2.4% + €0.25" },
  { id: "ideal", name: "iDEAL", currencies: "EUR", region: "Western Europe", active: false, settlementSpeed: "T+1 business day", feeSummary: "€0.35 flat" },
  { id: "bancontact", name: "Bancontact", currencies: "EUR", region: "Western Europe", active: false, settlementSpeed: "T+1 business day", feeSummary: "1.4% + €0.25" },
  { id: "blik", name: "BLIK", currencies: "PLN", region: "Central Europe", active: false, settlementSpeed: "T+1 business day", feeSummary: "1.6% + €0.20" },
  { id: "p24", name: "Przelewy24", currencies: "PLN · EUR", region: "Central Europe", active: false, settlementSpeed: "T+2 business days", feeSummary: "1.9% + €0.25" },
  { id: "eps", name: "EPS", currencies: "EUR", region: "Central Europe", active: false, settlementSpeed: "T+1 business day", feeSummary: "1.5% + €0.25" },
  { id: "twint", name: "TWINT", currencies: "CHF", region: "Central Europe", active: false, settlementSpeed: "T+2 business days", feeSummary: "1.9% + CHF 0.25" },
  { id: "sepa", name: "SEPA Direct Debit", currencies: "EUR", region: "Western Europe", active: false, settlementSpeed: "T+3 business days", feeSummary: "0.8% (cap €5.00)" },
  { id: "klarna", name: "Klarna", currencies: "EUR · GBP · SEK", region: "Western Europe", active: false, settlementSpeed: "T+3 business days", feeSummary: "3.2% + €0.35" },
  { id: "giropay", name: "Giropay", currencies: "EUR", region: "Central Europe", active: false, settlementSpeed: "T+1 business day", feeSummary: "1.4% + €0.25" },
  { id: "multibanco", name: "Multibanco", currencies: "EUR", region: "Southern Europe", active: false, settlementSpeed: "T+2 business days", feeSummary: "1.5% + €0.25" },
  { id: "satispay", name: "Satispay", currencies: "EUR", region: "Southern Europe", active: false, settlementSpeed: "T+1 business day", feeSummary: "1.0% + €0.20" },
  { id: "mbway", name: "MB WAY", currencies: "EUR", region: "Southern Europe", active: false, settlementSpeed: "T+1 business day", feeSummary: "1.3% + €0.20" },
  { id: "sofort", name: "Sofort", currencies: "EUR · CHF", region: "Central Europe", active: false, settlementSpeed: "T+2 business days", feeSummary: "1.4% + €0.25" },
];

export const INITIAL_INVOICES: Invoice[] = [
  { id: "inv_1", number: "INV-2026-0142", customerName: "Helvetia Trade AG", customerEmail: "ma.weber@helvetia-trade.example", amount: 3420.0, issued: "2026-11-24", due: "2026-12-08", status: "Paid", description: "Q4 Wholesale Settlement Batch" },
  { id: "inv_2", number: "INV-2026-0143", customerName: "Alpenwerk GmbH", customerEmail: "l.meyer@alpenwerk.example", amount: 2950.0, issued: "2026-11-28", due: "2026-12-12", status: "Pending", description: "Annual Platform Integration Retainer" },
  { id: "inv_3", number: "INV-2026-0139", customerName: "Galerie Rivoli SAS", customerEmail: "claire@galerie-rivoli.example", amount: 1180.0, issued: "2026-11-05", due: "2026-11-20", status: "Overdue", description: "Bespoke Checkout Theme License" },
  { id: "inv_4", number: "INV-2026-0144", customerName: "Maison Vermeil SARL", customerEmail: "c.laurent@maison-vermeil.example", amount: 1640.0, issued: "2026-12-02", due: "2026-12-16", status: "Draft", description: "December Fulfillment & Merchandising" },
  { id: "inv_5", number: "INV-2026-0141", customerName: "Van der Berg Studio BV", customerEmail: "hendrik@vanderberg-studio.example", amount: 2150.0, issued: "2026-11-19", due: "2026-12-03", status: "Paid", description: "European Storefront Expansion" },
];

export const INITIAL_SUBSCRIPTIONS: Subscription[] = [
  { id: "sub_01", customerName: "Maison Vermeil SARL", customerEmail: "c.laurent@maison-vermeil.example", plan: "Enterprise Gateway", interval: "Monthly", amount: 490.0, nextPayment: "2027-01-01", status: "Active", method: "Card" },
  { id: "sub_02", customerName: "Helvetia Trade AG", customerEmail: "ma.weber@helvetia-trade.example", plan: "Multi-Entity Treasury", interval: "Monthly", amount: 790.0, nextPayment: "2027-01-04", status: "Active", method: "SEPA" },
  { id: "sub_03", customerName: "Van der Berg Studio BV", customerEmail: "hendrik@vanderberg-studio.example", plan: "Growth Commerce", interval: "Monthly", amount: 249.0, nextPayment: "2026-12-19", status: "Active", method: "Apple Pay" },
  { id: "sub_04", customerName: "Solaris BCN SL", customerEmail: "m.navarro@solaris-bcn.example", plan: "Growth Commerce", interval: "Monthly", amount: 249.0, nextPayment: "2026-12-22", status: "Active", method: "Card" },
  { id: "sub_05", customerName: "Galerie Rivoli SAS", customerEmail: "claire@galerie-rivoli.example", plan: "Starter Checkout", interval: "Monthly", amount: 99.0, nextPayment: "2026-12-05", status: "Past due", method: "Card" },
];

export const MRR_HISTORY = [
  { month: "Jul", mrr: 1120 },
  { month: "Aug", mrr: 1290 },
  { month: "Sep", mrr: 1480 },
  { month: "Oct", mrr: 1628 },
  { month: "Nov", mrr: 1778 },
  { month: "Dec", mrr: 1877 },
];

export const SEPA_TRANSFERS: SepaTransfer[] = [
  { id: "sep_1", reference: "CP-IN-2026-882", counterparty: "Alpenwerk GmbH", ibanMasked: "DE89 •••• 3012", amount: 2950.0, date: "2026-12-03", direction: "Incoming", status: "Pending" },
  { id: "sep_2", reference: "CP-IN-2026-879", counterparty: "Helvetia Trade AG", ibanMasked: "CH93 •••• 4418", amount: 6840.0, date: "2026-12-01", direction: "Incoming", status: "Completed" },
  { id: "sep_3", reference: "CP-WD-2026-410", counterparty: "Atelier Nordique Treasury", ibanMasked: "FR76 •••• 9104", amount: 12450.0, date: "2026-12-02", direction: "Withdrawal", status: "Completed" },
  { id: "sep_4", reference: "CP-WD-2026-409", counterparty: "Atelier Nordique Treasury", ibanMasked: "FR76 •••• 9104", amount: 4200.0, date: "2026-12-03", direction: "Withdrawal", status: "In transit" },
];

export const CRYPTO_OPERATIONS: CryptoOperation[] = [
  { id: "cry_1", operation: "Auto-settlement", asset: "USDT", network: "Tron (TRC-20)", amountUsdt: 1185.4, eurEquivalent: 1103.2, txHash: "0x9b4f...2e11", status: "Confirmed", date: "2026-12-02 19:11 CET" },
  { id: "cry_2", operation: "EUR -> USDT Conversion", asset: "USDT", network: "Tron (TRC-20)", amountUsdt: 5370.0, eurEquivalent: 5000.0, txHash: "0x4c1a...8a09", status: "Confirmed", date: "2026-11-29 14:05 CET" },
  { id: "cry_3", operation: "POS Activation Fee", asset: "USDT", network: "Tron (TRC-20)", amountUsdt: 161.1, eurEquivalent: 150.0, txHash: "0x7e2d...5c80", status: "Confirmed", date: "2026-11-25 11:32 CET" },
  { id: "cry_4", operation: "TRC-20 Withdrawal", asset: "USDT", network: "Tron (TRC-20)", amountUsdt: 2500.0, eurEquivalent: 2327.8, txHash: "0x2a8c...19f4", status: "Processing", date: "2026-12-03 15:40 CET" },
];

export const INITIAL_REFERRALS: ReferralEntry[] = [
  { id: "ref_1", merchant: "Krono Nord AB", joined: "2026-10-14", status: "Active", volumeCollected: 31400.0, commission: 78.5, bonus: 100.0 },
  { id: "ref_2", merchant: "Atelier Brera Srl", joined: "2026-11-02", status: "Active", volumeCollected: 12850.0, commission: 32.13, bonus: 100.0 },
  { id: "ref_3", merchant: "Visla Design Sp. z o.o.", joined: "2026-11-28", status: "Onboarding", volumeCollected: 0.0, commission: 0.0, bonus: 0.0 },
];

export const LAUNCH_DESTINATIONS: LaunchDestination[] = [
  {
    code: "GB",
    country: "United Kingdom",
    structure: "Private Company Limited (LTD)",
    summary: "Fast UK company formation with Companies House filing and guided business banking.",
    priceLabel: "Formation offered*",
    priceCaption: "€100.00/mo ongoing compliance",
    recurringNote: "*Subject to Revolut Business onboarding & approval.",
    timeline: "3–5 business days",
    bankPartner: "Revolut Business",
    guaranteedBank: true,
    highlights: ["Registered London office", "Companies House filing", "Multi-currency GBP/EUR IBAN"],
  },
  {
    code: "AE",
    country: "Dubai (UAE)",
    structure: "Free Zone Company (FZCO)",
    summary: "Tax-efficient UAE mainland or free zone entity structured for international digital commerce.",
    priceLabel: "From AED 14,500",
    priceCaption: "Indicative · final quotation required",
    timeline: "7–12 business days",
    bankPartner: "UAE Digital Business Bank",
    guaranteedBank: true,
    highlights: ["100% foreign ownership", "Residence visa eligibility", "Dedicated PRO liaison"],
  },
  {
    code: "HK",
    country: "Hong Kong",
    structure: "Private Limited Company",
    summary: "Premier APAC trading hub with streamlined territorial tax compliance and global FX rails.",
    priceLabel: "From HK$8,900",
    priceCaption: "Indicative · final quotation required",
    timeline: "5–8 business days",
    bankPartner: "Airwallex / Statrys",
    guaranteedBank: true,
    highlights: ["Company secretary included", "Business registration cert.", "APAC multi-currency settlement"],
  },
  {
    code: "BG",
    country: "Bulgaria",
    structure: "EOOD / OOD (EU Entity)",
    summary: "EU-domiciled operating structure with 10% corporate tax rate and SEPA Instant readiness.",
    priceLabel: "€2,900.00",
    priceCaption: "Fixed formation fee",
    timeline: "8–14 business days",
    bankPartner: "EU SEPA EMI Partner",
    guaranteedBank: true,
    highlights: ["EU VAT registration ready", "10% flat corporate rate", "Full SEPA euro IBAN"],
  },
  {
    code: "US",
    country: "United States",
    structure: "LLC / C-Corporation",
    summary: "Delaware or Wyoming incorporation tailored for SaaS, ecommerce, and USD merchant acquiring.",
    priceLabel: "From US$499",
    priceCaption: "Indicative · state confirmed in quote",
    timeline: "4–7 business days",
    bankPartner: "Mercury / Relay",
    guaranteedBank: true,
    highlights: ["EIN federal tax ID", "Registered agent (1 yr)", "USD ACH & wire routing"],
  },
];
