"use client";

import { useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardPaste,
  FileText,
  FileUp,
  LockKeyhole,
  ScanLine,
  ShieldCheck,
  Upload,
  X,
  Zap,
} from "lucide-react";
import { CyberCard } from "@/components/CyberCard";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ACCEPTED_FILE_TYPES } from "@/lib/pdf-parser";
import type { TranslationKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type IngestPhase = "idle" | "parsing" | "ready" | "starting";
export type InputMode = "upload" | "paste";

interface UploadConsoleProps {
  phase: IngestPhase;
  mode: InputMode;
  error: string | null;
  parseStage: number;
  pendingFileName: string;
  onModeChange: (mode: InputMode) => void;
  onFile: (file: File) => void;
  onText: (text: string) => void;
  onClearError: () => void;
}

const PARSE_STEPS: ReadonlyArray<{
  label: TranslationKey;
  detail: TranslationKey;
}> = [
  {
    label: "upload.console.parsing.step1.label",
    detail: "upload.console.parsing.step1.detail",
  },
  {
    label: "upload.console.parsing.step2.label",
    detail: "upload.console.parsing.step2.detail",
  },
  {
    label: "upload.console.parsing.step3.label",
    detail: "upload.console.parsing.step3.detail",
  },
];

export function UploadConsole({
  phase,
  mode,
  error,
  parseStage,
  pendingFileName,
  onModeChange,
  onFile,
  onText,
  onClearError,
}: UploadConsoleProps) {
  const { t } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [pasteValue, setPasteValue] = useState("");
  const isParsing = phase === "parsing";

  const openFileDialog = () => {
    if (!isParsing) inputRef.current?.click();
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) onFile(file);
    event.target.value = "";
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    if (isParsing) return;
    const file = event.dataTransfer.files?.[0];
    if (file) onFile(file);
  };

  const handlePasteSubmit = () => {
    if (isParsing) return;
    onText(pasteValue);
  };

  return (
    <CyberCard accent="cyan" bracket className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.055] bg-white/[0.012] px-4 py-3 md:px-5">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-400/70" />
            <span className="h-2 w-2 rounded-full bg-amber-300/70" />
            <span className="h-2 w-2 rounded-full bg-emerald-300/70" />
          </div>
          <span className="h-4 w-px bg-white/[0.08]" />
          <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-slate-500">
            {t("upload.console.title")}{" "}
            <span className="text-slate-700">{"//"}</span>{" "}
            <span className="text-slate-400">node_01</span>
          </span>
        </div>
        <Badge tone={isParsing ? "amber" : "cyan"} dot pulse={isParsing}>
          {isParsing
            ? t("upload.console.status.decoding")
            : t("upload.console.status.awaiting")}
        </Badge>
      </div>

      <div className="p-4 md:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-md border border-white/[0.07] bg-black/30 p-1">
            <button
              type="button"
              onClick={() => onModeChange("upload")}
              disabled={isParsing}
              className={cn(
                "flex h-8 items-center gap-2 rounded px-3 font-mono text-[9px] uppercase tracking-[0.16em] transition-all duration-200",
                mode === "upload"
                  ? "bg-cyan-400/[0.12] text-cyan-200 shadow-[inset_0_0_0_1px_rgba(34,211,238,0.18)]"
                  : "text-slate-600 hover:text-slate-300",
              )}
            >
              <Upload className="h-3 w-3" />
              {t("upload.console.tabs.fileUplink")}
            </button>
            <button
              type="button"
              onClick={() => onModeChange("paste")}
              disabled={isParsing}
              className={cn(
                "flex h-8 items-center gap-2 rounded px-3 font-mono text-[9px] uppercase tracking-[0.16em] transition-all duration-200",
                mode === "paste"
                  ? "bg-violet-400/[0.12] text-violet-200 shadow-[inset_0_0_0_1px_rgba(139,92,246,0.2)]"
                  : "text-slate-600 hover:text-slate-300",
              )}
            >
              <ClipboardPaste className="h-3 w-3" />
              {t("upload.console.tabs.rawBrief")}
            </button>
          </div>

          <span className="font-mono text-[8px] uppercase tracking-[0.18em] text-slate-700">
            {mode === "upload"
              ? t("upload.console.mode.upload")
              : t("upload.console.mode.paste")}
          </span>
        </div>

        {error ? (
          <div
            role="alert"
            className="mb-4 flex items-start gap-3 rounded-lg border border-rose-400/20 bg-rose-400/[0.055] px-3.5 py-3"
          >
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-300" />
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-rose-300/80">
                {t("upload.console.error.rejected")}
              </p>
              <p className="mt-1 text-xs leading-5 text-rose-100/70">{error}</p>
            </div>
            <button
              type="button"
              onClick={onClearError}
              aria-label={t("upload.console.error.dismiss")}
              className="rounded p-1 text-rose-300/50 transition-colors hover:bg-white/[0.04] hover:text-rose-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : null}

        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_FILE_TYPES}
          className="sr-only"
          onChange={handleInputChange}
          tabIndex={-1}
        />

        {isParsing ? (
          <ParsingState fileName={pendingFileName} stage={parseStage} />
        ) : mode === "upload" ? (
          <div
            role="button"
            tabIndex={0}
            aria-label={t("upload.console.dropzone.ariaLabel")}
            onClick={openFileDialog}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openFileDialog();
              }
            }}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={(event) => {
              event.preventDefault();
              setDragging(false);
            }}
            onDrop={handleDrop}
            className={cn(
              "group relative flex min-h-[330px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed px-6 py-10 text-center transition-all duration-300 focus-visible:outline-none",
              dragging
                ? "border-cyan-300/65 bg-cyan-400/[0.055] shadow-[inset_0_0_60px_-30px_rgba(34,211,238,0.45)]"
                : "border-white/[0.13] bg-surface/70 hover:border-cyan-400/35 hover:bg-cyan-400/[0.025]",
            )}
          >
            <div
              className="pointer-events-none absolute inset-0 bg-grid opacity-35 mask-fade"
              aria-hidden="true"
            />
            <div
              className={cn(
                "pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent to-transparent transition-colors duration-300",
                dragging ? "via-cyan-300/80" : "via-cyan-300/25",
              )}
              aria-hidden="true"
            />
            <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <div className="absolute left-1/2 top-0 h-full w-24 -translate-x-1/2 bg-gradient-to-b from-cyan-300/0 via-cyan-300/[0.035] to-cyan-300/0 blur-xl" />
            </div>

            <div className="relative mb-6 grid h-20 w-20 place-items-center">
              <span
                className={cn(
                  "absolute inset-0 rounded-full border border-dashed transition-all duration-500",
                  dragging
                    ? "scale-110 rotate-45 border-cyan-300/50"
                    : "border-cyan-300/20 group-hover:rotate-45",
                )}
              />
              <span className="absolute inset-2 rounded-full border border-violet-300/15" />
              <span className="absolute inset-3 animate-pulse-ring rounded-full border border-cyan-300/25" />
              <span className="relative grid h-12 w-12 place-items-center rounded-xl border border-cyan-300/30 bg-cyan-400/[0.08] shadow-[0_0_30px_-8px_rgba(34,211,238,0.65)]">
                <FileUp
                  className={cn(
                    "h-5 w-5 text-cyan-200 transition-transform duration-300",
                    dragging ? "-translate-y-0.5" : "group-hover:-translate-y-0.5",
                  )}
                  strokeWidth={1.5}
                />
              </span>
            </div>

            <h2 className="relative text-lg font-medium tracking-[-0.02em] text-slate-100">
              {dragging
                ? t("upload.console.dropzone.dropHeading")
                : t("upload.console.dropzone.idleHeading")}
            </h2>
            <p className="relative mt-2 max-w-sm text-xs leading-5 text-slate-500">
              {t("upload.console.dropzone.description")}
            </p>

            <span className="relative mt-5 inline-flex h-9 items-center gap-2 rounded-md border border-white/[0.09] bg-white/[0.035] px-3.5 font-mono text-[9px] uppercase tracking-[0.16em] text-slate-300 transition-colors group-hover:border-cyan-400/35 group-hover:bg-cyan-400/[0.055] group-hover:text-cyan-200">
              <Upload className="h-3 w-3" />
              {t("upload.console.dropzone.browse")}
            </span>

            <div className="relative mt-6 flex flex-wrap items-center justify-center gap-2">
              {["PDF", "MARKDOWN", "TEXT"].map((format) => (
                <span
                  key={format}
                  className="rounded border border-white/[0.06] bg-black/25 px-2 py-1 font-mono text-[7.5px] tracking-[0.14em] text-slate-600"
                >
                  {format}
                </span>
              ))}
              <span className="font-mono text-[7.5px] tracking-[0.12em] text-slate-700">
                {t("upload.console.dropzone.maxSize")}
              </span>
            </div>

            {dragging ? (
              <div className="pointer-events-none absolute inset-0 grid place-items-center bg-canvas/55 backdrop-blur-[2px]">
                <div className="flex flex-col items-center">
                  <Zap className="h-7 w-7 animate-pulse text-cyan-300" />
                  <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.25em] text-cyan-200">
                    {t("upload.console.dropzone.dragging")}
                  </p>
                </div>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="flex min-h-[330px] flex-col">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-slate-600">
                {t("upload.console.paste.heading")}
              </span>
              <span
                className={cn(
                  "font-mono text-[8px] tracking-[0.12em]",
                  pasteValue.length >= 120 ? "text-emerald-300/70" : "text-slate-700",
                )}
              >
                {pasteValue.length} / 120 {t("upload.console.paste.minChars")}
              </span>
            </div>
            <div className="relative flex-1">
              <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2">
                <span className="font-mono text-[9px] text-cyan-300/45">&gt;</span>
                <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-slate-700">
                  {t("upload.console.paste.placeholderLabel")}
                </span>
              </div>
              <textarea
                value={pasteValue}
                onChange={(event) => setPasteValue(event.target.value)}
                disabled={isParsing}
                spellCheck={false}
                placeholder={t("upload.console.paste.placeholder")}
                className="min-h-[250px] w-full resize-none rounded-xl border border-white/[0.08] bg-surface/80 px-3.5 pb-4 pt-10 font-mono text-[11px] leading-6 text-slate-300 outline-none transition-colors placeholder:text-slate-700 focus:border-cyan-400/35 focus:bg-cyan-400/[0.015]"
              />
              <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between">
                <span className="font-mono text-[7.5px] uppercase tracking-[0.16em] text-slate-700">
                  {t("upload.console.paste.tip")}
                </span>
                <span className="font-mono text-[7.5px] text-slate-700">UTF-8</span>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between gap-4">
              <span className="hidden items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.13em] text-slate-700 sm:flex">
                <LockKeyhole className="h-3 w-3" />
                {t("upload.console.paste.privacy")}
              </span>
              <Button
                type="button"
                onClick={handlePasteSubmit}
                disabled={pasteValue.trim().length < 120}
                className="w-full sm:w-auto"
              >
                <ScanLine className="h-3.5 w-3.5" />
                {t("upload.console.paste.analyze")}
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.05] bg-black/20 px-4 py-3 font-mono text-[8px] uppercase tracking-[0.16em] text-slate-600 md:px-5">
        <span className="flex items-center gap-2">
          <ShieldCheck className="h-3 w-3 text-emerald-300/60" />
          {t("upload.console.footer.encryption")}
        </span>
        <span className="hidden items-center gap-2 sm:flex">
          <FileText className="h-3 w-3 text-slate-600" />
          {t("pages.upload.parser")}
        </span>
        <span>{t("upload.console.footer.retention")}</span>
      </div>
    </CyberCard>
  );
}

