"use client";

import { useEffect, useRef } from "react";
import type { ClipboardEvent } from "react";
import { ImagePlus, Loader2, Send, Square, X } from "lucide-react";
import { Kbd, Textarea } from "@heroui/react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui/Button";
import { Toast } from "@/components/ui/Toast";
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

const KBD_CLASS =
  "h-[18px] min-w-[18px] justify-center px-1 !text-[9px] leading-none tracking-normal";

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

  const composerRef = useRef<HTMLDivElement>(null);

  // Switching tabs and coming back can restore focus to the reply box, which
  // then paints a focus ring even though the user is not typing. Clear that
  // restored focus so the composer only shows focus after an explicit click.
  useEffect(() => {
    const clearRestoredFocus = () => {
      const active = document.activeElement as HTMLElement | null;
      if (
        active &&
        active.tagName === "TEXTAREA" &&
        composerRef.current?.contains(active)
      ) {
        active.blur();
      }
    };
    const handleVisibility = () => {
      if (document.visibilityState === "visible") clearRestoredFocus();
    };

    window.addEventListener("focus", clearRestoredFocus);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      window.removeEventListener("focus", clearRestoredFocus);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  const submit = () => {
    if (canSend) onSend();
  };

  return (
    <div className="relative border-t border-white/[0.06] bg-surface/80 p-3.5 backdrop-blur-xl md:p-4">
      {imageNotice ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-full z-30 flex justify-center px-4 pb-3">
          <Toast
            notice={imageNotice}
            closeLabel={t("common.dismissNotice")}
            onClose={onDismissImageNotice}
          />
        </div>
      ) : null}
      <div
        ref={composerRef}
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
          <div className="flex flex-wrap items-center gap-2 px-4 pt-3">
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
                <Button
                  type="button"
                  variant="primary"
                  size="icon"
                  onClick={() => onRemoveImage(attachment.id)}
                  aria-label={t("studio.composer.removeImage")}
                  title={t("studio.composer.removeImage")}
                  className="absolute -right-px -top-px h-5 w-5 min-w-5 rounded-none rounded-tr-xl rounded-bl-xl bg-[#2563eb] p-0 text-[#ffffff] opacity-0 focus-visible:opacity-100 group-hover/thumb:opacity-100 [@media(hover:none)]:opacity-100"
                >
                  <X className="h-2.5 w-2.5" strokeWidth={2.4} />
                </Button>
              </div>
            ))}
          </div>
        ) : null}

        <div
          className={cn(
            "px-4 pb-2",
            attachments.length > 0 ? "pt-2" : "pt-3",
          )}
        >
          <Textarea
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
            onPaste={(event) =>
              collectClipboardImages(
                event as unknown as ClipboardEvent<HTMLTextAreaElement>,
              )
            }
            isDisabled={locked}
            maxLength={MAX_CHARS}
            minRows={1}
            maxRows={6}
            placeholder={
              locked
                ? t("studio.composer.placeholder.locked")
                : busy
                  ? t("studio.composer.placeholder.busy")
                  : t("studio.composer.placeholder.ready")
            }
            aria-label={t("studio.composer.aria")}
            variant="flat"
            radius="lg"
            classNames={{
              base: "w-full",
              inputWrapper:
                "min-h-[24px] max-h-[156px] border-0 bg-transparent px-0 py-0 shadow-none data-[hover=true]:bg-transparent group-data-[focus=true]:bg-transparent",
              input:
                "text-[13px] leading-6 text-slate-200 placeholder:text-slate-600",
            }}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 px-4 pb-2.5 pt-1.5">
          {value.length > 0 ? (
            <span className="font-mono text-[7.5px] tracking-[0.15em] text-slate-600">
              {value.length}/{MAX_CHARS}
            </span>
          ) : null}
          <div className="ml-auto flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => fileInputRef.current?.click()}
              disabled={
                locked || imageBusy || attachments.length >= MAX_CHAT_IMAGES
              }
              aria-label={t("studio.composer.attachImage")}
              title={t("studio.composer.attachImage")}
              className="h-7 w-7 min-w-7 rounded-md border border-transparent text-slate-500 hover:bg-elevated hover:text-[#2563eb] disabled:cursor-not-allowed disabled:opacity-40 dark:hover:text-[#93c5fd]"
            >
              {imageBusy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ImagePlus className="h-3.5 w-3.5" />
              )}
            </Button>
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
          <Kbd className={KBD_CLASS} keys={["enter"]} />
          <span>{t("studio.composer.hintSend")}</span>
        </span>
        <span className="hidden items-center gap-1.5 sm:flex">
          <Kbd className={KBD_CLASS} keys={["shift"]} />
          <Kbd className={KBD_CLASS} keys={["enter"]} />
          <span>{t("studio.composer.hintNewline")}</span>
        </span>
        <span className="hidden items-center gap-1.5 lg:flex">
          <Kbd className={KBD_CLASS} keys={["ctrl"]}>
            V
          </Kbd>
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
