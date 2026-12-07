import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  DM_Sans,
  IBM_Plex_Mono,
  Inter,
  Instrument_Sans,
  Instrument_Serif,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import "./paystrax-portal.css";
import { AppShell } from "@/components/layout/AppShell";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  weight: ["400", "500", "600"],
  display: "swap",
});

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-brand-display",
  weight: ["500", "600", "700"],
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-brand-body",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-brand-mono",
  weight: ["400", "500", "600"],
  display: "swap",
});

const paystraxSans = Instrument_Sans({ subsets: ["latin"], variable: "--font-paystrax-sans", display: "swap" });
const paystraxSerif = Instrument_Serif({ subsets: ["latin"], weight: "400", variable: "--font-paystrax-serif", display: "swap" });

import { getPublishedBrand } from "@/lib/admin/store";
import { brandTokens } from "@/components/marketing/brand-tokens";

export const dynamic = "force-dynamic";
export function generateMetadata(): Metadata {
  const b = getPublishedBrand();
  return {
    metadataBase: new URL(process.env.CIRCUSPAY_PUBLIC_ORIGIN || "https://pay-strax.com"),
    title: {default:b.seoTitle, template:"%s | "+b.name},
    description:b.seoDescription,
    icons:{icon:b.assets.favicon || "/paystrax/icon.svg"},
    robots:{index:false,follow:false},
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      style={brandTokens(getPublishedBrand())}
      className={`${inter.variable} ${jetbrainsMono.variable} ${bricolage.variable} ${dmSans.variable} ${ibmPlexMono.variable} ${paystraxSans.variable} ${paystraxSerif.variable}`}
    >
      <body className="antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
