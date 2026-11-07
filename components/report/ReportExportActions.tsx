"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Download, FileDown, LogIn, Printer } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useTheme } from "@/components/providers/ThemeProvider";
import { Button, buttonVariants } from "@/components/ui/Button";
import { AUTH_CHANGED_EVENT, fetchAuthState } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { HISTORY_REPORT_LOADED_EVENT } from "@/lib/history";
import {
  buildReportFileName,
  buildReportMarkdown,
  downloadTextFile,
} from "@/lib/report-export";
import { loadDefenseReport } from "@/lib/report-session";
import type { AuthState } from "@/types";

const MENU_ITEM_CLASS =
  "flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-[12px] text-slate-400 transition-colors hover:bg-elevated hover:text-slate-100 focus-visible:bg-elevated focus-visible:text-slate-100 focus-visible:outline-none";

export function ReportExportActions() {
  const { language, dictionary, t } = useLanguage();
  const { theme, setTheme } = useTheme();
  const [hasReport, setHasReport] = useState(false);
  const [authState, setAuthState] = useState<AuthState | null>(null);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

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
    if (!open) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleMarkdown = () => {
    setOpen(false);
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
    setOpen(false);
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
    <div ref={menuRef} className="relative">
      <Button
        type="button"
        variant="primary"
        size="sm"
        aria-haspopup="menu"
        aria-expanded={open}
        disabled={!canExport}
        onClick={() => setOpen((value) => !value)}
      >
        <Download className="h-3.5 w-3.5" />
        {t("pages.report.exportMenu")}
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </Button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-full z-20 mt-2 w-48 overflow-hidden rounded-lg border border-line/70 bg-panel p-1 shadow-[0_16px_40px_-20px_rgba(15,23,42,0.35)]"
        >
          <button
            type="button"
            role="menuitem"
            onClick={handlePdf}
            className={MENU_ITEM_CLASS}
          >
            <Printer className="h-3.5 w-3.5 text-[#2563eb] dark:text-[#93c5fd]" />
            {t("pages.report.exportPdf")}
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={handleMarkdown}
            className={MENU_ITEM_CLASS}
          >
            <FileDown className="h-3.5 w-3.5 text-[#2563eb] dark:text-[#93c5fd]" />
            {t("pages.report.exportMarkdown")}
          </button>
        </div>
      ) : null}
    </div>
  );
}
