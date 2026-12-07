import { AuthPage } from "@/components/platform/auth-page";

export const metadata = { title: "Reset password" };

export default async function ResetPassword({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return <AuthPage flow="reset-password" token={typeof token === "string" && /^[a-f0-9]{64}$/.test(token) ? token : undefined} />;
}
