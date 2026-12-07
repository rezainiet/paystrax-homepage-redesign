export const sections = {
  overview: { title: "Overview", tabs: [] },
  payments: { title: "Payments", tabs: ["Transactions", "Payment links", "Refunds", "Disputes"] },
  accounts: { title: "Merchant accounts", tabs: ["Overview", "Providers", "Configuration"] },
  methods: { title: "Payment methods", tabs: ["All methods", "Cards", "Wallets", "Bank & local", "Crypto"] },
  payouts: { title: "Crypto & payouts", tabs: ["Balances", "Crypto payouts", "History", "Settlements"] },
  checkout: { title: "Checkout Studio", tabs: ["Branding", "Payment methods", "Preview"] },
  verification: { title: "Business verification", tabs: ["Overview", "Business information", "Documents"] },
  analytics: { title: "Analytics & reports", tabs: ["Overview", "Transactions", "Revenue", "Payment methods"] },
  developers: { title: "Developers", tabs: ["Overview", "API keys", "Webhooks", "Documentation"] },
  settings: { title: "Settings", tabs: ["Business profile", "Personal profile", "Team", "Security", "Notifications"] },
  support: { title: "Support", tabs: ["Help center", "Support tickets"] },
} satisfies Record<string, { title: string; tabs: string[] }>;

export type DashboardSection = keyof typeof sections;

export const navItems = (Object.keys(sections) as DashboardSection[]).map((key) => ({
  key,
  label: sections[key].title,
  href: key === "overview" ? "/dashboard" : "/dashboard/" + key,
}));

export type MerchantProfile = {
  company: string;
  email: string;
  emailVerified: boolean;
  businessVerified: boolean;
  applicationStatus?: string | null;
  applicationReference?: string | null;
  apiKeyCreationEnabled: boolean;
  telegramUrl?: string;
  supportEmail?: string;
};
