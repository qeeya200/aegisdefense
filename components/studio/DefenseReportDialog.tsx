"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { CircleAlert, RefreshCw, X } from "lucide-react";
import {
  Modal,
  ModalContent,
} from "@heroui/react";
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

  return (
    <Modal
      isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
      hideCloseButton
      size="xl"
      placement="center"
      backdrop="blur"
      classNames={{
        base: cn(
          "overflow-hidden",
          status === "loading"
            ? "max-w-xl border-0 bg-transparent p-0 shadow-none"
            : "max-w-lg border border-line/60 bg-panel",
        ),
        backdrop:
          status === "loading"
            ? "bg-[#f8fafc]/85 backdrop-blur-xl dark:bg-[#020617]/88"
            : "modal-scrim backdrop-blur-md",
      }}
    >
      <ModalContent className="p-0">
        {status === "loading" ? null : (
          <div className="relative flex items-center justify-between gap-3 border-b border-line/50 px-4 py-3 sm:px-6">
            <div className="min-w-0">
              <p className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400">
                {`${t("studio.report.title")} · ${t("studio.report.subtitle")}`}
              </p>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onClose}
              aria-label={t("studio.report.close")}
              className="h-7 w-7 min-w-7 shrink-0 rounded border border-white/[0.07] bg-white/[0.02] text-slate-500 hover:border-white/15 hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}

        <div className="relative max-h-[calc(100dvh-140px)] overflow-y-auto">
          {status === "loading" ? <CompilingState /> : null}

          {status === "error" ? (
            <div className="flex flex-col items-center justify-center gap-4 p-6 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-full border border-fuchsia-400/25 bg-fuchsia-400/[0.07]">
                <CircleAlert
                  className="h-6 w-6 text-fuchsia-300"
                  strokeWidth={1.5}
                />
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
      </ModalContent>
    </Modal>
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
    <div className="relative flex flex-col items-center gap-6 px-6 py-12 text-center">
      <span className="relative grid h-24 w-24 place-items-center">
        <span className="absolute inset-0 animate-pulse rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.22),transparent_66%)] blur-md dark:bg-[radial-gradient(circle,rgba(59,130,246,0.32),transparent_66%)]" />
        <span className="absolute inset-2 animate-pulse rounded-full border border-[#2563eb]/25 dark:border-[#3b82f6]/35" />
        <span
          className="absolute inset-2 animate-pulse rounded-full border border-[#60a5fa]/20 dark:border-[#60a5fa]/25"
          style={{ animationDelay: "1s" }}
        />
        <Image
          src="/logo.svg"
          alt=""
          aria-hidden
          width={36}
          height={36}
          className="relative h-9 w-9 animate-pulse"
        />
      </span>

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
      </div>
    </div>
  );
}
