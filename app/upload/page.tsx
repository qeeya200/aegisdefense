import type { Metadata } from "next";
import { IngestionWorkspace } from "@/components/ingestion/IngestionWorkspace";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Dossier Ingest",
};

export default function UploadPage() {
  return (
    <div>
      <PageHeader
        titleKey="pages.upload.title"
        descriptionKey="pages.upload.description"
      />

      <IngestionWorkspace />
    </div>
  );
}
