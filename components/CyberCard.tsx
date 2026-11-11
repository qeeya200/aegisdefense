"use client";

import type { HTMLAttributes } from "react";
import { Card } from "@heroui/react";
import { cn } from "@/lib/utils";

type CardAccent = "none" | "cyan" | "violet" | "magenta";

export interface CyberCardProps extends HTMLAttributes<HTMLDivElement> {
  accent?: CardAccent;
  interactive?: boolean;
  scan?: boolean;
  bracket?: boolean;
}

/**
 * Neutral surface primitive backed by HeroUI Card. Accent/bracket/scan props
 * are kept for API compatibility but only drive data attributes; content is
 * still grouped by whitespace and a single hairline border.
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
    <Card
      shadow="none"
      radius="lg"
      data-accent={accent}
      data-bracket={bracket || undefined}
      data-scan={scan || undefined}
      classNames={{
        base: cn(
          "relative overflow-hidden border border-line/50 bg-panel/80 backdrop-blur-sm print:break-inside-avoid print:overflow-visible print:bg-panel",
          interactive &&
            "transition-colors duration-200 hover:border-cyan-400/40",
          className,
        ),
      }}
      {...(props as unknown as React.ComponentProps<typeof Card>)}
    >
      {children}
    </Card>
  );
}
