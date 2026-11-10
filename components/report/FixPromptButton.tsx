"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { buildFixPrompt, type FixPromptProject } from "@/lib/fix-prompt";
import { cn } from "@/lib/utils";
import type { DefenseReport, DefenseReportVulnerability } from "@/types";

interface FixPromptButtonProps {
  report: DefenseReport;
  vulnerability: DefenseReportVulnerability;
  project: FixPromptProject;
  className?: string;
}

type CopyState = "idle" | "copied" | "error";

async function writeClipboard(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Permission-denied in this context: fall back to the legacy path.
    }
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "true");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();

  const copied = document.execCommand("copy");
  document.body.removeChild(textarea);
  if (!copied) throw new Error("Clipboard unavailable");
}

export function FixPromptButton({
  report,
  vulnerability,
  project,
  className,
}: FixPromptButtonProps) {
  const { t } = useLanguage();
  const [state, setState] = useState<CopyState>("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    const prompt = buildFixPrompt(report, vulnerability, project);

    try {
      await writeClipboard(prompt);
      setState("copied");
    } catch {
      setState("error");
    }

    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setState("idle"), 2_200);
  };

  const Icon = state === "copied" ? Check : state === "error" ? TriangleAlert : Copy;
  const actionLabel =
    state === "copied"
      ? t("report.fixPrompt.copied")
      : state === "error"
        ? t("report.fixPrompt.blocked")
        : t("report.fixPrompt.copy");
  const description = t("report.fixPrompt.title");

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => void handleCopy()}
      title={description}
      aria-label={actionLabel}
      className={cn(
        "group h-auto min-h-0 min-w-0 gap-1.5 rounded border px-2 py-1 font-mono text-[8px] uppercase tracking-[0.13em] transition-all duration-200 print:hidden",
        state === "copied"
          ? "border-emerald-400/35 bg-emerald-400/[0.08] text-emerald-300 hover:bg-emerald-400/[0.12] hover:text-emerald-200"
          : state === "error"
            ? "border-amber-400/35 bg-amber-400/[0.07] text-amber-300 hover:bg-amber-400/[0.12] hover:text-amber-200"
            : "border-cyan-400/25 bg-cyan-400/[0.05] text-cyan-300/80 hover:border-cyan-300/50 hover:bg-cyan-400/[0.1] hover:text-cyan-200",
        className,
      )}
    >
      <Icon className="h-3 w-3" strokeWidth={1.8} />
      {actionLabel}
    </Button>
  );
}
