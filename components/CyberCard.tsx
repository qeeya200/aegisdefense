import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type CardAccent = "none" | "cyan" | "violet" | "magenta";

export interface CyberCardProps extends HTMLAttributes<HTMLDivElement> {
  accent?: CardAccent;
  interactive?: boolean;
  scan?: boolean;
  bracket?: boolean;
}

const accentStyles: Record<CardAccent, string> = {
  none: "",
  cyan: "before:from-transparent before:via-cyan-400/55 before:to-transparent",
  violet: "before:from-transparent before:via-violet-400/55 before:to-transparent",
  magenta: "before:from-transparent before:via-fuchsia-400/50 before:to-transparent",
};

export function CyberCard({
  accent = "none",
  interactive = false,
  scan = false,
  bracket = false,
  className,
  children,
  ...props
}: CyberCardProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border border-white/[0.07] bg-[#080d17]/85 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.035),0_18px_50px_-24px_rgba(0,0,0,0.95)] backdrop-blur-xl",
        accent !== "none" &&
          "before:absolute before:inset-x-8 before:top-0 before:h-px before:bg-gradient-to-r before:content-['']",
        accentStyles[accent],
        interactive &&
          "transition-all duration-300 hover:-translate-y-0.5 hover:border-white/15 hover:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05),0_26px_65px_-28px_rgba(0,0,0,0.95)]",
        scan && "scanlines",
        className,
      )}
      {...props}
    >
      {bracket ? (
        <>
          <span className="pointer-events-none absolute left-0 top-0 h-5 w-5 border-l border-t border-cyan-300/30" />
          <span className="pointer-events-none absolute right-0 top-0 h-5 w-5 border-r border-t border-violet-300/25" />
          <span className="pointer-events-none absolute bottom-0 left-0 h-5 w-5 border-b border-l border-violet-300/20" />
          <span className="pointer-events-none absolute bottom-0 right-0 h-5 w-5 border-b border-r border-cyan-300/25" />
        </>
      ) : null}
      {children}
    </div>
  );
}
