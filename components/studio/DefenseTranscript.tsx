"use client";

import { useEffect, useRef } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Radio,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ACCENT_STYLES } from "@/lib/agents";
import {
  PERSONA_LABELS,
  PERSONA_PROFILES,
  PERSONA_STATUS_COPY,
} from "@/lib/personas";
import { cn } from "@/lib/utils";
import type {
  DefenseRoomMessage,
  DefenseRoomPhase,
  MentorPersonaProfile,
} from "@/types";
import { PERSONA_ICONS } from "./persona-visuals";

interface DefenseTranscriptProps {
  projectTitle: string;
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
  messages,
  phase,
  activeAgent,
  openingAgent,
  error,
  busy,
  onOpen,
  onRetry,
}: DefenseTranscriptProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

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
    <div
      ref={scrollRef}
      className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 md:px-6"
    >
      <div className="mb-5 flex items-center gap-3 font-mono text-[8px] uppercase tracking-[0.2em] text-slate-700">
        <span className="h-px flex-1 bg-gradient-to-r from-transparent via-white/[0.07] to-transparent" />
        <span className="flex items-center gap-1.5">
          <Radio className="h-2.5 w-2.5 text-emerald-300/60" />
          Secure channel
        </span>
        <span className="h-px flex-1 bg-gradient-to-r from-transparent via-white/[0.07] to-transparent" />
      </div>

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
            <span className="absolute inset-4 rotate-45 rounded-xl border border-cyan-300/25 bg-[#08101b]/90 shadow-[0_0_34px_-10px_rgba(34,211,238,0.65)]" />
            <ShieldCheck
              className="relative h-6 w-6 text-cyan-200"
              strokeWidth={1.4}
            />
          </div>

          <Badge tone="emerald" dot pulse>
            Channel armed
          </Badge>
          <h3 className="mt-4 max-w-sm text-balance text-xl font-semibold leading-tight tracking-[-0.02em] text-slate-100">
            The dossier is locked. The panel is waiting.
          </h3>
          <p className="mt-2.5 max-w-sm text-xs leading-5 text-slate-500">
            {projectTitle} is indexed and mounted in the retrieval layer.{" "}
            {openingAgent.callsign} opens the interrogation and the others will
            rotate in behind them.
          </p>

          <Button onClick={onOpen} size="lg" className="mt-6">
            Open interrogation
            <ArrowRight className="h-4 w-4" />
          </Button>

          <p className="mt-3 font-mono text-[7.5px] uppercase tracking-[0.17em] text-slate-700">
            {openingAgent.name} · {PERSONA_LABELS[openingAgent.id]}
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {messages.map((message) => {
            if (message.role === "user") {
              return <UserBubble key={message.id} message={message} />;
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
              Uplink error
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
            Retry
          </button>
        </div>
      ) : null}
    </div>
  );
}

function UserBubble({ message }: { message: DefenseRoomMessage }) {
  return (
    <div className="flex animate-fade-up justify-end">
      <div className="max-w-[88%]">
        <div className="mb-1.5 flex items-center justify-end gap-2">
          <span className="font-mono text-[7.5px] uppercase tracking-[0.18em] text-slate-600">
            Candidate
          </span>
          <span className="h-1 w-1 rounded-full bg-cyan-300/60" />
        </div>
        <div className="rounded-xl rounded-tr-sm border border-cyan-400/25 bg-cyan-400/[0.065] px-4 py-3 text-[13px] leading-6 text-cyan-50/90 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]">
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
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
  const accent = ACCENT_STYLES[agent.accent];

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
            {agent.callsign}
          </span>
          <span className="text-[8px] text-slate-700">{"//"}</span>
          <span className="font-mono text-[8px] uppercase tracking-[0.13em] text-slate-600">
            {PERSONA_LABELS[agent.id]}
          </span>
          <span className="ml-auto font-mono text-[7px] uppercase tracking-[0.16em] text-slate-700">
            Round {String(round).padStart(2, "0")}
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
              Transmission interrupted
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function ThinkingRow({ agent }: { agent: MentorPersonaProfile }) {
  const accent = ACCENT_STYLES[agent.accent];
  const copy = PERSONA_STATUS_COPY[agent.id];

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
            {agent.callsign}
          </span>
          <span className="font-mono text-[8px] uppercase tracking-[0.13em] text-slate-600">
            Formulating a question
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
            Retrieving dossier evidence and pressure-testing the weakest claim.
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
          "absolute -bottom-0.5 -right-0.5 h-1.5 w-1.5 rounded-full border border-[#070c15]",
          accent.dot,
          pulse && "animate-pulse",
        )}
      />
    </span>
  );
}
