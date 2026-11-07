"use client";

import { useState } from "react";
import { ChevronDown, MessagesSquare } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { CyberCard } from "@/components/CyberCard";
import {
  AttachedImageGrid,
  ImageLightbox,
  MessageRichText,
  type PreviewImage,
} from "@/components/ui/ImagePreview";
import { PERSONA_ICONS } from "@/components/studio/persona-visuals";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { ACCENT_STYLES } from "@/lib/agents";
import { PERSONA_PROFILES } from "@/lib/personas";
import type { StoredTranscriptMessage } from "@/lib/report-session";
import type { TranslationKey } from "@/lib/i18n";
import type { JudgeStyle } from "@/types";
import { cn } from "@/lib/utils";

const STYLE_KEYS: Record<JudgeStyle, TranslationKey> = {
  sharp: "judges.styles.sharp",
  encouraging: "judges.styles.encouraging",
  technical: "judges.styles.technical",
};

function formatTime(value: string | undefined, locale: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function DefenseTranscriptReview({
  transcript,
}: {
  transcript?: StoredTranscriptMessage[];
}) {
  const { language, dictionary, t } = useLanguage();
  const [open, setOpen] = useState(true);
  const [preview, setPreview] = useState<PreviewImage | null>(null);

  const locale = language === "cn" ? "zh-CN" : "en-GB";
  const messages = transcript ?? [];
  const exchangeCount = messages.filter(
    (message) => message.role === "assistant",
  ).length;

  return (
    <>
    <CyberCard className="animate-fade-up animate-delay-300">
      <div className="flex flex-wrap items-center gap-2.5 border-b border-line/60 px-5 py-4">
        <span className="grid h-7 w-7 place-items-center rounded border border-cyan-400/20 bg-cyan-400/[0.06]">
          <MessagesSquare
            className="h-3.5 w-3.5 text-cyan-300/80"
            strokeWidth={1.5}
          />
        </span>
        <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-300">
          {t("report.transcript.title")}
        </h2>
        <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-slate-600">
          {exchangeCount} {t("report.transcript.turnUnit")} ·{" "}
          {t("report.transcript.note")}
        </span>
        <span className="hidden h-px flex-1 bg-gradient-to-r from-white/[0.09] to-transparent sm:block" />
        <button
          type="button"
          onClick={() => setOpen((previous) => !previous)}
          aria-expanded={open}
          className="ml-auto flex items-center gap-1.5 rounded-md border border-line/60 bg-elevated/45 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.12em] text-slate-400 transition-colors hover:border-cyan-400/40 hover:text-slate-200 dark:hover:text-slate-200"
        >
          {open
            ? t("report.transcript.collapse")
            : t("report.transcript.expand")}
          <ChevronDown
            className={cn(
              "h-3 w-3 transition-transform duration-200",
              open && "rotate-180",
            )}
            strokeWidth={1.6}
          />
        </button>
      </div>

      {open ? (
        <div className="px-5 py-4">
          {messages.length === 0 ? (
            <p className="rounded-lg border border-dashed border-line/70 px-4 py-6 text-center text-[11px] leading-6 text-slate-600">
              {t("report.transcript.empty")}
            </p>
          ) : (
            <div className="max-h-[520px] space-y-4 overflow-y-auto pr-1">
              {messages.map((message, index) => {
                const isUser = message.role === "user";
                const personaId = message.agentId;
                const profile = personaId ? PERSONA_PROFILES[personaId] : null;
                const copy = personaId ? dictionary.personas[personaId] : null;
                const accent = profile ? ACCENT_STYLES[profile.accent] : null;
                const Icon = personaId ? PERSONA_ICONS[personaId] : MessagesSquare;
                const time = formatTime(message.at, locale);
                const judgeLabel =
                  !isUser && message.judgeName
                    ? language === "cn"
                      ? message.judgeNameZh || message.judgeName
                      : message.judgeName
                    : null;
                const styleLabel =
                  !isUser && message.judgeStyle
                    ? t(STYLE_KEYS[message.judgeStyle])
                    : null;
                const author = isUser
                  ? t("report.transcript.defender")
                  : judgeLabel ??
                    (language === "en"
                      ? profile?.callsign
                      : copy?.label) ??
                    t("report.transcript.judge");

                return (
                  <div
                    key={`${message.role}-${index}`}
                    className={cn(
                      "flex gap-2.5",
                      isUser && "flex-row-reverse",
                    )}
                  >
                    {isUser ? (
                      <span
                        className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded border border-[#2563eb]/25 bg-[#2563eb]/10 text-[#2563eb] dark:border-blue-400/30 dark:bg-blue-400/10 dark:text-blue-300"
                      >
                        <Icon className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </span>
                    ) : judgeLabel ? (
                      <UserAvatar
                        user={{
                          id: message.judgeId,
                          nickname: judgeLabel,
                          avatar: message.judgeAvatar ?? null,
                        }}
                        size="sm"
                        className="mt-0.5"
                      />
                    ) : (
                      <span
                        className={cn(
                          "mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded border",
                          accent
                            ? cn(accent.border, accent.bg, accent.text)
                            : "border-line/60 bg-elevated/45 text-slate-400",
                        )}
                      >
                        <Icon className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </span>
                    )}

                    <div
                      className={cn(
                        "min-w-0 max-w-[82%]",
                        isUser && "text-right",
                      )}
                    >
                      <p className="flex flex-wrap items-center gap-2 font-mono text-[8px] uppercase tracking-[0.14em] text-slate-500">
                        <span className={cn(!isUser && accent?.text)}>
                          {author}
                        </span>
                        {styleLabel ? (
                          <span className="text-slate-600">
                            {styleLabel}
                          </span>
                        ) : null}
                        {time ? (
                          <span className="text-slate-600">{time}</span>
                        ) : null}
                      </p>
                      <div
                        className={cn(
                          "mt-1 rounded-lg border px-3 py-2 text-left text-[11.5px] leading-[1.75]",
                          isUser
                            ? "border-[#2563eb]/25 bg-[#2563eb]/10 text-slate-200 dark:border-blue-400/25 dark:bg-blue-400/10"
                            : "border-line/60 bg-elevated/45 text-slate-300",
                        )}
                      >
                        {message.content.trim() ? (
                          <MessageRichText
                            content={message.content}
                            onOpen={setPreview}
                            imageLabel={t("report.transcript.inlineAlt")}
                          />
                        ) : null}
                        {message.attachments?.length ? (
                          <AttachedImageGrid
                            images={message.attachments}
                            onOpen={setPreview}
                            label={t("report.transcript.imageAlt")}
                            className={
                              message.content.trim() ? "mt-2" : undefined
                            }
                          />
                        ) : null}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : null}
    </CyberCard>

    <ImageLightbox
      image={preview}
      onClose={() => setPreview(null)}
      viewLabel={t("report.transcript.viewImage")}
      closeLabel={t("report.transcript.closeImage")}
    />
    </>
  );
}
