import type { Metadata } from "next";
import { ScanLine, ShieldCheck } from "lucide-react";
import { IngestionWorkspace } from "@/components/ingestion/IngestionWorkspace";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Ingest Intel",
};

export default function UploadPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Operation // dossier ingestion"
        title="Build the dossier. Arm the room."
        description="Send a project brief into the ingestion node. Aegis extracts the strategic surface of your work, prepares a grounded retrieval layer, and calibrates the agent council."
        actions={
          <>
            <Badge tone="cyan" dot pulse>
              Node 01 online
            </Badge>
            <div className="hidden items-center gap-2 rounded-md border border-white/[0.07] bg-white/[0.02] px-3 py-2 font-mono text-[8px] uppercase tracking-[0.18em] text-slate-500 sm:flex">
              <ScanLine className="h-3.5 w-3.5 text-violet-300/70" />
              Parser v0.1
            </div>
            <div className="hidden items-center gap-2 rounded-md border border-emerald-400/15 bg-emerald-400/[0.035] px-3 py-2 font-mono text-[8px] uppercase tracking-[0.18em] text-emerald-300/60 lg:flex">
              <ShieldCheck className="h-3.5 w-3.5" />
              Local session
            </div>
          </>
        }
      />

      <IngestionWorkspace />
    </div>
  );
}
