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
} from "lucide-react";
import { CyberCard } from "@/components/CyberCard";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Tab, Tabs, Textarea } from "@heroui/react";
import { VoiceInputButton } from "@/components/ui/VoiceInputButton";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonVariants } from "@/components/ui/Button";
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
        </div>
        <Badge
          tone={isParsing ? "cyan" : "amber"}
          dot
          pulse={isParsing}
        >
          {isParsing
            ? t("upload.console.status.decoding")
            : t("upload.console.status.awaiting")}
        </Badge>
      </div>

      <div className="p-4 md:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Tabs
            aria-label={t("upload.console.tabs.mode")}
            selectedKey={mode}
            onSelectionChange={(key) => onModeChange(key as InputMode)}
            isDisabled={isParsing}
            variant="light"
            radius="md"
            classNames={{
              base: "w-auto",
              tabList:
                "h-fit w-auto gap-0 rounded-md border border-white/[0.07] bg-black/30 p-1",
              tab: "h-8 w-auto gap-2 rounded px-3 py-0 font-mono text-[9px] uppercase tracking-[0.16em] data-[hover-unselected=true]:opacity-100",
              tabContent:
                "gap-2 text-slate-600 group-data-[selected=true]:text-cyan-200 group-data-[hover-unselected=true]:text-slate-300",
              cursor:
                "rounded bg-cyan-400/[0.12] shadow-[inset_0_0_0_1px_rgba(34,211,238,0.18)]",
              panel: "hidden",
            }}
          >
            <Tab
              key="upload"
              title={
                <span className="flex items-center gap-2">
                  <Upload className="h-3 w-3" />
                  {t("upload.console.tabs.fileUplink")}
                </span>
              }
            />
            <Tab
              key="paste"
              title={
                <span className="flex items-center gap-2">
                  <ClipboardPaste className="h-3 w-3" />
                  {t("upload.console.tabs.rawBrief")}
                </span>
              }
            />
          </Tabs>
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
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onClearError}
              aria-label={t("upload.console.error.dismiss")}
              className="h-6 w-6 min-w-6 rounded p-1 text-rose-300/50 hover:bg-white/[0.04] hover:text-rose-200"
            >
              <X className="h-3.5 w-3.5" />
            </Button>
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
              "group relative flex min-h-[330px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed px-6 py-10 text-center transition-colors duration-200 focus-visible:outline-none",
              dragging
                ? "border-[#2563eb]/60 bg-[#2563eb]/[0.04] dark:border-[#60a5fa]/60"
                : "border-line/50 bg-panel/80 backdrop-blur-sm hover:border-[#2563eb]/40 dark:hover:border-[#60a5fa]/40",
            )}
          >
            <div
              className="pointer-events-none absolute inset-0 bg-grid-pattern mask-fade"
              aria-hidden="true"
            />

            <FileUp
              className={cn(
                "relative h-7 w-7 text-slate-400 transition-transform duration-200",
                dragging ? "-translate-y-0.5" : "group-hover:-translate-y-0.5",
              )}
              strokeWidth={1.5}
            />

            <h2 className="relative mt-5 text-[1.35rem] font-semibold leading-tight tracking-[-0.02em] text-slate-100">
              {dragging
                ? t("upload.console.dropzone.dropHeading")
                : t("upload.console.dropzone.idleHeading")}
            </h2>
            <p className="relative mt-2 max-w-[420px] text-[12.5px] leading-6 text-slate-500">
              {t("upload.console.dropzone.description")}
            </p>

            <span
              className={cn(
                buttonVariants({ variant: "primary", size: "sm" }),
                "relative mt-6",
              )}
            >
              <Upload className="h-3.5 w-3.5" />
              {t("upload.console.dropzone.browse")}
            </span>

            <div className="relative mt-4 flex flex-wrap items-center justify-center gap-x-2 font-mono text-[10px] uppercase tracking-[0.12em] text-slate-500">
              {["PDF", "MARKDOWN", "TEXT"].map((format, index) => (
                <span key={format} className="flex items-center gap-2">
                  {index > 0 ? (
                    <span className="h-1 w-1 rounded-full bg-slate-500/60" />
                  ) : null}
                  {format}
                </span>
              ))}
              <span className="h-1 w-1 rounded-full bg-slate-500/60" />
              <span>{t("upload.console.dropzone.maxSize")}</span>
            </div>

            {dragging ? (
              <div className="pointer-events-none absolute inset-0 grid place-items-center bg-canvas/80">
                <div className="flex flex-col items-center">
                  <FileUp
                    className="h-7 w-7 text-[#2563eb] dark:text-[#60a5fa]"
                    strokeWidth={1.5}
                  />
                  <p className="mt-2 text-[12.5px] font-medium text-slate-500">
                    {t("upload.console.dropzone.dragging")}
                  </p>
                </div>
              </div>

            ) : null}
          </div>
        ) : (
          <div className="flex min-h-[330px] flex-col">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-slate-600">
                {t("upload.console.paste.heading")}
              </span>
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "font-mono text-[8px] tracking-[0.12em]",
                    pasteValue.length >= 120 ? "text-emerald-300/70" : "text-slate-700",
                  )}
                >
                  {pasteValue.length} / 120 {t("upload.console.paste.minChars")}
                </span>
                <VoiceInputButton
                  value={pasteValue}
                  onChange={setPasteValue}
                  disabled={isParsing}
                />
              </div>
            </div>
            <p className="mb-2 font-mono text-[8px] uppercase tracking-[0.16em] text-slate-600">
              {t("upload.console.paste.placeholderLabel")}
            </p>
            <Textarea
              value={pasteValue}
              onChange={(event) => setPasteValue(event.target.value)}
              isDisabled={isParsing}
              spellCheck="false"
              placeholder={t("upload.console.paste.placeholder")}
              radius="lg"
              variant="flat"
              minRows={9}
              classNames={{
                inputWrapper:
                  "min-h-[210px] rounded-xl border border-white/[0.08] bg-panel/80 px-3.5 py-3.5 shadow-none backdrop-blur-sm data-[hover=true]:bg-panel/80 group-data-[focus=true]:border-cyan-400/35 group-data-[focus=true]:bg-panel/80",
                input:
                  "font-mono text-[11px] leading-6 text-slate-300 placeholder:text-slate-700",
              }}
            />
            <div className="mt-2 flex items-center justify-between gap-4">
              <span className="font-mono text-[7.5px] uppercase leading-4 tracking-[0.16em] text-slate-600">
                {t("upload.console.paste.tip")}
              </span>
              <span className="shrink-0 font-mono text-[7.5px] text-slate-600">
                UTF-8
              </span>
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
    <div className="relative flex min-h-[330px] flex-col items-center justify-center overflow-hidden rounded-xl border border-cyan-400/20 bg-panel/80 px-6 py-8 backdrop-blur-sm">
      <div className="pointer-events-none absolute inset-0 bg-grid-pattern mask-fade" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-16 animate-scan bg-gradient-to-b from-transparent via-cyan-300/[0.08] to-transparent" />

      <div className="relative mb-7 grid h-24 w-24 place-items-center">
        <span className="absolute inset-0 rounded-full border border-cyan-300/15" />
        <span className="absolute inset-2 rounded-full border border-dashed border-cyan-300/30 animate-[spin_8s_linear_infinite]" />
        <span className="absolute inset-5 rounded-full border border-cyan-300/20 animate-[spin_12s_linear_infinite_reverse]" />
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
            className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-cyan-300 transition-all duration-500 ease-out"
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
