"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, ShieldAlert } from "lucide-react";
import { buttonVariants } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type ConfirmTone = "default" | "danger";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  tone?: ConfirmTone;
  onConfirm: () => void;
  onCancel: () => void;
}

const TONE_STYLES: Record<
  ConfirmTone,
  { icon: typeof ShieldAlert; iconClass: string; confirmClass: string }
> = {
  default: {
    icon: ShieldAlert,
    iconClass:
      "border-[#2563eb]/25 bg-[#2563eb]/[0.08] text-[#2563eb] dark:text-[#93c5fd]",
    confirmClass: "",
  },
  danger: {
    icon: AlertTriangle,
    iconClass:
      "border-[#dc2626]/25 bg-[#dc2626]/[0.08] text-[#dc2626] dark:border-[#f87171]/25 dark:bg-[#f87171]/[0.08] dark:text-[#f87171]",
    confirmClass:
      "border-[#dc2626] bg-[#dc2626] text-[#ffffff] hover:border-[#b91c1c] hover:bg-[#b91c1c] hover:text-[#ffffff] dark:border-[#ef4444] dark:bg-[#dc2626] dark:hover:bg-[#b91c1c]",
  },
};

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  tone = "default",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onCancel]);

  if (!open || typeof document === "undefined") return null;

  const { icon: Icon, iconClass, confirmClass } = TONE_STYLES[tone];

  return createPortal(
    <div
      className="modal-scrim fixed inset-0 z-[90] grid place-items-center px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div className="w-full max-w-md overflow-hidden rounded-xl border border-line/70 bg-panel p-5">
        <div className="flex items-start gap-3">
          <span
            className={cn(
              "grid h-9 w-9 shrink-0 place-items-center rounded-full border",
              iconClass,
            )}
          >
            <Icon className="h-4 w-4" strokeWidth={1.6} />
          </span>
          <div className="min-w-0">
            <h3
              id="confirm-dialog-title"
              className="text-[15px] font-semibold tracking-[-0.01em] text-slate-100"
            >
              {title}
            </h3>
            <p className="mt-1.5 text-[12.5px] leading-6 text-slate-500">
              {description}
            </p>
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={buttonVariants({
              variant: "primary",
              size: "sm",
              className: confirmClass,
            })}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
