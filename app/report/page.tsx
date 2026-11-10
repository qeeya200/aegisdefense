import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { ReportExportActions } from "@/components/report/ReportExportActions";
import { ReportWorkspace } from "@/components/report/ReportWorkspace";
import { buttonVariants } from "@/components/ui/button-variants";
import { PageHeader } from "@/components/ui/PageHeader";
import { T } from "@/components/ui/T";

export const metadata: Metadata = {
  title: "Analysis Report",
  description:
    "Four-dimensional defense evaluation, adversarial vulnerability breakdown, and one-click fix prompts for Cursor and Trae.",
};

export default function ReportPage() {
  return (
    <>
      <PageHeader
        className="print:hidden"
        titleKey="pages.report.title"
        descriptionKey="pages.report.description"
        actions={
          <>
            <ReportExportActions />
            <Link
              href="/studio"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <T k="pages.report.defenseRoom" />
            </Link>
            <Link
              href="/upload"
              className={buttonVariants({ variant: "primary", size: "sm" })}
            >
              <T k="pages.report.newDossier" />
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </>
        }
      />

      <ReportWorkspace />
    </>
  );
}
