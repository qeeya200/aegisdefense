"use client";

import { useEffect, useRef } from "react";
import type { ClipboardEvent } from "react";
import {
  AlertTriangle,
  ImagePlus,
  Loader2,
  Send,
  Square,
  Terminal,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui/Button";
import { VoiceInputButton } from "@/components/ui/VoiceInputButton";
import { MAX_CHAT_IMAGES } from "@/lib/chat-images";
import { cn } from "@/lib/utils";
import type { ChatImageAttachment } from "@/types";

interface DefenseComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onStop: () => void;
  busy: boolean;
  locked: boolean;
  round: number;
  attachments: ChatImageAttachment[];
  imageBusy: boolean;
  imageNotice: { id: number; message: string } | null;
  onAddImages: (files: File[]) => void;
  onRemoveImage: (id: string) => void;
  onDismissImageNotice: () => void;
}

const MAX_CHARS = 4_000;

export function DefenseComposer({
  value,
  onChange,
  onSend,
  onStop,
  busy,
  locked,
  round,
  attachments,
  imageBusy,
  imageNotice,
  onAddImages,
  onRemoveImage,
  onDismissImageNotice,
}: DefenseComposerProps) {
  const { t } = useLanguage();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canSend =
    !busy &&
    !imageBusy &&
    !locked &&
    (value.trim().length > 0 || attachments.length > 0);

  const collectClipboardImages = (
    event: ClipboardEvent<HTMLTextAreaElement>,
  ) => {
    if (locked) return;

    const items = event.clipboardData?.items;
    if (!items) return;

    const files: File[] = [];
    for (const item of Array.from(items)) {
      if (item.kind !== "file" || !item.type.startsWith("image/")) continue;
      const file = item.getAsFile();
      if (file) files.push(file);
    }

    if (files.length > 0) {
      event.preventDefault();
      onAddImages(files);
    }
  };

  useEffect(() => {
    const element = textareaRef.current;
    if (!element) return;
    element.style.height = "0px";
    element.style.height = `${Math.min(element.scrollHeight, 156)}px`;
  }, [value]);

  const submit = () => {
    if (canSend) onSend();
  };

  return (
    <div className="relative border-t border-white/[0.06] bg-surface/80 p-3.5 backdrop-blur-xl md:p-4">
      {imageNotice ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-full z-30 flex justify-center px-4 pb-3">
          <ImageNoticeToast
            notice={imageNotice}
            closeLabel={t("studio.composer.dismissNotice")}
            onClose={onDismissImageNotice}
          />
        </div>
      ) : null}
      <div
        className={cn(
          "group relative rounded-xl border bg-black/35 transition-colors duration-300",
          locked
            ? "border-white/[0.06]"
            : "border-white/[0.1] focus-within:border-cyan-400/40",
        )}
      >
        <span className="pointer-events-none absolute left-0 top-0 h-3 w-3 rounded-tl-xl border-l border-t border-cyan-300/25" />
        <span className="pointer-events-none absolute bottom-0 right-0 h-3 w-3 rounded-br-xl border-b border-r border-cyan-300/20" />

        {attachments.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2 px-3.5 pt-3">
            {attachments.map((attachment) => (
              <div
                key={attachment.id}
                className="group/thumb relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-white/[0.12] bg-[#ffffff] shadow-sm dark:bg-[#0b1220]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={attachment.dataUrl}
                  alt={attachment.name ?? t("studio.composer.previewLabel")}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => onRemoveImage(attachment.id)}
                  aria-label={t("studio.composer.removeImage")}
                  title={t("studio.composer.removeImage")}
                  className="absolute -right-px -top-px grid h-5 w-5 place-items-center rounded-tr-xl rounded-bl-xl bg-[#2563eb] text-[#ffffff] opacity-0 transition-all duration-150 focus-visible:opacity-100 group-hover/thumb:opacity-100 [@media(hover:none)]:opacity-100"
                >
                  <X className="h-2.5 w-2.5" strokeWidth={2.4} />
                </button>
              </div>
            ))}
          </div>
        ) : null}

        <div
          className={cn(
            "flex items-start gap-3 px-3.5",
            attachments.length > 0 ? "pt-2" : "pt-3",
          )}
        >
          <Terminal
            className="mt-1 h-3.5 w-3.5 shrink-0 text-cyan-300/50"
            strokeWidth={1.6}
          />
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(event) =>
              onChange(event.target.value.slice(0, MAX_CHARS))
            }
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault();
                submit();
              }
            }}
            onPaste={collectClipboardImages}
            disabled={locked}
            rows={1}
            maxLength={MAX_CHARS}
            placeholder={
              locked
                ? t("studio.composer.placeholder.locked")
                : busy
                  ? t("studio.composer.placeholder.busy")
                  : t("studio.composer.placeholder.ready")
            }
            aria-label={t("studio.composer.aria")}
            className="max-h-[156px] min-h-[44px] w-full resize-none bg-transparent text-[13px] leading-6 text-slate-200 placeholder:text-slate-600 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 px-3.5 pb-2.5 pt-1.5">
          {value.length > 0 ? (
            <span className="font-mono text-[7.5px] tracking-[0.15em] text-slate-600">
              {value.length}/{MAX_CHARS}
            </span>
          ) : null}
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={
                locked || imageBusy || attachments.length >= MAX_CHAT_IMAGES
              }
              aria-label={t("studio.composer.attachImage")}
              title={t("studio.composer.attachImage")}
              className="grid h-7 w-7 place-items-center rounded-md border border-transparent text-slate-500 transition-colors hover:bg-elevated hover:text-[#2563eb] disabled:cursor-not-allowed disabled:opacity-40 dark:hover:text-[#93c5fd]"
            >
              {imageBusy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ImagePlus className="h-3.5 w-3.5" />
              )}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/bmp"
              multiple
              className="sr-only"
              onChange={(event) => {
                const files = event.currentTarget.files;
                if (files && files.length > 0) {
                  onAddImages(Array.from(files));
                }
                event.currentTarget.value = "";
              }}
            />
            <VoiceInputButton
              value={value}
              onChange={onChange}
              disabled={locked}
              maxLength={MAX_CHARS}
            />
            {busy ? (
              <Button variant="subtle" size="sm" onClick={onStop}>
                <Square className="h-3 w-3" />
                {t("studio.composer.stop")}
              </Button>
            ) : (
              <Button size="sm" onClick={onSend} disabled={!canSend}>
                <Send className="h-3 w-3" />
                {t("studio.composer.transmit")}
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[7.5px] tracking-[0.15em] text-slate-500">
        <span className="hidden items-center gap-1.5 sm:flex">
          <Kbd>Enter</Kbd>
          <span>{t("studio.composer.hintSend")}</span>
        </span>
        <span className="hidden items-center gap-1.5 sm:flex">
          <Kbd>Shift</Kbd>
          <span>+</span>
          <Kbd>Enter</Kbd>
          <span>{t("studio.composer.hintNewline")}</span>
        </span>
        <span className="hidden items-center gap-1.5 lg:flex">
          <Kbd>Ctrl</Kbd>
          <span>+</span>
          <Kbd>V</Kbd>
          <span>{t("studio.composer.hintPaste")}</span>
        </span>
        <span className="ml-auto">
          {t("studio.composer.round")}{" "}
          <span className="text-slate-500">
            {String(Math.max(round, 1)).padStart(2, "0")}
          </span>
        </span>
      </div>
    </div>
  );
}

