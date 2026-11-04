import type { Metadata } from "next";
import { ScanLine } from "lucide-react";
import { IngestionWorkspace } from "@/components/ingestion/IngestionWorkspace";
import { PageHeader } from "@/components/ui/PageHeader";
import { T } from "@/components/ui/T";

export const metadata: Metadata = {
  title: "Dossier Ingest",
};

export default function UploadPage() {
  return (
    <div>
      <PageHeader
        titleKey="pages.upload.title"
        descriptionKey="pages.upload.description"
        actions={
          <>
            <div className="hidden items-center gap-2 rounded-md border border-white/[0.07] bg-white/[0.02] px-3 py-2 font-mono text-[8px] uppercase tracking-[0.18em] text-slate-500 sm:flex">
              <ScanLine className="h-3.5 w-3.5 text-violet-300/70" />
              <T k="pages.upload.parser" />
            </div>
          </>
        }
      />

      <IngestionWorkspace />
    </div>
  );
}
