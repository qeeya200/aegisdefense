import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LibraryWorkspace } from "@/components/library/LibraryWorkspace";
import { PageHeader } from "@/components/ui/PageHeader";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Library",
  description:
    "Manage your uploaded dossiers, defense reports, and archived defense records.",
};

export const dynamic = "force-dynamic";

export default function LibraryPage() {
  const user = getSessionUser();
  if (!user) redirect("/login?next=/library");

  return (
    <>
      <PageHeader
        eyebrowKey="account.library"
        titleKey="library.title"
        descriptionKey="library.description"
      />
      <LibraryWorkspace />
    </>
  );
}
