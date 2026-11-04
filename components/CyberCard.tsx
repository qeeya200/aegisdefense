import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type CardAccent = "none" | "cyan" | "violet" | "magenta";

export interface CyberCardProps extends HTMLAttributes<HTMLDivElement> {
  accent?: CardAccent;
  interactive?: boolean;
  scan?: boolean;
  bracket?: boolean;
}

/**
 * Neutral surface primitive. Accent/bracket/scan props are kept for API
 * compatibility but no longer paint decorative chrome: content is grouped by
 * whitespace and a single hairline border.
 */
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
      data-accent={accent}
      data-bracket={bracket || undefined}
      data-scan={scan || undefined}
      className={cn(
        "relative overflow-hidden rounded-xl border border-line/50 bg-panel print:break-inside-avoid print:overflow-visible",
        interactive &&
          "transition-colors duration-200 hover:border-cyan-400/40",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
