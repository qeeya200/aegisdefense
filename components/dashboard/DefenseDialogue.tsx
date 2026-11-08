"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { T } from "@/components/ui/T";
import { SYSTEM_JUDGES, judgeName } from "@/lib/judges";
import type { TranslationKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type JudgeId =
  | "system:methodology-professor"
  | "system:business-value"
  | "system:security-auditor";

const SCRIPT: Array<{ judgeId?: JudgeId; messageKey: TranslationKey }> = [
  { judgeId: "system:methodology-professor", messageKey: "dashboard.demo.q1" },
  { messageKey: "dashboard.demo.a1" },
  { judgeId: "system:business-value", messageKey: "dashboard.demo.q2" },
  { messageKey: "dashboard.demo.a2" },
  { judgeId: "system:security-auditor", messageKey: "dashboard.demo.q3" },
  { messageKey: "dashboard.demo.a3" },
];

const JUDGES = new Map(SYSTEM_JUDGES.map((judge) => [judge.id, judge]));

const STEP_MS = 1700;
const HOLD_MS = 3600;
const FADE_OUT_MS = 520;
const RESTART_GAP_MS = 120;

/**
 * Looping chat preview of an agent-judge defense. New messages append at the
 * bottom and the list auto-scrolls smoothly; the whole thread fades out before
 * restarting so the loop never jumps.
 */
export function DefenseDialogue({ className }: { className?: string }) {
  const { t, language } = useLanguage();
  const listRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(0);
  const [restarting, setRestarting] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(SCRIPT.length);
      return;
    }

    let index = 1;
    let timer = 0;
    const tick = () => {
      setVisible(index);
      if (index === SCRIPT.length) {
        timer = window.setTimeout(() => {
          setRestarting(true);
          timer = window.setTimeout(() => {
            setVisible(0);
            if (listRef.current) listRef.current.scrollTop = 0;
            timer = window.setTimeout(() => {
              index = 1;
              setRestarting(false);
              tick();
            }, RESTART_GAP_MS);
          }, FADE_OUT_MS);
        }, HOLD_MS);
      } else {
        index += 1;
        timer = window.setTimeout(tick, STEP_MS);
      }
    };

    timer = window.setTimeout(tick, 600);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const list = listRef.current;
    if (!list || restarting || visible === 0) return;
    list.scrollTo({ top: list.scrollHeight, behavior: "smooth" });
  }, [visible, restarting]);

  return (
    <div className={cn("flex flex-col", className)}>
      <div
        ref={listRef}
        className={cn(
          "mask-fade-top no-scrollbar flex h-[380px] flex-col gap-4 overflow-y-auto pt-6 transition-opacity duration-500 ease-out xl:h-[430px]",
          restarting ? "opacity-0" : "opacity-100",
        )}
      >
        {SCRIPT.slice(0, visible).map((line) => {
          const isDefender = !line.judgeId;
          const judge = line.judgeId ? JUDGES.get(line.judgeId) : undefined;
          const label = judge
            ? judgeName(judge, language)
            : t("dashboard.demo.defender");

          return (
            <div
              key={line.messageKey}
              className={cn(
                "animate-fade-up flex shrink-0 flex-col gap-1.5",
                isDefender ? "items-end" : "items-start",
              )}
            >
              <span className="flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.18em] text-slate-500">
                {label}
              </span>
              <p
                className={cn(
                  "max-w-[92%] rounded-xl px-3.5 py-2.5 text-[12px] leading-5",
                  isDefender
                    ? "border border-[#2563eb]/25 bg-[#2563eb]/[0.09] text-slate-200 dark:border-[#3b82f6]/30 dark:bg-[#3b82f6]/[0.11]"
                    : "border border-white/[0.06] bg-white/[0.025] text-slate-300",
                )}
              >
                <T k={line.messageKey} />
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
