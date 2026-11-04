"use client";

import { useEffect, useRef } from "react";
import { Send, Square, Terminal } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui/Button";
import { VoiceInputButton } from "@/components/ui/VoiceInputButton";
import { cn } from "@/lib/utils";

interface DefenseComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onStop: () => void;
  busy: boolean;
  locked: boolean;
  round: number;
}

const MAX_CHARS = 4_000;

export function DefenseComposer({
  value,
  onChange,
  onSend,
  onStop,
  busy,
  locked,
  round,
}: DefenseComposerProps) {
  const { t } = useLanguage();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const canSend = !busy && !locked && value.trim().length > 0;

  useEffect(() => {
    const element = textareaRef.current;
    if (!element) return;
    element.style.height = "0px";
    element.style.height = `${Math.min(element.scrollHeight, 156)}px`;
  }, [value]);

  const submit = () => {
    if (canSend) onSend();
  };

  return (
    <div className="border-t border-white/[0.06] bg-surface/80 p-3.5 backdrop-blur-xl md:p-4">
      <div
        className={cn(
          "group relative rounded-xl border bg-black/35 transition-colors duration-300",
          locked
            ? "border-white/[0.06]"
            : "border-white/[0.1] focus-within:border-cyan-400/40",
        )}
      >
        <span className="pointer-events-none absolute left-0 top-0 h-3 w-3 rounded-tl-xl border-l border-t border-cyan-300/25" />
        <span className="pointer-events-none absolute bottom-0 right-0 h-3 w-3 rounded-br-xl border-b border-r border-cyan-300/20" />

        <div className="flex items-start gap-3 px-3.5 pt-3">
          <Terminal
            className="mt-1 h-3.5 w-3.5 shrink-0 text-cyan-300/50"
            strokeWidth={1.6}
          />
          <textarea
            ref={textareaRef}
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
            disabled={locked}
            rows={1}
            maxLength={MAX_CHARS}
            placeholder={
              locked
                ? t("studio.composer.placeholder.locked")
                : busy
                  ? t("studio.composer.placeholder.busy")
                  : t("studio.composer.placeholder.ready")
            }
            aria-label={t("studio.composer.aria")}
            className="max-h-[156px] min-h-[44px] w-full resize-none bg-transparent text-[13px] leading-6 text-slate-200 placeholder:text-slate-600 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 pb-2.5 pt-1.5">
          <div className="flex items-center gap-3 font-mono text-[7.5px] uppercase tracking-[0.15em] text-slate-700">
            <span>
              {t("studio.composer.round")}{" "}
              <span className="text-slate-500">{String(Math.max(round, 1)).padStart(2, "0")}</span>
            </span>
            <span className="hidden h-2.5 w-px bg-white/[0.07] sm:block" />
            <span className="hidden items-center gap-1.5 sm:flex">
              <Kbd>Enter</Kbd>
              <span>{t("studio.composer.hintSend")}</span>
            </span>
            <span className="hidden items-center gap-1.5 sm:flex">
              <Kbd>Shift</Kbd>
              <span>+</span>
              <Kbd>Enter</Kbd>
              <span>{t("studio.composer.hintNewline")}</span>
            </span>
            {value.length > 0 ? (
              <span className="text-slate-600">
                {value.length}/{MAX_CHARS}
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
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

      <p className="mt-2 flex items-center justify-between font-mono text-[7px] uppercase tracking-[0.15em] text-slate-700">
        <span>
          {locked
            ? t("studio.composer.status.locked")
            : busy
              ? t("studio.composer.status.busy")
              : t("studio.composer.status.ready")}
        </span>
        <span className="hidden items-center gap-1.5 text-emerald-300/40 sm:flex">
          <span className="h-1 w-1 rounded-full bg-emerald-300/60" />
          {t("studio.composer.local")}
        </span>
      </p>
    </div>
  );
}

function Kbd({ children }: { children: string }) {
  return (
    <kbd className="rounded bg-[#ffffff] px-1.5 py-0.5 font-mono text-[7.5px] leading-none tracking-normal text-slate-500 shadow-[0_1px_0_rgba(15,23,42,0.06)] dark:bg-white/[0.08] dark:text-slate-300">
      {children}
    </kbd>
  );
}
