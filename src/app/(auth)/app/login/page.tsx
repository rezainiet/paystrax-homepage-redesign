import type { Metadata } from "next";
import { BRAND } from "@/config/brand";
import { PaystraxAuthView } from "@/components/auth/PaystraxAuthView";

export const metadata: Metadata = {
  title: `Sign in | ${BRAND.name}`,
  description: `${BRAND.name} Merchant Dashboard sign-in and account onboarding.`,
};

export default function LoginPage() {
  return <PaystraxAuthView initialMode="login" />;
}
