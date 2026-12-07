import { AuthPage } from "@/components/platform/auth-page";

export const metadata = { title: "Forgot password" };

export default function ForgotPassword() {
  return <AuthPage flow="forgot-password" />;
}
