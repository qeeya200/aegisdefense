import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Sign in",
  description:
    "Passwordless mainland-China mobile sign-in for AegisDefense cloud history, report export, and account management.",
};

export const dynamic = "force-dynamic";

export default function LoginPage() {
  return (
    <>
      <PageHeader
        eyebrowKey="account.signIn"
        titleKey="auth.title"
        descriptionKey="auth.pageDescription"
      />
      <LoginForm />
    </>
  );
}
