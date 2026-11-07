"use client";

import Link from "next/link";
import { ChevronRight, Gauge, Plus, Users, X } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { buttonVariants } from "@/components/ui/Button";
import { judgeName } from "@/lib/judges";
import type { TranslationKey } from "@/lib/i18n";
import type { JudgeProfile, JudgeStyle } from "@/types";

const STYLE_KEYS: Record<JudgeStyle, TranslationKey> = {
  sharp: "judges.styles.sharp",
  encouraging: "judges.styles.encouraging",
  technical: "judges.styles.technical",
};

interface JudgeSquadPanelProps {
  judges: JudgeProfile[];
  nextJudgeId?: string | null;
  onRemove: (id: string) => void;
}

export function JudgeSquadPanel({
  judges,
  nextJudgeId,
  onRemove,
}: JudgeSquadPanelProps) {
  const { t, language } = useLanguage();

  return (
    <div className="overflow-hidden rounded-xl border border-line/70 bg-panel">
      <div className="flex items-center gap-2 border-b border-white/[0.055] bg-white/[0.012] px-4 py-3">
        <Users className="h-3.5 w-3.5 text-[#2563eb] dark:text-[#93c5fd]" />
        <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-slate-400">
          {t("judges.squad.title")}
        </span>
      </div>

      {judges.length === 0 ? (
        <div className="p-3.5">
          <div className="rounded-lg border border-dashed border-line/70 bg-white/[0.012] px-4 py-6 text-center">
            <Users className="mx-auto h-5 w-5 text-slate-600" />
            <p className="mt-2.5 text-[11px] leading-5 text-slate-500">
              {t("judges.squad.empty")}
            </p>
            <Link
              href="/judges"
              className={buttonVariants({
                variant: "outline",
                size: "sm",
                className: "mt-3",
              })}
            >
              <Plus className="h-3.5 w-3.5" />
              {t("judges.squad.pick")}
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="divide-y divide-white/[0.045]">
            {judges.map((judge) => {
              const name = judgeName(judge, language);
              const isNext = judge.id === nextJudgeId;

              return (
                <div
                  key={judge.id}
                  className="group flex items-center gap-2.5 px-3.5 py-2.5 transition-colors hover:bg-white/[0.018]"
                >
                  <span className="grid h-3.5 w-3.5 shrink-0 place-items-center">
                    {isNext ? (
                      <ChevronRight
                        role="img"
                        className="h-3.5 w-3.5 animate-pulse text-[#2563eb] dark:text-[#93c5fd]"
                        aria-label={t("studio.panel.nextUp")}
                      />
                    ) : null}
                  </span>
                  <UserAvatar
                    user={{ id: judge.id, nickname: name, avatar: judge.avatar }}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11.5px] font-medium text-slate-100">
                      {name}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.1em] text-slate-600">
                      <Gauge className="h-2.5 w-2.5" />
                      {t(STYLE_KEYS[judge.style])} · {judge.aggressiveness}/5
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemove(judge.id)}
                    aria-label={t("judges.squad.remove")}
                    title={t("judges.squad.remove")}
                    className="grid h-6 w-6 shrink-0 place-items-center rounded text-slate-500 opacity-0 transition-all hover:bg-elevated hover:text-slate-200 focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