function ParsingState({
  fileName,
  stage,
}: {
  fileName: string;
  stage: number;
}) {
  const { t } = useLanguage();
  const progress = Math.min(94, 20 + stage * 28);

  return (
    <div className="relative flex min-h-[330px] flex-col items-center justify-center overflow-hidden rounded-xl border border-cyan-400/20 bg-surface/80 px-6 py-8">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-30 mask-fade" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-16 animate-scan bg-gradient-to-b from-transparent via-cyan-300/[0.08] to-transparent" />

      <div className="relative mb-7 grid h-24 w-24 place-items-center">
        <span className="absolute inset-0 rounded-full border border-cyan-300/15" />
        <span className="absolute inset-2 rounded-full border border-dashed border-cyan-300/30 animate-[spin_8s_linear_infinite]" />
        <span className="absolute inset-5 rounded-full border border-violet-300/20 animate-[spin_12s_linear_infinite_reverse]" />
        <span className="absolute inset-6 animate-pulse-ring rounded-full border border-cyan-300/35" />
        <ScanLine className="h-8 w-8 text-cyan-300" strokeWidth={1.3} />
      </div>

      <p className="font-mono text-[9px] uppercase tracking-[0.28em] text-cyan-200">
        {t("upload.console.parsing.heading")}
      </p>
      <p className="mt-2 max-w-sm truncate font-mono text-[10px] text-slate-500">
        {fileName || "incoming.envelope"}
      </p>

      <div className="mt-6 w-full max-w-md">
        <div className="h-1 overflow-hidden rounded-full bg-white/[0.055]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-400 transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-4 space-y-2.5">
          {PARSE_STEPS.map((step, index) => {
            const complete = index < stage;
            const active = index === stage;
            return (
              <div
                key={step.label}
                className={cn(
                  "flex items-center gap-3 transition-opacity duration-300",
                  complete || active ? "opacity-100" : "opacity-35",
                )}
              >
                {complete ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-300/80" />
                ) : active ? (
                  <span className="relative flex h-3.5 w-3.5 shrink-0 items-center justify-center">
                    <span className="absolute h-3.5 w-3.5 animate-ping rounded-full bg-cyan-300/30" />
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />
                  </span>
                ) : (
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-slate-700" />
                )}
                <span
                  className={cn(
                    "font-mono text-[8.5px] uppercase tracking-[0.16em]",
                    active ? "text-cyan-200/90" : "text-slate-500",
                  )}
                >
                  {t(step.label)}
                </span>
                <span className="ml-auto hidden font-mono text-[7.5px] uppercase tracking-[0.12em] text-slate-700 sm:block">
                  {t(step.detail)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <p className="mt-6 font-mono text-[7.5px] uppercase tracking-[0.2em] text-slate-700 terminal-cursor">
        {t("upload.console.parsing.keepOpen")}
      </p>
    </div>
  );
}
