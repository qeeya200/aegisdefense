"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Download,
  FileDown,
  LogIn,
  Printer,
} from "lucide-react";
import {
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
} from "@heroui/react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useTheme } from "@/components/providers/ThemeProvider";
import { Button, buttonVariants } from "@/components/ui/Button";
import { AUTH_CHANGED_EVENT, fetchAuthState } from "@/lib/auth-client";
import { HISTORY_REPORT_LOADED_EVENT } from "@/lib/history";
import {
  buildReportFileName,
  buildReportMarkdown,
  downloadTextFile,
} from "@/lib/report-export";
import { loadDefenseReport } from "@/lib/report-session";
import type { AuthState } from "@/types";

export function ReportExportActions() {
  const { language, dictionary, t } = useLanguage();
  const { theme, setTheme } = useTheme();
  const [hasReport, setHasReport] = useState(false);
  const [authState, setAuthState] = useState<AuthState | null>(null);

  useEffect(() => {
    const refresh = () => setHasReport(loadDefenseReport() !== null);
    refresh();
    window.addEventListener(HISTORY_REPORT_LOADED_EVENT, refresh);

    return () =>
      window.removeEventListener(HISTORY_REPORT_LOADED_EVENT, refresh);
  }, []);

  useEffect(() => {
    let active = true;
    const loadAuth = () => {
      void fetchAuthState().then((next) => {
        if (active) setAuthState(next);
      });
    };

    loadAuth();
    window.addEventListener(AUTH_CHANGED_EVENT, loadAuth);
    return () => {
      active = false;
      window.removeEventListener(AUTH_CHANGED_EVENT, loadAuth);
    };
  }, []);

  useEffect(() => {
    // Covers the browser's own Ctrl/Cmd+P path as well as the menu action:
    // every collapsed remediation block must be open before layout starts.
    const expandDetails = () => {
      document.documentElement.classList.remove("dark");
      document
        .querySelectorAll<HTMLDetailsElement>("main details")
        .forEach((node) => {
          node.open = true;
        });
    };
    // HeroUI resolves its palette from the `dark` class; restore it afterwards.
    const restoreThemeClass = () => {
      if (theme === "dark") document.documentElement.classList.add("dark");
    };

    window.addEventListener("beforeprint", expandDetails);
    window.addEventListener("afterprint", restoreThemeClass);
    return () => {
      window.removeEventListener("beforeprint", expandDetails);
      window.removeEventListener("afterprint", restoreThemeClass);
    };
  }, [theme]);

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

    // Expand every collapsed remediation block before the snapshot is taken.
    document
      .querySelectorAll<HTMLDetailsElement>("main details")
      .forEach((node) => {
        node.open = true;
      });

    void (async () => {
      try {
        await document.fonts?.ready;
      } catch {
        // Font loading is best-effort; do not block the export.
      }

      // Two frames let React apply the light palette and the expanded
      // transcript settle before the print dialog captures the page.
      await new Promise<void>((resolve) => {
        window.requestAnimationFrame(() =>
          window.requestAnimationFrame(() => resolve()),
        );
      });

      window.setTimeout(() => window.print(), 300);
    })();
  };

  // Visitors can read their local report but cannot export it.
  if (authState && !authState.authenticated) {
    return (
      <Link
        href="/login?next=/report"
        className={buttonVariants({
          variant: "subtle",
          size: "sm",
          className: "gap-1.5",
        })}
      >
        <LogIn className="h-3.5 w-3.5" />
        {t("auth.loginToExport")}
      </Link>
    );
  }

  const canExport = hasReport && Boolean(authState?.authenticated);

  return (
    <Dropdown placement="bottom-end">
      <DropdownTrigger>
        <Button
          type="button"
          variant="primary"
          size="sm"
          disabled={!canExport}
          className="gap-1.5"
        >
          <Download className="h-3.5 w-3.5" />
          {t("pages.report.exportMenu")}
          <ChevronDown className="h-3.5 w-3.5" />
        </Button>
      </DropdownTrigger>
      <DropdownMenu
        aria-label={t("pages.report.exportMenu")}
        onAction={(key) => {
          if (key === "pdf") handlePdf();
          else handleMarkdown();
        }}
      >
        <DropdownItem
          key="pdf"
          startContent={
            <Printer className="h-3.5 w-3.5 text-[#2563eb] dark:text-[#93c5fd]" />
          }
        >
          {t("pages.report.exportPdf")}
        </DropdownItem>
        <DropdownItem
          key="markdown"
          startContent={
            <FileDown className="h-3.5 w-3.5 text-[#2563eb] dark:text-[#93c5fd]" />
          }
        >
          {t("pages.report.exportMarkdown")}
        </DropdownItem>
      </DropdownMenu>
    </Dropdown>
  );
}
