"use client";

import type { HTMLAttributes } from "react";
import { Chip } from "@heroui/react";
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

export interface BadgeProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, "color"> {
  tone?: BadgeTone;
  size?: BadgeSize;
  dot?: boolean;
  dotTone?: BadgeTone;
  pulse?: boolean;
}

const CHIP_COLOR: Record<
  BadgeTone,
  "primary" | "default" | "success" | "warning"
> = {
  cyan: "primary",
  violet: "primary",
  magenta: "warning",
  emerald: "success",
  amber: "warning",
  neutral: "default",
  plain: "default",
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

/**
 * Shared badge primitive backed by HeroUI `Chip`. Existing tone/size names are
 * mapped onto HeroUI colours so no call site needs to change.
 */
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
    <Chip
      color={CHIP_COLOR[tone]}
      variant="flat"
      size="sm"
      className={cn(
        "font-medium",
        size === "xs" &&
          "h-auto px-1.5 py-0.5 font-mono text-[7px] uppercase tracking-[0.12em]",
        size === "tag" &&
          "h-auto px-2 py-1 font-mono text-[9px] uppercase tracking-[0.1em]",
        className,
      )}
      startContent={
        dot ? (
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
        ) : undefined
      }
      {...props}
    >
      {children}
    </Chip>
  );
}
