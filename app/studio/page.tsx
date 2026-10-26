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
        eyebrow="Simulation room // live interrogation"
        title="Three minds. One dossier. Nowhere to hide."
        description="The panel is armed and streaming. Each examiner takes the floor, extracts the weakest claim in your dossier, and asks one question that cannot be answered with adjectives."
        actions={
          <>
            <Badge tone="emerald" dot pulse>
              Uplink live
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
