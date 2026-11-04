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
  magenta:
    "border-[#d97706]/25 bg-[#d97706]/[0.10] text-[#b45309] dark:border-[#f59e0b]/25 dark:bg-[#f59e0b]/[0.12] dark:text-[#fcd34d]",
  emerald:
    "border-[#16a34a]/25 bg-[#16a34a]/[0.08] text-[#15803d] dark:border-[#22c55e]/25 dark:bg-[#22c55e]/[0.12] dark:text-[#86efac]",
  amber:
    "border-[#d97706]/25 bg-[#d97706]/[0.10] text-[#b45309] dark:border-[#f59e0b]/25 dark:bg-[#f59e0b]/[0.12] dark:text-[#fcd34d]",
  neutral: "border-slate-300/70 bg-slate-500/[0.05] text-slate-500 dark:border-white/[0.12] dark:bg-white/[0.04] dark:text-slate-400",
};

const dotStyles: Record<BadgeTone, string> = {
  cyan: "bg-[#2563eb] dark:bg-[#60a5fa]",
  violet: "bg-[#2563eb] dark:bg-[#60a5fa]",
  magenta: "bg-[#d97706] dark:bg-[#fbbf24]",
  emerald: "bg-[#16a34a] dark:bg-[#4ade80]",
  amber: "bg-[#d97706] dark:bg-[#fbbf24]",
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
