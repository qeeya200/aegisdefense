import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { ReportWorkspace } from "@/components/report/ReportWorkspace";
import { PageHeader } from "@/components/ui/PageHeader";
import { buttonVariants } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Analysis Report",
  description:
    "Four-dimensional defense evaluation, adversarial vulnerability breakdown, and one-click fix prompts for Cursor and Trae.",
};

export default function ReportPage() {
  return (
    <>
      <PageHeader
        eyebrow="Debrief // final analysis"
        title="The verdict, decoded."
        description="A four-axis evaluation of the defense, the exact challenges that cracked it, and ready-to-run fix prompts for Cursor or Trae."
        actions={
          <>
            <Link
              href="/studio"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Defense room
            </Link>
            <Link
              href="/upload"
              className={buttonVariants({ variant: "primary", size: "sm" })}
            >
              New dossier
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </>
        }
      />

      <ReportWorkspace />
    </>
  );
}
