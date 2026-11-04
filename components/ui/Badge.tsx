import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type BadgeTone =
  | "cyan"
  | "violet"
  | "magenta"
  | "emerald"
  | "amber"
  | "neutral"
  | "plain";

type BadgeSize = "sm" | "xs" | "tag";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  size?: BadgeSize;
  dot?: boolean;
  dotTone?: BadgeTone;
  pulse?: boolean;
}

const toneStyles: Record<BadgeTone, string> = {
  cyan: "bg-[#2563eb]/[0.08] text-[#2563eb] dark:bg-[#3b82f6]/[0.12] dark:text-[#93c5fd]",
  violet: "bg-[#2563eb]/[0.08] text-[#2563eb] dark:bg-[#3b82f6]/[0.12] dark:text-[#93c5fd]",
  magenta:
    "bg-[#d97706]/[0.10] text-[#b45309] dark:bg-[#f59e0b]/[0.12] dark:text-[#fcd34d]",
  emerald:
    "bg-[#16a34a]/[0.08] text-[#15803d] dark:bg-[#22c55e]/[0.12] dark:text-[#86efac]",
  amber:
    "bg-[#d97706]/[0.10] text-[#b45309] dark:bg-[#f59e0b]/[0.12] dark:text-[#fcd34d]",
  neutral:
    "bg-slate-500/[0.05] text-slate-500 dark:bg-white/[0.04] dark:text-slate-400",
  plain: "bg-[#ffffff] text-slate-500 dark:bg-white/[0.06] dark:text-slate-300",
};

const sizeStyles: Record<BadgeSize, string> = {
  sm: "gap-1.5 px-2.5 py-1 font-sans text-[11px]",
  xs: "gap-1 px-1.5 py-0.5 font-mono text-[7px] uppercase tracking-[0.12em]",
  tag: "gap-1.5 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.1em]",
};

const dotSize: Record<BadgeSize, string> = {
  sm: "h-1.5 w-1.5",
  xs: "h-1 w-1",
  tag: "h-1 w-1",
};

const dotStyles: Record<BadgeTone, string> = {
  cyan: "bg-[#2563eb] dark:bg-[#60a5fa]",
  violet: "bg-[#2563eb] dark:bg-[#60a5fa]",
  magenta: "bg-[#d97706] dark:bg-[#fbbf24]",
  emerald: "bg-[#16a34a] dark:bg-[#4ade80]",
  amber: "bg-[#d97706] dark:bg-[#fbbf24]",
  neutral: "bg-slate-400",
  plain: "bg-slate-400",
};

export function Badge({
  tone = "neutral",
  size = "sm",
  dot = false,
  dotTone,
  pulse = false,
  className,
  children,
  ...props
}: BadgeProps) {
  const resolvedDotTone = dotTone ?? tone;

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full font-medium leading-none",
        sizeStyles[size],
        toneStyles[tone],
        className,
      )}
      {...props}
    >
      {dot ? (
        <span className={cn("relative flex", dotSize[size])}>
          {pulse ? (
            <span
              className={cn(
                "absolute inline-flex h-full w-full animate-ping rounded-full opacity-70",
                dotStyles[resolvedDotTone],
              )}
            />
          ) : null}
          <span
            className={cn(
              "relative inline-flex rounded-full",
              dotSize[size],
              dotStyles[resolvedDotTone],
            )}
          />
        </span>
      ) : null}
      {children}
    </span>
  );
}
