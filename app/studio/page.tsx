import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { DefenseRoom } from "@/components/studio/DefenseRoom";
import { Badge } from "@/components/ui/Badge";
import { buttonVariants } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { T } from "@/components/ui/T";

export const metadata: Metadata = {
  title: "Defense Studio",
};

export default function StudioPage() {
  return (
    <div>
      <PageHeader
        eyebrowKey="pages.studio.eyebrow"
        titleKey="pages.studio.title"
        descriptionKey="pages.studio.description"
        actions={
          <>
            <Badge tone="emerald" dot pulse>
              <T k="pages.studio.uplink" />
            </Badge>
            <Link
              href="/upload"
              className={buttonVariants({ variant: "outline", size: "md" })}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <T k="pages.studio.ingest" />
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </>
        }
      />

      <DefenseRoom />
    </div>
  );
}
