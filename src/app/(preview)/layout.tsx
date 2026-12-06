import type { Metadata } from "next";
import localFont from "next/font/local";

const inter = localFont({
  src: "../../styles/preview/inter-var.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Paystrax — Design Exploration Preview",
  robots: { index: false, follow: false },
};

export default function PreviewLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      className={inter.variable}
      style={
        {
          "--font-jakarta": "var(--font-inter)",
          "--font-space": "var(--font-inter)",
          "--font-mono": "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
        } as React.CSSProperties
      }
    >
      {children}
    </div>
  );
}
