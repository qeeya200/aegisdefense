"use client";

import { AlertTriangle, ShieldAlert } from "lucide-react";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from "@heroui/react";
import { Button } from "@/components/ui/Button";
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
  const { icon: Icon, iconClass, confirmClass } = TONE_STYLES[tone];

  return (
    <Modal
      isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onCancel();
      }}
      hideCloseButton
      size="md"
      placement="center"
      backdrop="blur"
      classNames={{
        base: "border border-line/70 bg-panel",
        backdrop: "modal-scrim",
      }}
    >
      <ModalContent>
        <ModalHeader className="flex items-start gap-3 pr-6">
          <span
            className={cn(
              "grid h-9 w-9 shrink-0 place-items-center rounded-full border",
              iconClass,
            )}
          >
            <Icon className="h-4 w-4" strokeWidth={1.6} />
          </span>
          <span className="min-w-0 pt-1.5 text-[15px] font-semibold tracking-[-0.01em] text-slate-100">
            {title}
          </span>
        </ModalHeader>
        <ModalBody>
          <p className="text-[12.5px] leading-6 text-slate-500">
            {description}
          </p>
        </ModalBody>
        <ModalFooter className="gap-2">
          <Button variant="outline" size="sm" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button
            variant="primary"
            size="sm"
            className={confirmClass}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
