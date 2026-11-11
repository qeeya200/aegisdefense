"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Copy,
  FileText,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  AttachedImageGrid,
  ImageLightbox,
  type PreviewImage,
} from "@/components/ui/ImagePreview";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { ACCENT_STYLES } from "@/lib/agents";
import { judgeName, stripJudgeSpeakerTag } from "@/lib/judges";
import type { TranslationKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type {
  AccountUser,
  DefenseDeepInquiry,
  DefenseRoomMessage,
  DefenseRoomPhase,
  JudgeProfile,
  JudgeStyle,
} from "@/types";

const STYLE_KEYS: Record<JudgeStyle, TranslationKey> = {
  sharp: "judges.styles.sharp",
  encouraging: "judges.styles.encouraging",
  technical: "judges.styles.technical",
  socratic: "judges.styles.socratic",
  pragmatic: "judges.styles.pragmatic",
  empathetic: "judges.styles.empathetic",
};

export const META_TAG_CLASS =
  "rounded-full border border-white/[0.08] bg-white/[0.03] px-1.5 py-0.5 font-mono text-[7px] uppercase tracking-[0.12em] text-slate-500";

interface DefenseTranscriptProps {
  projectTitle: string;
  viewer: AccountUser | null;
  judges: JudgeProfile[];
  activeJudge: JudgeProfile | null;
  judgingJudge?: JudgeProfile | null;
  deepInquiry?: DefenseDeepInquiry | null;
  deepInquiryStartRounds?: number[];
  messages: DefenseRoomMessage[];
  phase: DefenseRoomPhase;
  error: string | null;
  busy: boolean;
  onOpen: () => void;
  onRetry: () => void;
}

export function DefenseTranscript({
  projectTitle,
  viewer,
  judges,
  activeJudge,
  judgingJudge = null,
  deepInquiry = null,
  deepInquiryStartRounds = [],
  messages,
  phase,
  error,
  busy,
  onOpen,
  onRetry,
}: DefenseTranscriptProps) {
  const { t } = useLanguage();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<PreviewImage | null>(null);
  const openingJudge = judgingJudge ?? activeJudge ?? judges[0] ?? null;

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
  }, [messages, phase, error]);

  const roundByAssistant = new Map<string, number>();
  let round = 0;
  for (const message of messages) {
    if (message.role === "assistant" && !message.wrapUp) {
      round += 1;
      roundByAssistant.set(message.id, round);
    }
  }

  const isEmpty = messages.length === 0;

  return (
    <>
      <div
        ref={scrollRef}
        className={cn(
          "flex-1 overflow-y-auto overscroll-contain px-4 pb-5 md:px-6",
          !deepInquiry && "pt-5",
        )}
      >
      {deepInquiry ? (
        <div className="sticky top-0 z-10 -mx-4 mb-4 flex items-center gap-2.5 border-l-2 border-[#2563eb]/45 bg-panel/90 px-4 py-2 backdrop-blur-md dark:border-[#3b82f6]/50 md:-mx-6 md:px-6">
          <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-[#2563eb] dark:text-[#93c5fd]">
            {t("studio.room.deepInquiry.badge")}
          </span>
          {deepInquiry.trigger ? (
            <span className="min-w-0 flex-1 truncate text-[11px] text-slate-500">
              {t("studio.room.deepInquiry.focus").replace(
                "{trigger}",
                deepInquiry.trigger,
              )}
            </span>
          ) : null}
        </div>
      ) : null}

      {isEmpty && phase === "thinking" ? (
        <div className="flex min-h-[430px] flex-col justify-center">
          {openingJudge ? <JudgeThinkingRow judge={openingJudge} /> : null}
        </div>
      ) : isEmpty ? (
        <div className="relative isolate flex min-h-[430px] flex-col items-center justify-center overflow-hidden px-2 text-center">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-grid-pattern mask-fade" />

          <span className="grid h-12 w-12 place-items-center rounded-full border border-line/60">
            <ShieldCheck
              className="h-5 w-5 text-slate-500"
              strokeWidth={1.5}
            />
          </span>

          <h3 className="mt-5 max-w-sm text-balance text-lg font-semibold leading-tight tracking-[-0.02em] text-slate-100">
            {t("studio.transcript.emptyTitle")}
          </h3>
          <p className="mt-2 max-w-sm text-pretty text-xs leading-5 text-slate-400">
            <FileText className="mr-1.5 inline-block h-3.5 w-3.5 shrink-0 align-[-2px] text-slate-300" />
            <span className="font-medium text-slate-300">{projectTitle}</span>{" "}
            {t("studio.transcript.emptyBody")}
          </p>

          <Button
            onClick={onOpen}
            size="md"
            className="mt-6"
            disabled={judges.length === 0}
            title={
              judges.length === 0 ? t("judges.squad.empty") : undefined
            }
          >
            {t("studio.transcript.open")}
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      ) : (
        <div className="space-y-5">
          {messages.map((message) => {
            if (message.role === "user") {
              return (
                <UserBubble
                  key={message.id}
                  message={message}
                  viewer={viewer}
                  onPreview={setPreview}
                />
              );
            }

            // Never fall back to the rotating "next" speaker here: it changes
            // between rounds and would relabel historical bubbles.
            const speaker = message.judge ?? judges[0] ?? null;
            if (!speaker) return null;

            const round = roundByAssistant.get(message.id) ?? 0;

            return (
              <Fragment key={message.id}>
                {deepInquiryStartRounds.includes(round) ? (
                  <div className="flex items-center gap-3 py-1">
                    <span className="h-px flex-1 bg-white/[0.06] dark:bg-white/[0.08]" />
                    <span className="shrink-0 font-mono text-[8px] uppercase tracking-[0.18em] text-[#2563eb] dark:text-[#93c5fd]">
                      {t("studio.room.deepInquiry.started")}
                    </span>
                    <span className="h-px flex-1 bg-white/[0.06] dark:bg-white/[0.08]" />
                  </div>
                ) : null}
                <JudgeBubble message={message} judge={speaker} round={round} />
              </Fragment>
            );
          })}

          {phase === "thinking" && openingJudge ? (
            <JudgeThinkingRow judge={openingJudge} />
          ) : null}
        </div>
      )}

      {error ? (
        <div
          role="alert"
          className="mt-5 flex items-start gap-3 rounded-lg border border-rose-400/20 bg-rose-400/[0.055] px-3.5 py-3"
        >
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-300" />
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-rose-300/80">
              {t("studio.transcript.uplinkError")}
            </p>
            <p className="mt-1 text-xs leading-5 text-rose-100/70">{error}</p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onRetry}
            disabled={busy}
            className="h-7 min-w-0 shrink-0 gap-1.5 rounded border border-rose-300/25 bg-rose-400/[0.08] px-2 font-mono text-[8px] uppercase tracking-[0.14em] text-rose-200 hover:bg-rose-400/[0.16] disabled:opacity-40"
          >
            <RotateCcw className="h-3 w-3" />
            {t("studio.transcript.retry")}
          </Button>
        </div>
      ) : null}
      </div>

      <ImageLightbox
        image={preview}
        onClose={() => setPreview(null)}
        viewLabel={t("report.transcript.viewImage")}
        closeLabel={t("report.transcript.closeImage")}
      />
    </>
  );
}

