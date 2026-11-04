"use client";

import { useEffect, useState } from "react";
import { Download, Printer } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useTheme } from "@/components/providers/ThemeProvider";
import { Button } from "@/components/ui/Button";
import {
  buildReportFileName,
  buildReportMarkdown,
  downloadTextFile,
} from "@/lib/report-export";
import { loadDefenseReport } from "@/lib/report-session";

export function ReportExportActions() {
  const { language, dictionary, t } = useLanguage();
  const { theme, setTheme } = useTheme();
  const [hasReport, setHasReport] = useState(false);

  useEffect(() => {
    setHasReport(loadDefenseReport() !== null);
  }, []);

  const handleMarkdown = () => {
    const stored = loadDefenseReport();
    if (!stored) return;

    const title = stored.project.title || stored.report.headline;
    downloadTextFile(
      buildReportMarkdown(stored, language, dictionary),
      buildReportFileName(title, "md"),
      "text/markdown;charset=utf-8",
    );
  };

  const handlePdf = () => {
    if (loadDefenseReport() === null) return;

    // Print styles assume the light palette, so switch for the print snapshot
    // (including the recharts radar) and restore the user's theme afterwards.
    const restore = () => setTheme(theme);
    window.addEventListener("afterprint", restore, { once: true });
    setTheme("light");
    // Wait for the theme transition to settle so the print snapshot captures
    // the final light palette rather than a mid-transition colour.
    window.setTimeout(() => window.print(), 550);
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={handleMarkdown}
        disabled={!hasReport}
      >
        <Download className="h-3.5 w-3.5" />
        {t("pages.report.exportMarkdown")}
      </Button>
      <Button
        variant="primary"
        size="sm"
        onClick={handlePdf}
        disabled={!hasReport}
      >
        <Printer className="h-3.5 w-3.5" />
        {t("pages.report.exportPdf")}
      </Button>
    </>
  );
}
