import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { PageHeader } from "@/components/ui/PageHeader";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Admin console",
};

export const dynamic = "force-dynamic";

export default function AdminPage() {
  const user = getSessionUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "admin") redirect("/");

  return (
    <>
      <PageHeader
        eyebrowKey="account.admin"
        titleKey="admin.title"
        descriptionKey="admin.description"
      />
      <AdminDashboard currentUserId={user.id} />
    </>
  );
}