function CopyButton({ text }: { text: string }) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }

    setCopied(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1600);
  };

  const label = copied
    ? t("studio.transcript.copied")
    : t("studio.transcript.copy");

  return (
    <button
      type="button"
      onClick={() => void copy()}
      title={label}
      aria-label={label}
      className={cn(
        "inline-flex items-center rounded px-1 py-0.5 transition-colors",
        copied
          ? "text-emerald-300/80"
          : "text-slate-600 hover:text-slate-300",
      )}
    >
      {copied ? (
        <Check className="h-3 w-3" />
      ) : (
        <Copy className="h-3 w-3" />
      )}
    </button>
  );
}

function UserBubble({
  message,
  viewer,
  onPreview,
}: {
  message: DefenseRoomMessage;
  viewer: AccountUser | null;
  onPreview: (image: PreviewImage) => void;
}) {
  const { t } = useLanguage();
  const hasText = message.content.trim().length > 0;
  const identity = viewer ?? {
    id: "guest",
    phone: "",
    nickname: t("account.guest"),
    role: "user" as const,
    avatar: null,
  };

  return (
    <div className="flex animate-fade-up justify-end">
      <div className="max-w-[88%]">
        <div className="mb-1.5 flex items-center justify-end">
          <span className="font-mono text-[7.5px] uppercase tracking-[0.18em] text-slate-600">
            {t("studio.transcript.candidate")}
          </span>
        </div>
        <div className="flex items-start gap-2.5">
          <div className="min-w-0 flex-1 rounded-xl border border-cyan-400/25 bg-cyan-400/[0.065] px-4 py-3 text-[13px] leading-6 text-cyan-50/90 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]">
            {hasText ? (
              <>
                <p className="whitespace-pre-wrap break-words">
                  {message.content}
                </p>
                <div className="mt-1.5 flex justify-end">
                  <CopyButton text={message.content} />
                </div>
              </>
            ) : null}
            {message.attachments?.length ? (
              <AttachedImageGrid
                images={message.attachments}
                onOpen={onPreview}
                label={t("studio.transcript.imageAlt")}
                className={hasText ? "mt-2.5" : undefined}
              />
            ) : null}
          </div>
          <UserAvatar user={identity} size="md" showStatus />
        </div>
      </div>
    </div>
  );
}

