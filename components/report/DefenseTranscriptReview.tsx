"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { MessagesSquare } from "lucide-react";
import { Accordion, AccordionItem, Divider } from "@heroui/react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { CyberCard } from "@/components/CyberCard";
import {
  AttachedImageGrid,
  ImageLightbox,
  MessageRichText,
  type PreviewImage,
} from "@/components/ui/ImagePreview";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { META_TAG_CLASS } from "@/components/studio/DefenseTranscript";
import { ThreadFrame } from "@/components/studio/ThreadFrame";
import {
  collapseThreadWindow,
  groupTranscriptByThread,
} from "@/lib/defense-threads";
import { getSystemJudge } from "@/lib/judges";
import type { StoredTranscriptMessage } from "@/lib/report-session";
import type { TranslationKey } from "@/lib/i18n";
import type { JudgeStyle } from "@/types";

const THREADS_STORAGE_KEY = "aegis.threads.expanded";

const STYLE_KEYS: Record<JudgeStyle, TranslationKey> = {
  sharp: "judges.styles.sharp",
  encouraging: "judges.styles.encouraging",
  technical: "judges.styles.technical",
  socratic: "judges.styles.socratic",
  pragmatic: "judges.styles.pragmatic",
  empathetic: "judges.styles.empathetic",
};

