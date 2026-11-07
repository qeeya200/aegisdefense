"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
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
import { PERSONA_PROFILES } from "@/lib/personas";
import { cn } from "@/lib/utils";
import type {
  AccountUser,
  DefenseRoomMessage,
  DefenseRoomPhase,
  MentorPersonaProfile,
} from "@/types";
import { PERSONA_ICONS } from "./persona-visuals";

interface DefenseTranscriptProps {
  projectTitle: string;
  viewer: AccountUser | null;
  messages: DefenseRoomMessage[];
  phase: DefenseRoomPhase;
  activeAgent: MentorPersonaProfile | null;
  openingAgent: MentorPersonaProfile;
  error: string | null;
  busy: boolean;
  onOpen: () => void;
  onRetry: () => void;
}

export function DefenseTranscript({
  projectTitle,
  viewer,
  messages,
  phase,
  activeAgent,
  openingAgent,
  error,
  busy,
  onOpen,
  onRetry,
}: DefenseTranscriptProps) {
  const { t, dictionary, language } = useLanguage();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<PreviewImage | null>(null);

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
  }, [messages, phase, error]);

  const roundByAssistant = new Map<string, number>();
  let round = 0;
  for (const message of messages) {
    if (message.role === "assistant") {
      round += 1;
      roundByAssistant.set(message.id, round);
    }
  }

  const isEmpty = messages.length === 0;

  return (
    <>
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 md:px-6"
      >
      <div className="mb-5 h-px bg-gradient-to-r from-transparent via-white/[0.07] to-transparent" />

      {isEmpty && phase === "thinking" ? (
        <div className="flex min-h-[430px] flex-col justify-center">
          <ThinkingRow agent={activeAgent ?? openingAgent} />
        </div>
      ) : isEmpty ? (
        <div className="flex min-h-[430px] flex-col items-center justify-center px-2 text-center">
          <div className="relative mb-6 grid h-20 w-20 place-items-center">
            <span className="absolute inset-0 rounded-full border border-cyan-300/15" />
            <span className="absolute inset-0 animate-[spin_24s_linear_infinite] rounded-full border border-dashed border-cyan-300/20" />
            <span className="absolute inset-3 animate-pulse-ring rounded-full border border-cyan-300/25" />
            <span className="absolute inset-4 rotate-45 rounded-xl border border-cyan-300/25 bg-surface/90 shadow-[0_0_34px_-10px_rgba(34,211,238,0.65)]" />
            <ShieldCheck
              className="relative h-6 w-6 text-cyan-200"
              strokeWidth={1.4}
            />
          </div>

          <h3 className="mt-4 max-w-sm text-balance text-xl font-semibold leading-tight tracking-[-0.02em] text-slate-100">
            {t("studio.transcript.emptyTitle")}
          </h3>
          <p className="mt-2.5 max-w-sm text-xs leading-5 text-slate-500">
            {t("studio.transcript.emptyBody")
              .replace("{project}", projectTitle)
              .replace(
                "{callsign}",
                language === "en"
                  ? openingAgent.callsign
                  : dictionary.personas[openingAgent.id].label,
              )}
          </p>

          <Button onClick={onOpen} size="lg" className="mt-6">
            {t("studio.transcript.open")}
            <ArrowRight className="h-4 w-4" />
          </Button>

          <p className="mt-3 font-mono text-[7.5px] uppercase tracking-[0.17em] text-slate-700">
            {language === "en" ? openingAgent.name : dictionary.personas[openingAgent.id].label} ·{" "}
            {dictionary.personas[openingAgent.id].role}
          </p>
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

            const agent = message.agentId
              ? PERSONA_PROFILES[message.agentId]
              : null;
            if (!agent) return null;

            return (
              <AgentBubble
                key={message.id}
                message={message}
                agent={agent}
                round={roundByAssistant.get(message.id) ?? 0}
              />
            );
          })}

          {phase === "thinking" ? (
            <ThinkingRow agent={activeAgent ?? openingAgent} />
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
          <button
            type="button"
            onClick={onRetry}
            disabled={busy}
            className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded border border-rose-300/25 bg-rose-400/[0.08] px-2 font-mono text-[8px] uppercase tracking-[0.14em] text-rose-200 transition-colors hover:bg-rose-400/[0.16] disabled:opacity-40"
          >
            <RotateCcw className="h-3 w-3" />
            {t("studio.transcript.retry")}
          </button>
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
        <div className="mb-1.5 flex items-center justify-end gap-2">
          <span className="font-mono text-[7.5px] uppercase tracking-[0.18em] text-slate-600">
            {t("studio.transcript.candidate")}
          </span>
          <span className="h-1 w-1 rounded-full bg-cyan-300/60" />
        </div>
        <div className="flex items-start gap-2.5">
          <div className="min-w-0 flex-1 rounded-xl rounded-tr-sm border border-cyan-400/25 bg-cyan-400/[0.065] px-4 py-3 text-[13px] leading-6 text-cyan-50/90 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]">
            {hasText ? (
              <p className="whitespace-pre-wrap break-words">{message.content}</p>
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

function AgentBubble({
  message,
  agent,
  round,
}: {
  message: DefenseRoomMessage;
  agent: MentorPersonaProfile;
  round: number;
}) {
  const { t, dictionary, language } = useLanguage();
  const accent = ACCENT_STYLES[agent.accent];
  const copy = dictionary.personas[agent.id];

  return (
    <div className="flex animate-fade-up gap-3">
      <PersonaAvatar agent={agent} />
      <div className="min-w-0 max-w-[86%] flex-1">
        <div className="mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span
            className={cn(
              "font-mono text-[8px] font-semibold uppercase tracking-[0.18em]",
              accent.text,
            )}
          >
            {language === "en" ? agent.callsign : copy.label}
          </span>
          <span className="text-[8px] text-slate-700">·</span>
          <span className="font-mono text-[8px] uppercase tracking-[0.13em] text-slate-600">
            {copy.role}
          </span>
          <span className="ml-auto font-mono text-[7px] uppercase tracking-[0.16em] text-slate-700">
            {t("studio.transcript.round").replace(
              "{round}",
              String(round).padStart(2, "0"),
            )}
          </span>
        </div>

        <div
          className={cn(
            "rounded-xl rounded-tl-sm border px-4 py-3 text-[13px] leading-6 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.03)]",
            message.failed
              ? "border-rose-400/25 bg-rose-400/[0.045] text-rose-100/80"
              : cn(accent.border, "bg-white/[0.018] text-slate-200"),
          )}
        >
          <p className="whitespace-pre-wrap break-words">
            {message.content}
            {message.streaming ? (
              <span
                className="ml-0.5 inline-block h-3.5 w-[6px] translate-y-0.5 animate-pulse"
                style={{ backgroundColor: accent.hex }}
              />
            ) : null}
          </p>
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

function ThinkingRow({ agent }: { agent: MentorPersonaProfile }) {
  const { t, dictionary, language } = useLanguage();
  const accent = ACCENT_STYLES[agent.accent];
  const copy = dictionary.personas[agent.id].status;

  return (
    <div className="flex animate-fade-up gap-3">
      <PersonaAvatar agent={agent} pulse />
      <div className="min-w-0 max-w-[86%] flex-1">
        <div className="mb-1.5 flex items-center gap-2">
          <span
            className={cn(
              "font-mono text-[8px] font-semibold uppercase tracking-[0.18em]",
              accent.text,
            )}
          >
            {language === "en"
              ? agent.callsign
              : dictionary.personas[agent.id].label}
          </span>
          <span className="font-mono text-[8px] uppercase tracking-[0.13em] text-slate-600">
            {t("studio.transcript.formulating")}
          </span>
        </div>

        <div
          className={cn(
            "relative overflow-hidden rounded-xl rounded-tl-sm border border-dashed px-4 py-3",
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
              {copy.thinking}
            </span>
            <span className="relative ml-auto h-px w-16 overflow-hidden bg-white/[0.05]">
              <span
                className="absolute inset-y-0 w-6 animate-pulse"
                style={{
                  background: `linear-gradient(90deg, transparent, ${accent.hex}, transparent)`,
                }}
              />
            </span>
          </div>
          <p className="mt-2 text-[10px] leading-4 text-slate-600">
            {t("studio.transcript.retrieving")}
          </p>
        </div>
      </div>
    </div>
  );
}

function PersonaAvatar({
  agent,
  pulse = false,
}: {
  agent: MentorPersonaProfile;
  pulse?: boolean;
}) {
  const accent = ACCENT_STYLES[agent.accent];
  const Icon = PERSONA_ICONS[agent.id];

  return (
    <span
      className={cn(
        "relative mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg border",
        accent.border,
        accent.bg,
      )}
    >
      {pulse ? (
        <span
          className={cn(
            "absolute inset-0 animate-pulse-ring rounded-lg border",
            accent.border,
          )}
        />
      ) : null}
      <Icon className={cn("h-4 w-4", accent.text)} strokeWidth={1.5} />
      <span
        className={cn(
          "absolute -bottom-0.5 -right-0.5 h-1.5 w-1.5 rounded-full border border-panel",
          accent.dot,
          pulse && "animate-pulse",
        )}
      />
    </span>
  );
}
