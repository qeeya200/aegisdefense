"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { CircleAlert, RefreshCw, X } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui/Button";
import type { TranslationKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type ReportStatus = "idle" | "loading" | "error";

interface DefenseReportDialogProps {
  open: boolean;
  status: ReportStatus;
  error: string | null;
  onClose: () => void;
  onRetry: () => void;
}

const LOADING_STEP_KEYS: readonly TranslationKey[] = [
  "studio.report.steps.transcript",
  "studio.report.steps.attacks",
  "studio.report.steps.dimensions",
  "studio.report.steps.verdict",
];

export function DefenseReportDialog({
  open,
  status,
  error,
  onClose,
  onRetry,
}: DefenseReportDialogProps) {
  const { t } = useLanguage();

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className={cn(
        "fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto p-3 sm:p-6",
        status === "loading"
          ? "bg-[#f8fafc]/80 backdrop-blur-xl dark:bg-[#020617]/85"
          : "modal-scrim backdrop-blur-md",
      )}
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-dialog-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-xl border",
          status === "loading"
            ? "max-w-xl border-[#bfdbfe]/80 bg-[#ffffff]/80 shadow-[0_28px_80px_-32px_rgba(37,99,235,0.45)] backdrop-blur-2xl dark:border-[#1e3a8a]/70 dark:bg-[#020617]/70 dark:shadow-[0_28px_90px_-30px_rgba(37,99,235,0.5)]"
            : "card-elevation max-w-lg border-line/60 bg-panel",
        )}
      >
        {status === "loading" ? (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-grid-pattern opacity-40 dark:opacity-25"
          />
        ) : null}

        <div className="relative flex items-center justify-between gap-3 border-b border-line/50 px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <p
              id="report-dialog-title"
              className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400"
            >
              {status === "loading"
                ? t("studio.report.compilingTitle")
                : `${t("studio.report.title")} · ${t("studio.report.subtitle")}`}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t("studio.report.close")}
            className="grid h-7 w-7 shrink-0 place-items-center rounded border border-white/[0.07] bg-white/[0.02] text-slate-500 transition-colors hover:border-white/15 hover:text-slate-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="relative max-h-[calc(100dvh-140px)] overflow-y-auto">
          {status === "loading" ? <CompilingState /> : null}

          {status === "error" ? (
            <div className="flex flex-col items-center justify-center gap-4 p-6 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-full border border-fuchsia-400/25 bg-fuchsia-400/[0.07]">
                <CircleAlert className="h-6 w-6 text-fuchsia-300" strokeWidth={1.5} />
              </span>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-fuchsia-200/80">
                  {t("studio.report.failed")}
                </p>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
                  {error ?? t("studio.room.errors.reportFailed")}
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={onRetry}>
                <RefreshCw className="h-3.5 w-3.5" />
                {t("studio.report.retry")}
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function CompilingState() {
  const { t } = useLanguage();
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStep((current) => (current + 1) % LOADING_STEP_KEYS.length);
    }, 1_900);

    return () => window.clearInterval(timer);
  }, []);

  const currentKey = LOADING_STEP_KEYS[step];

  return (
    <div className="relative flex flex-col items-center gap-6 px-6 py-8 text-center">
      <div className="relative grid h-40 w-40 place-items-center">
        <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.18),transparent_66%)] blur-md dark:bg-[radial-gradient(circle,rgba(59,130,246,0.28),transparent_66%)]" />

        <span className="report-loader-ring absolute inset-0 rounded-full border border-[#2563eb]/25 dark:border-[#3b82f6]/35" />
        <span
          className="report-loader-ring absolute inset-4 rounded-full border border-[#60a5fa]/20 dark:border-[#60a5fa]/25"
          style={{ animationDelay: "1s" }}
        />

        <span
          className="report-loader-sweep absolute inset-2 overflow-hidden rounded-full"
          style={{
            background:
              "conic-gradient(from 0deg, rgba(37,99,235,0.32), rgba(37,99,235,0.05) 34%, transparent 62%)",
          }}
        />

        <span className="report-loader-orbit absolute inset-3 rounded-full border border-dashed border-[#2563eb]/30 dark:border-[#60a5fa]/35" />
        <span className="report-loader-orbit-reverse absolute inset-8 rounded-full border border-dashed border-[#2563eb]/20 dark:border-[#3b82f6]/25" />

        <span className="report-loader-orbit absolute inset-0">
          <span className="absolute left-1/2 top-1 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#2563eb] shadow-[0_0_10px_rgba(37,99,235,0.8)] dark:bg-[#60a5fa]" />
          <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#93c5fd]" />
        </span>
        <span className="report-loader-orbit-reverse absolute inset-6">
          <span className="absolute left-1 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-[#3b82f6] shadow-[0_0_10px_rgba(59,130,246,0.7)]" />
        </span>

        <span className="relative grid h-16 w-16 place-items-center rounded-full border border-[#2563eb]/35 bg-[#ffffff]/85 shadow-[0_0_32px_rgba(37,99,235,0.35)] backdrop-blur dark:border-[#3b82f6]/45 dark:bg-[#0b1220]/80 dark:shadow-[0_0_36px_rgba(59,130,246,0.45)]">
          <Image
            src="/logo.svg"
            alt=""
            aria-hidden
            width={32}
            height={32}
            className="h-8 w-8 animate-pulse"
          />
          <span className="absolute inset-0 animate-pulse rounded-full border border-[#bfdbfe]/60 dark:border-[#60a5fa]/30" />
        </span>
      </div>

      <div className="w-full max-w-sm">
        <p className="mx-auto max-w-xs text-[11.5px] leading-5 text-slate-500 dark:text-slate-400">
          {t("studio.report.compilingBody")}
        </p>

        <div
          key={step}
          aria-live="polite"
          className="report-status-enter mt-5 flex items-center justify-center gap-2"
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2563eb] opacity-60 dark:bg-[#60a5fa]" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#2563eb] dark:bg-[#60a5fa]" />
          </span>
          <span className="text-[13px] font-medium tracking-[-0.01em] text-slate-700 dark:text-slate-200">
            {t(currentKey)}
          </span>
        </div>

        <div className="mt-4 flex items-center gap-1.5">
          {LOADING_STEP_KEYS.map((key, index) => (
            <span
              key={key}
              className={cn(
                "h-0.5 flex-1 rounded-full transition-colors duration-500",
                index <= step
                  ? "bg-[#2563eb] dark:bg-[#60a5fa]"
                  : "bg-[#bfdbfe]/70 dark:bg-white/[0.08]",
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
