import "@/styles/site.css";
import "@/styles/issuing-v1.css";

export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
