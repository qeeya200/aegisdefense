"use client";

import { Shuffle } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Badge } from "@/components/ui/Badge";
import { ACCENT_STYLES } from "@/lib/agents";
import { PERSONA_ORDER, PERSONA_PROFILES } from "@/lib/personas";
import { cn } from "@/lib/utils";
import type {
  DefenseRoomPhase,
  LeadAgentSelection,
  MentorPersonaId,
} from "@/types";
import { PERSONA_ICONS } from "./persona-visuals";

interface PersonaPanelProps {
  phase: DefenseRoomPhase;
  activeAgentId: MentorPersonaId | null;
  leadSelection: LeadAgentSelection;
  nextLeadId: MentorPersonaId;
  onSelectLead: (id: MentorPersonaId) => void;
  onSelectAuto: () => void;
}

export function PersonaPanel({
  phase,
  activeAgentId,
  leadSelection,
  nextLeadId,
  onSelectLead,
  onSelectAuto,
}: PersonaPanelProps) {
  const { t, dictionary, language } = useLanguage();
  const isAuto = leadSelection === "auto";

  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.07] bg-surface/85 backdrop-blur-xl">
      <div className="flex items-center justify-between border-b border-white/[0.055] bg-white/[0.012] px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-60" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-300" />
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-slate-400">
            {t("studio.panel.title")}
          </span>
        </div>
        <button
          type="button"
          onClick={onSelectAuto}
          aria-pressed={isAuto}
          className={cn(
            "flex h-7 items-center gap-1.5 rounded border px-2 font-mono text-[8px] uppercase tracking-[0.14em] transition-all duration-200",
            isAuto
              ? "border-cyan-400/35 bg-cyan-400/[0.1] text-cyan-200"
              : "border-white/[0.08] bg-white/[0.02] text-slate-500 hover:border-white/20 hover:text-slate-300",
          )}
        >
          <Shuffle className="h-3 w-3" />
          {t("studio.panel.autoRotate")}
        </button>
      </div>

      <div className="space-y-2.5 p-3.5">
        {PERSONA_ORDER.map((personaId) => {
          const persona = PERSONA_PROFILES[personaId];
          const copy = dictionary.personas[personaId];
          const accent = ACCENT_STYLES[persona.accent];
          const Icon = PERSONA_ICONS[personaId];
          const live =
            activeAgentId === personaId &&
            (phase === "thinking" || phase === "streaming");
          const selected = leadSelection === personaId;
          const next = isAuto ? nextLeadId === personaId : selected;

          const status = live
            ? phase === "thinking"
              ? copy.status.thinking
              : copy.status.speaking
            : next
              ? t("studio.panel.armed")
              : copy.status.idle;

          return (
            <button
              key={personaId}
              type="button"
              onClick={() => onSelectLead(personaId)}
              aria-pressed={selected}
              className={cn(
                "group relative w-full rounded-lg border p-3 text-left transition-all duration-300",
                live
                  ? cn(accent.border, accent.bg, accent.glow)
                  : selected
                    ? "border-white/[0.15] bg-white/[0.045]"
                    : "border-white/[0.055] bg-white/[0.012] hover:border-white/[0.13] hover:bg-white/[0.03]",
              )}
            >
              {live ? (
                <span
                  className="pointer-events-none absolute inset-x-4 top-0 h-px"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${accent.hex}, transparent)`,
                  }}
                />
              ) : null}

              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    "relative grid h-10 w-10 shrink-0 place-items-center rounded-lg border",
                    live ? accent.border : "border-white/[0.09]",
                    live ? accent.bg : "bg-white/[0.025]",
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4",
                      live || selected ? accent.text : "text-slate-500",
                    )}
                    strokeWidth={1.5}
                  />
                  <span
                    className={cn(
                      "absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full border border-surface",
                      live ? accent.dot : next ? accent.dot : "bg-slate-700",
                      live && "animate-pulse",
                    )}
                  />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "font-mono text-[8px] font-semibold uppercase tracking-[0.18em]",
                        accent.text,
                      )}
                    >
                      {language === "en" ? persona.callsign : copy.role}
                    </span>
                    {live ? (
                      <Badge tone={persona.accent} dot pulse>
                        {t("studio.panel.live")}
                      </Badge>
                    ) : next ? (
                      <span className="font-mono text-[7px] uppercase tracking-[0.16em] text-slate-500">
                        {isAuto
                          ? t("studio.panel.nextUp")
                          : t("studio.panel.leadLocked")}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-[12.5px] font-medium leading-tight text-slate-100">
                    {copy.label}
                  </p>
                  {language === "en" ? (
                    <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-slate-600">
                      {persona.name} · {copy.role}
                    </p>
                  ) : null}
                </div>
              </div>

              <p className="mt-2.5 line-clamp-2 text-[10px] leading-[1.5] text-slate-500">
                {copy.summary}
              </p>

              <div className="mt-2.5 flex items-center gap-1.5">
                <span
                  className={cn(
                    "h-1 w-1 shrink-0 rounded-full",
                    live
                      ? cn(accent.dot, "animate-ping")
                      : next
                        ? accent.dot
                        : "bg-slate-700",
                  )}
                />
                <span
                  className={cn(
                    "truncate font-mono text-[8px] uppercase tracking-[0.13em]",
                    live
                      ? accent.text
                      : next
                        ? "text-slate-400"
                        : "text-slate-600",
                  )}
                >
                  {status}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="border-t border-white/[0.05] px-4 py-2.5">
        <p className="font-mono text-[7.5px] uppercase leading-4 tracking-[0.14em] text-slate-700">
          {isAuto ? t("studio.panel.noteAuto") : t("studio.panel.noteManual")}
        </p>
      </div>
    </div>
  );
}
