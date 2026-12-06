import type { Metadata } from "next";
import { BRAND } from "@/config/brand";
import { PreviewHeader } from "@/components/preview/PreviewHeader";
import { PreviewFooter } from "@/components/preview/PreviewFooter";
import { ContactPageView } from "@/components/ContactPageView";
import "@/styles/homepage.css";

export const metadata: Metadata = {
  title: `Contact | ${BRAND.name}`,
  description: `Apply as a merchant or reach ${BRAND.name} communication channels.`,
};

export default function Page() {
  return (
    <div className="hp-root">
      <PreviewHeader prefix="ca" homeHref="/" showDescriptions={true} />
      <ContactPageView />
      <PreviewFooter prefix="ca" homeHref="/" />
    </div>
  );
}
