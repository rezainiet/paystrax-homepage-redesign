import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { EnquiryDialog } from "@/components/EnquiryDialog";
import { SiteInteractions } from "@/components/SiteInteractions";

export function SitePageShell({ mainHtml }: { mainHtml: string }) {
  return (
    <>
      <a className="skip" href="#main-content">
        Skip to content
      </a>
      <Header />
      <div dangerouslySetInnerHTML={{ __html: mainHtml }} />
      <Footer />
      <EnquiryDialog />
      <SiteInteractions />
    </>
  );
}
