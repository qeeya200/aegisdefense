import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type BadgeTone =
  | "cyan"
  | "violet"
  | "magenta"
  | "emerald"
  | "amber"
  | "neutral";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  dot?: boolean;
  pulse?: boolean;
}

const toneStyles: Record<BadgeTone, string> = {
  cyan: "border-[#2563eb]/25 bg-[#2563eb]/[0.08] text-[#2563eb] dark:border-[#3b82f6]/30 dark:bg-[#3b82f6]/[0.12] dark:text-[#93c5fd]",
  violet: "border-[#2563eb]/25 bg-[#2563eb]/[0.08] text-[#2563eb] dark:border-[#3b82f6]/30 dark:bg-[#3b82f6]/[0.12] dark:text-[#93c5fd]",
  magenta: "border-[#2563eb]/25 bg-[#2563eb]/[0.08] text-[#2563eb] dark:border-[#3b82f6]/30 dark:bg-[#3b82f6]/[0.12] dark:text-[#93c5fd]",
  emerald: "border-[#2563eb]/25 bg-[#2563eb]/[0.08] text-[#2563eb] dark:border-[#3b82f6]/30 dark:bg-[#3b82f6]/[0.12] dark:text-[#93c5fd]",
  amber: "border-[#2563eb]/25 bg-[#2563eb]/[0.08] text-[#2563eb] dark:border-[#3b82f6]/30 dark:bg-[#3b82f6]/[0.12] dark:text-[#93c5fd]",
  neutral: "border-slate-300/70 bg-slate-500/[0.05] text-slate-500 dark:border-white/[0.12] dark:bg-white/[0.04] dark:text-slate-400",
};

const dotStyles: Record<BadgeTone, string> = {
  cyan: "bg-[#2563eb] dark:bg-[#60a5fa]",
  violet: "bg-[#2563eb] dark:bg-[#60a5fa]",
  magenta: "bg-[#2563eb] dark:bg-[#60a5fa]",
  emerald: "bg-[#2563eb] dark:bg-[#60a5fa]",
  amber: "bg-[#2563eb] dark:bg-[#60a5fa]",
  neutral: "bg-slate-400",
};

export function Badge({
  tone = "neutral",
  dot = false,
  pulse = false,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-sans text-[11px] font-medium leading-none",
        toneStyles[tone],
        className,
      )}
      {...props}
    >
      {dot ? (
        <span className="relative flex h-1.5 w-1.5">
          {pulse ? (
            <span
              className={cn(
                "absolute inline-flex h-full w-full animate-ping rounded-full opacity-70",
                dotStyles[tone],
              )}
            />
          ) : null}
          <span
            className={cn(
              "relative inline-flex h-1.5 w-1.5 rounded-full",
              dotStyles[tone],
            )}
          />
        </span>
      ) : null}
      {children}
    </span>
  );
}
