"use client";

import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import {
  collapseThreadWindow,
  type ThreadMessageLike,
  type TranscriptThread,
} from "@/lib/defense-threads";
import { cn } from "@/lib/utils";

interface ThreadFrameProps<T extends ThreadMessageLike> {
  thread: TranscriptThread<T>;
  expanded: boolean;
  onToggle: () => void;
  avatar: ReactNode;
  name: string;
  roundsLabel: string;
  expandLabel: string;
  collapseLabel: string;
  render: (message: T) => ReactNode;
}

const EXCERPT_LENGTH = 80;

function excerpt(text: string): string {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > EXCERPT_LENGTH
    ? `${flat.slice(0, EXCERPT_LENGTH)}…`
    : flat;
}

function formatTime(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * One examiner thread: summary bar plus a timeline of the exchange. The
 * opening question and the latest turn stay visible while the middle rounds
 * collapse into a 0fr grid row, so expanding animates height without a
 * hard-coded max-height.
 */
export function ThreadFrame<T extends ThreadMessageLike>({
  thread,
  expanded,
  onToggle,
  avatar,
  name,
  roundsLabel,
  expandLabel,
  collapseLabel,
  render,
}: ThreadFrameProps<T>) {
  const collapsed = collapseThreadWindow(thread.messages);
  const collapsible = collapsed.hiddenCount > 0;
  const head = collapsible ? collapsed.head : thread.messages;
  const hiddenMessages = collapsible
    ? thread.messages.slice(collapsed.head.length)
    : [];
  const tail: T[] = [];
  const time = formatTime(thread.lastAt);

  const row = (node: ReactNode, key: string) => (
    <div
      key={key}
      className="relative pl-4 before:absolute before:left-0 before:top-[18px] before:h-1.5 before:w-1.5 before:-translate-x-1/2 before:rounded-full before:bg-[#2563eb]/45"
    >
      {node}
    </div>
  );

  return (
    <div className="relative border-l border-white/[0.07] pl-1 dark:border-white/[0.09]">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className="group/thread flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left transition-colors hover:bg-white/[0.025]"
      >
        {avatar}
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate font-mono text-[8px] font-semibold uppercase tracking-[0.16em] text-slate-400">
              {name}
            </span>
            <span className="shrink-0 rounded-full border border-white/[0.08] bg-white/[0.03] px-1.5 py-0.5 font-mono text-[7px] uppercase tracking-[0.12em] text-slate-500">
              {roundsLabel}
            </span>
            {time ? (
              <span className="ml-auto shrink-0 font-mono text-[7px] uppercase tracking-[0.14em] text-slate-700">
                {time}
              </span>
            ) : null}
          </span>
          <span className="mt-0.5 block truncate text-[11px] leading-5 text-slate-500">
            {excerpt(thread.rootQuestion.content)}
          </span>
        </span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 shrink-0 text-slate-600 transition-transform duration-300",
            expanded && "rotate-180",
          )}
        />
      </button>

      <div className="space-y-3 pb-1 pl-2 pt-1">
        {head.map((message, index) =>
          row(render(message), message.id ?? `head-${index}`),
        )}

        {collapsible ? (
          <div
            className={cn(
              "grid transition-[grid-template-rows] duration-300 ease-out print:grid-rows-[1fr]",
              expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
            )}
          >
            <div className="overflow-hidden">
              <div className="space-y-3">
                {hiddenMessages.map((message, index) =>
                  row(render(message), message.id ?? `mid-${index}`),
                )}
              </div>
            </div>
          </div>
        ) : null}

        {tail.map((message, index) =>
          row(render(message), message.id ?? `tail-${index}`),
        )}

        {collapsible ? (
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={expanded}
            className="ml-1 inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.02] px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.14em] text-slate-500 transition-colors hover:border-[#2563eb]/35 hover:text-slate-300 print:hidden"
          >
            <ChevronDown
              className={cn(
                "h-3 w-3 transition-transform duration-300",
                expanded && "rotate-180",
              )}
            />
            {expanded ? collapseLabel : expandLabel}
          </button>
        ) : null}
      </div>
    </div>
  );
}