function Kbd({ children }: { children: string }) {
  return (
    <kbd className="rounded border border-line/50 bg-elevated px-1.5 py-0.5 font-mono text-[7.5px] leading-none tracking-normal text-white">
      {children}
    </kbd>
  );
}

function ImageNoticeToast({
  notice,
  closeLabel,
  onClose,
}: {
  notice: { id: number; message: string };
  closeLabel: string;
  onClose: () => void;
}) {
  useEffect(() => {
    const timer = window.setTimeout(onClose, 3_800);
    return () => window.clearTimeout(timer);
  }, [notice.id, onClose]);

  return (
    <div
      key={notice.id}
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
      className="pointer-events-auto flex w-full max-w-[22rem] animate-fade-up items-start gap-2.5 rounded-xl border border-[#e2e8f0] bg-[#ffffff] px-3 py-2.5 text-[12px] leading-5 text-[#0f172a] shadow-lg dark:border-[#1e293b] dark:bg-[#0f172a]/90 dark:text-[#f1f5f9] dark:shadow-2xl dark:backdrop-blur-xl"
    >
      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-lg border border-[#bfdbfe] bg-[#eff6ff] text-[#2563eb] dark:border-[#2563eb]/35 dark:bg-[#2563eb]/15 dark:text-[#93c5fd]">
        <AlertTriangle className="h-3 w-3" strokeWidth={2} />
      </span>
      <p className="min-w-0 flex-1">{notice.message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
        className="-mr-1 -mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg text-[#64748b] transition-colors hover:bg-[#f1f5f9] hover:text-[#0f172a] dark:text-[#94a3b8] dark:hover:bg-white/[0.06] dark:hover:text-[#f1f5f9]"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}
