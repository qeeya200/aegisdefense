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
  cyan: "border-cyan-400/25 bg-cyan-400/[0.07] text-cyan-200",
  violet: "border-violet-400/25 bg-violet-400/[0.07] text-violet-200",
  magenta: "border-fuchsia-400/25 bg-fuchsia-400/[0.07] text-fuchsia-200",
  emerald: "border-emerald-400/25 bg-emerald-400/[0.07] text-emerald-200",
  amber: "border-amber-400/25 bg-amber-400/[0.07] text-amber-200",
  neutral: "border-white/10 bg-white/[0.035] text-slate-400",
};

const dotStyles: Record<BadgeTone, string> = {
  cyan: "bg-cyan-300",
  violet: "bg-violet-300",
  magenta: "bg-fuchsia-300",
  emerald: "bg-emerald-300",
  amber: "bg-amber-300",
  neutral: "bg-slate-500",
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
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[9px] font-medium uppercase leading-none tracking-[0.16em]",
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
