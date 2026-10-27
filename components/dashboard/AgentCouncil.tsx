"use client";

import { useLanguage } from "@/components/providers/LanguageProvider";
import { ACCENT_STYLES, AGENT_ICONS, DEFENSE_AGENTS } from "@/lib/agents";
import { cn } from "@/lib/utils";

interface AgentCouncilProps {
  dense?: boolean;
  calibrated?: boolean;
  className?: string;
}

export function AgentCouncil({
  dense = false,
  calibrated = false,
  className,
}: AgentCouncilProps) {
  const { t, dictionary, language } = useLanguage();

  return (
    <div className={cn("divide-y divide-white/[0.045]", className)}>
      {DEFENSE_AGENTS.map((agent, index) => {
        const Icon = AGENT_ICONS[agent.id];
        const accent = ACCENT_STYLES[agent.accent];
        const copy = dictionary.dashboard.council[agent.id];

        return (
          <div
            key={agent.id}
            className={cn(
              "group flex items-start gap-3 transition-colors hover:bg-white/[0.018]",
              dense ? "px-4 py-3" : "px-5 py-4",
            )}
          >
            <div
              className={cn(
                "relative mt-0.5 grid shrink-0 place-items-center rounded-md border",
                dense ? "h-8 w-8" : "h-9 w-9",
                accent.border,
                accent.bg,
              )}
            >
              <Icon className={cn("h-4 w-4", accent.text)} strokeWidth={1.6} />
              <span
                className={cn(
                  "absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full border border-surface",
                  accent.dot,
                )}
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-baseline gap-2">
                  <span
                    className={cn(
                      "font-mono text-[10px] font-semibold tracking-[0.18em]",
                      accent.text,
                    )}
                  >
                    {language === "en" ? agent.callsign : copy.name}
                  </span>
                  <span className="truncate text-[10px] text-slate-600">
                    / {copy.role}
                  </span>
                </div>
                <span className="font-mono text-[8px] tracking-[0.14em] text-slate-700">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>

              {!dense ? (
                <p className="mt-1.5 pr-2 text-[11px] leading-5 text-slate-500">
                  {copy.description}
                </p>
              ) : null}

              <div className="mt-2 flex items-center gap-2">
                <span
                  className={cn(
                    "h-1 w-1 rounded-full",
                    calibrated ? accent.dot : "bg-slate-700",
                  )}
                />
                <span className="font-mono text-[7.5px] uppercase tracking-[0.18em] text-slate-600">
                  {calibrated
                    ? t("dashboard.council.status.calibrated")
                    : t("dashboard.council.status.standby")}
                </span>
                <span className="h-px flex-1 bg-white/[0.035]" />
                <span className="font-mono text-[7.5px] uppercase tracking-[0.12em] text-slate-700">
                  {copy.specialty}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
