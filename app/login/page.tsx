import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { getGuestTurnLimit } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign in",
  description:
    "Passwordless mainland-China mobile sign-in for Vetrum cloud history, report export, and account management.",
};

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const guestLimit = await getGuestTurnLimit();

  return (
    <>
      <PageHeader
        titleKey="auth.title"
        descriptionKey="auth.pageDescription"
      />
      <LoginForm guestLimit={guestLimit} />
    </>
  );
}
