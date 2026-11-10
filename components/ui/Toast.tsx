"use client";

import { useEffect, useRef } from "react";
import { addToast, type ToastProps } from "@heroui/react";
import { cn } from "@/lib/utils";

export type ToastTone = "warning" | "success" | "error";

export interface ToastNotice {
  id: number;
  message: string;
}

interface ToastPropsCompat {
  notice: ToastNotice | null;
  tone?: ToastTone;
  closeLabel: string;
  onClose: () => void;
  duration?: number;
  className?: string;
}

const TONE_COLOR: Record<ToastTone, ToastProps["color"]> = {
  warning: "warning",
  success: "success",
  error: "danger",
};

/**
 * Compatibility wrapper around HeroUI's imperative toast queue. Existing
 * callers keep their notice state; each new notice is pushed to `addToast`.
 */
export function Toast({
  notice,
  tone = "warning",
  onClose,
  duration = 3_800,
  className,
}: ToastPropsCompat) {
  const lastIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (!notice || lastIdRef.current === notice.id) return;
    lastIdRef.current = notice.id;

    addToast({
      title: notice.message,
      color: TONE_COLOR[tone],
      timeout: duration,
      classNames: {
        base: cn("border border-line/60 bg-panel", className),
        title: "text-[12px] leading-5 text-slate-200",
      },
    });
  }, [notice, tone, duration, className]);

  useEffect(() => {
    if (!notice) lastIdRef.current = null;
  }, [notice]);

  // The global toast region owns rendering and auto-dismiss; keep the state
  // contract so parents can still clear the notice on their own schedule.
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(onClose, duration);
    return () => window.clearTimeout(timer);
  }, [notice, onClose, duration]);

  return null;
}