function JudgeBubble({
  message,
  judge,
  round,
}: {
  message: DefenseRoomMessage;
  judge: JudgeProfile;
  round: number;
}) {
  const { t, language } = useLanguage();
  const accent = ACCENT_STYLES[judge.accent];
  const name = judgeName(judge, language);
  const content = stripJudgeSpeakerTag(message.content, judge);

  return (
    <div className="flex animate-fade-up gap-3">
      <UserAvatar
        user={{ id: judge.id, nickname: name, avatar: judge.avatar }}
        size="md"
        className="mt-0.5"
      />
      <div className="min-w-0 max-w-[86%] flex-1">
        <div className="mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span
            className={cn(
              "font-mono text-[8px] font-semibold uppercase tracking-[0.18em]",
              accent.text,
            )}
          >
            {name}
          </span>
          <span className={META_TAG_CLASS}>
            {t(STYLE_KEYS[judge.style])}
          </span>
          {!judge.isSystem ? (
            <span className={META_TAG_CLASS}>
              {t("judges.defense.customBadge")}
            </span>
          ) : null}
          {!message.wrapUp ? (
            <span className="ml-auto font-mono text-[7px] uppercase tracking-[0.16em] text-slate-700">
              {t("studio.transcript.round").replace(
                "{round}",
                String(round).padStart(2, "0"),
              )}
            </span>
          ) : null}
        </div>

        <div
          className={cn(
            "rounded-xl border px-4 py-3 text-[13px] leading-6 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.03)]",
            message.failed
              ? "border-rose-400/25 bg-rose-400/[0.045] text-rose-100/80"
              : cn(accent.border, "bg-white/[0.018] text-slate-200"),
          )}
        >
          <p className="whitespace-pre-wrap break-words">
            {content}
            {message.streaming ? (
              <span
                className="ml-0.5 inline-block h-3.5 w-[6px] translate-y-0.5 animate-pulse"
                style={{ backgroundColor: accent.hex }}
              />
            ) : null}
          </p>
          {!message.streaming && content.trim().length > 0 ? (
            <div className="mt-1.5 flex justify-start">
              <CopyButton text={content} />
            </div>
          ) : null}
          {message.failed ? (
            <p className="mt-2 font-mono text-[7.5px] uppercase tracking-[0.15em] text-rose-300/70">
              {t("studio.transcript.interrupted")}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function JudgeThinkingRow({ judge }: { judge: JudgeProfile }) {
  const { t, language } = useLanguage();
  const accent = ACCENT_STYLES[judge.accent];
  const name = judgeName(judge, language);

  return (
    <div className="flex animate-fade-up gap-3">
      <UserAvatar
        user={{ id: judge.id, nickname: name, avatar: judge.avatar }}
        size="md"
        className="mt-0.5"
      />
      <div className="min-w-0 max-w-[86%] flex-1">
        <div className="mb-1.5 flex items-center gap-2">
          <span
            className={cn(
              "font-mono text-[8px] font-semibold uppercase tracking-[0.18em]",
              accent.text,
            )}
          >
            {name}
          </span>
          <span className="font-mono text-[8px] uppercase tracking-[0.13em] text-slate-600">
            {t("judges.defense.preparing")}
          </span>
        </div>

        <div
          className={cn(
            "relative overflow-hidden rounded-xl border border-dashed px-4 py-3",
            accent.border,
            "bg-white/[0.014]",
          )}
        >
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              {[0, 1, 2].map((index) => (
                <span
                  key={index}
                  className={cn(
                    "h-1.5 w-1.5 animate-bounce rounded-full",
                    accent.dot,
                  )}
                  style={{ animationDelay: `${index * 130}ms` }}
                />
              ))}
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.13em] text-slate-500">
              {t(STYLE_KEYS[judge.style])}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}


