import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { DefenseRoom } from "@/components/studio/DefenseRoom";
import { Badge } from "@/components/ui/Badge";
import { buttonVariants } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Defense Studio",
};

export default function StudioPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Simulation room // phase 02 staging"
        title="Five minds. One dossier. Nowhere to hide."
        description="The council is calibrated to your evidence. This is the staging state of the multi-agent defense room; the live interrogation runtime connects here next."
        actions={
          <>
            <Badge tone="amber" dot pulse>
              Room standby
            </Badge>
            <Link
              href="/upload"
              className={buttonVariants({ variant: "outline", size: "md" })}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Ingest dossier
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </>
        }
      />

      <DefenseRoom />
    </div>
  );
}
