"use client";

import { useEffect } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  CircleAlert,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type ToastTone = "warning" | "success" | "error";

export interface ToastNotice {
  id: number;
  message: string;
}

interface ToastProps {
  notice: ToastNotice | null;
  tone?: ToastTone;
  closeLabel: string;
  onClose: () => void;
  duration?: number;
  className?: string;
}

const TONE_STYLES: Record<
  ToastTone,
  { icon: typeof AlertTriangle; box: string }
> = {
  warning: {
    icon: AlertTriangle,
    box: "border-[#bfdbfe] bg-[#eff6ff] text-[#2563eb] dark:border-[#2563eb]/35 dark:bg-[#2563eb]/15 dark:text-[#93c5fd]",
  },
  success: {
    icon: CheckCircle2,
    box: "border-[#bbf7d0] bg-[#f0fdf4] text-[#16a34a] dark:border-[#16a34a]/35 dark:bg-[#16a34a]/15 dark:text-[#86efac]",
  },
  error: {
    icon: CircleAlert,
    box: "border-[#fecaca] bg-[#fef2f2] text-[#dc2626] dark:border-[#dc2626]/35 dark:bg-[#dc2626]/15 dark:text-[#fca5a5]",
  },
};

/**
 * Shared inline toast. The parent owns visibility (a new `notice.id` restarts
 * the auto-dismiss timer) and positioning.
 */
export function Toast({
  notice,
  tone = "warning",
  closeLabel,
  onClose,
  duration = 3_800,
  className,
}: ToastProps) {
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(onClose, duration);
    return () => window.clearTimeout(timer);
  }, [notice, duration, onClose]);

  if (!notice) return null;

  const { icon: Icon, box } = TONE_STYLES[tone];

  return (
    <div
      key={notice.id}
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
      className={cn(
        "pointer-events-auto flex w-full max-w-[22rem] animate-fade-up items-center gap-2.5 rounded-xl border border-[#e2e8f0] bg-[#ffffff] px-3 py-2.5 text-[12px] leading-5 text-[#0f172a] shadow-lg dark:border-[#1e293b] dark:bg-[#0f172a]/90 dark:text-[#f1f5f9] dark:shadow-2xl dark:backdrop-blur-xl",
        className,
      )}
    >
      <span
        className={cn(
          "grid h-5 w-5 shrink-0 place-items-center rounded-lg border",
          box,
        )}
      >
        <Icon className="h-3 w-3" strokeWidth={2} />
      </span>
      <p className="min-w-0 flex-1">{notice.message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
        className="-mr-1 grid h-6 w-6 shrink-0 place-items-center rounded-lg text-[#64748b] transition-colors hover:bg-[#f1f5f9] hover:text-[#0f172a] dark:text-[#94a3b8] dark:hover:bg-white/[0.06] dark:hover:text-[#f1f5f9]"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}
