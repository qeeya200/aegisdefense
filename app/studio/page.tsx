import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ShieldCheck, Users } from "lucide-react";
import { DefenseRoom } from "@/components/studio/DefenseRoom";
import { buttonVariants } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { T } from "@/components/ui/T";

export const metadata: Metadata = {
  title: "Defense Room",
};

export default function StudioPage() {
  return (
    <div>
      <PageHeader
        titleKey="pages.studio.title"
        descriptionKey="pages.studio.description"
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/judges"
              className={buttonVariants({ variant: "outline", size: "md" })}
            >
              <Users className="h-3.5 w-3.5" />
              <T k="nav.judgeHub.label" />
            </Link>
            <Link
              href="/upload"
              className={buttonVariants({ variant: "outline", size: "md" })}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <T k="pages.studio.ingest" />
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        }
      />

      <DefenseRoom />
    </div>
  );
}