export function DefenseTranscriptReview({
  transcript,
  deepInquiryRounds = [],
}: {
  transcript?: StoredTranscriptMessage[];
  deepInquiryRounds?: number[];
}) {
  const { language, t } = useLanguage();
  const [open, setOpen] = useState(true);
  const openRef = useRef(open);
  openRef.current = open;
  const [preview, setPreview] = useState<PreviewImage | null>(null);
  const [expandAll, setExpandAll] = useState(false);
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (window.sessionStorage.getItem(THREADS_STORAGE_KEY) === "1") {
      setExpandAll(true);
    }
  }, []);

  useEffect(() => {
    // Printing must always include the full transcript, even when the reader
    // collapsed the panel. `flushSync` makes the expansion part of the same
    // frame the browser snapshots, then the previous state is restored.
    let previous = true;
    const beforePrint = () => {
      previous = openRef.current;
      if (!previous) flushSync(() => setOpen(true));
    };
    const afterPrint = () => {
      if (!previous) flushSync(() => setOpen(false));
    };

    window.addEventListener("beforeprint", beforePrint);
    window.addEventListener("afterprint", afterPrint);
    return () => {
      window.removeEventListener("beforeprint", beforePrint);
      window.removeEventListener("afterprint", afterPrint);
    };
  }, []);

  const messages = transcript ?? [];
  const exchangeCount = messages.filter(
    (message) => message.role === "assistant" && !message.wrapUp,
  ).length;

  // Mirror the live transcript: wrap-up turns close a round instead of
  // opening one, so they do not advance the round counter.
  const roundByMessage = new Map<StoredTranscriptMessage, number>();
  let round = 0;
  messages.forEach((message) => {
    if (message.role === "assistant" && !message.wrapUp) {
      round += 1;
      roundByMessage.set(message, round);
    }
  });

  const threads = groupTranscriptByThread(
    messages,
    (message) => message.judgeId ?? null,
  );

  return (
    <>
      <CyberCard className="print-flow animate-fade-up animate-delay-300">
        <Accordion
          selectionMode="single"
          selectedKeys={open ? ["transcript"] : []}
          onSelectionChange={(keys) => {
            if (keys === "all") {
              setOpen(true);
              return;
            }
            setOpen(keys.size > 0);
          }}
          className="px-0"
          itemClasses={{
            base: "px-0",
            trigger: "px-5 py-4",
            content: "px-5 pb-4 pt-0",
          }}
        >
          <AccordionItem
            key="transcript"
            aria-label={t("report.transcript.title")}
            className="border-b-0"
            classNames={{ title: "w-full" }}
            title={
              <span className="flex w-full flex-wrap items-center gap-2.5">
                <span className="grid h-7 w-7 place-items-center rounded border border-cyan-400/20 bg-cyan-400/[0.06]">
                  <MessagesSquare
                    className="h-3.5 w-3.5 text-cyan-300/80"
                    strokeWidth={1.5}
                  />
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-300">
                  {t("report.transcript.title")}
                </span>
                <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-slate-600">
                  {exchangeCount} {t("report.transcript.turnUnit")} ·{" "}
                  {t("report.transcript.note")}
                </span>
                <span className="ml-auto flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.12em] text-slate-400 print:hidden">
                  {open
                    ? t("report.transcript.collapse")
                    : t("report.transcript.expand")}
                </span>
              </span>
            }
          >
            {messages.length === 0 ? (
              <p className="rounded-lg border border-dashed border-line/70 px-4 py-6 text-center text-[11px] leading-6 text-slate-600">
                {t("report.transcript.empty")}
              </p>
            ) : (
              <div className="print-expand max-h-[520px] space-y-5 overflow-y-auto pr-1">
                {threads.length > 1 ? (
                  <div className="flex justify-end print:hidden">
                    <button
                      type="button"
                      onClick={() => setExpandAll((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.02] px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.14em] text-slate-500 transition-colors hover:border-[#2563eb]/35 hover:text-slate-300"
                    >
                      {expandAll
                        ? t("studio.transcript.thread.collapseAll")
                        : t("studio.transcript.thread.expandAll")}
                    </button>
                  </div>
                ) : null}

                {threads.map((thread) => {
                  const root = thread.rootQuestion;
                  const speakerName =
                    (language === "cn"
                      ? root.judgeNameZh || root.judgeName
                      : root.judgeName) ?? null;
                  const avatar = thread.judgeId
                    ? getSystemJudge(thread.judgeId)?.avatar ?? null
                    : null;
                  const expanded = overrides[thread.id] ?? expandAll;
                  const hiddenCount = collapseThreadWindow(
                    thread.messages,
                  ).hiddenCount;

                  return (
                    <ThreadFrame
                      key={thread.id}
                      thread={thread}
                      expanded={expanded}
                      onToggle={() =>
                        setOverrides((prev) => ({
                          ...prev,
                          [thread.id]: !expanded,
                        }))
                      }
                      avatar={
                        <UserAvatar
                          user={{
                            id: thread.judgeId ?? "judge",
                            nickname: speakerName,
                            avatar: root.judgeAvatar ?? avatar,
                          }}
                          size="sm"
                          className="h-7 w-7"
                        />
                      }
                      name={speakerName ?? t("report.transcript.judge")}
                      roundsLabel={t("studio.transcript.round").replace(
                        "{round}",
                        String(thread.rounds),
                      )}
                      expandLabel={t(
                        "studio.transcript.thread.expand",
                      ).replace("{count}", String(hiddenCount))}
                      collapseLabel={t("studio.transcript.thread.collapse")}
                      render={(message) => {
                        if (message.role === "user") {
                          return (
                            <CandidateRow
                              message={message}
                              onPreview={setPreview}
                            />
                          );
                        }

                        const speakerRound =
                          roundByMessage.get(message) ?? 0;
                        const rowName =
                          (language === "cn"
                            ? message.judgeNameZh || message.judgeName
                            : message.judgeName) ?? null;
                        const isCustom = message.judgeId
                          ? !message.judgeId.startsWith("system:")
                          : false;

                        return (
                          <>
                            {deepInquiryRounds.includes(speakerRound) ? (
                              <DeepInquiryDivider />
                            ) : null}
                            <JudgeRow
                              message={message}
                              round={speakerRound}
                              speakerName={rowName}
                              isCustom={isCustom}
                              onPreview={setPreview}
                            />
                          </>
                        );
                      }}
                    />
                  );
                })}
              </div>
            )}
          </AccordionItem>
        </Accordion>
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

function DeepInquiryDivider() {
  const { t } = useLanguage();

  return (
    <div className="flex items-center gap-3 py-1">
      <Divider className="flex-1 bg-white/[0.06] dark:bg-white/[0.08]" />
      <span className="shrink-0 font-mono text-[8px] uppercase tracking-[0.18em] text-[#2563eb] dark:text-[#93c5fd]">
        {t("studio.room.deepInquiry.started")}
      </span>
      <Divider className="flex-1 bg-white/[0.06] dark:bg-white/[0.08]" />
    </div>
  );
}

function CandidateRow({
  message,
  onPreview,
}: {
  message: StoredTranscriptMessage;
  onPreview: (image: PreviewImage) => void;
}) {
  const { t } = useLanguage();
  const hasText = message.content.trim().length > 0;

  return (
    <div className="chat-message flex animate-fade-up justify-end">
      <div className="max-w-[88%]">
        <div className="mb-1.5 flex items-center justify-end">
          <span className="font-mono text-[7.5px] uppercase tracking-[0.18em] text-slate-600">
            {t("studio.transcript.candidate")}
          </span>
        </div>
        <div className="flex items-start gap-2.5">
          <div className="min-w-0 flex-1 rounded-xl border border-cyan-400/25 bg-cyan-400/[0.065] px-4 py-3 text-[13px] leading-6 text-cyan-50/90 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]">
            {hasText ? (
              <MessageRichText
                content={message.content}
                onOpen={onPreview}
                imageLabel={t("report.transcript.inlineAlt")}
              />
            ) : null}
            {message.attachments?.length ? (
              <AttachedImageGrid
                images={message.attachments}
                onOpen={onPreview}
                label={t("report.transcript.imageAlt")}
                className={hasText ? "mt-2.5" : undefined}
              />
            ) : null}
          </div>
          <UserAvatar
            user={{
              id: "candidate",
              nickname: t("studio.transcript.candidate"),
              avatar: null,
            }}
            size="md"
          />
        </div>
      </div>
    </div>
  );
}

function JudgeRow({
  message,
  round,
  speakerName,
  isCustom,
  onPreview,
}: {
  message: StoredTranscriptMessage;
  round: number;
  speakerName: string | null;
  isCustom: boolean;
  onPreview: (image: PreviewImage) => void;
}) {
  const { t } = useLanguage();
  const hasText = message.content.trim().length > 0;
  const styleLabel = message.judgeStyle
    ? t(STYLE_KEYS[message.judgeStyle])
    : null;
  // Older archived transcripts stored no avatar; fall back to the live preset
  // so system judges always show their portrait.
  const fallbackAvatar = message.judgeId
    ? getSystemJudge(message.judgeId)?.avatar ?? null
    : null;

  return (
    <div className="chat-message flex animate-fade-up gap-3">
      <UserAvatar
        user={{
          id: message.judgeId ?? "judge",
          nickname: speakerName,
          avatar: message.judgeAvatar ?? fallbackAvatar,
        }}
        size="md"
        className="mt-0.5"
      />
      <div className="min-w-0 max-w-[86%] flex-1">
        <div className="mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-mono text-[8px] font-semibold uppercase tracking-[0.18em] text-cyan-300">
            {speakerName ?? t("report.transcript.judge")}
          </span>
          {styleLabel ? (
            <span className={META_TAG_CLASS}>{styleLabel}</span>
          ) : null}
          {isCustom ? (
            <span className={META_TAG_CLASS}>
              {t("judges.defense.customBadge")}
            </span>
          ) : null}
          {!message.wrapUp && round > 0 ? (
            <span className="ml-auto font-mono text-[7px] uppercase tracking-[0.16em] text-slate-700">
              {t("studio.transcript.round").replace(
                "{round}",
                String(round).padStart(2, "0"),
              )}
            </span>
          ) : null}
        </div>

        <div className="rounded-xl border border-cyan-400/30 bg-white/[0.018] px-4 py-3 text-[13px] leading-6 text-slate-200 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.03)]">
          {hasText ? (
            <MessageRichText
              content={message.content}
              onOpen={onPreview}
              imageLabel={t("report.transcript.inlineAlt")}
            />
          ) : null}
          {message.attachments?.length ? (
            <AttachedImageGrid
              images={message.attachments}
              onOpen={onPreview}
              label={t("report.transcript.imageAlt")}
              className={hasText ? "mt-2.5" : undefined}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
