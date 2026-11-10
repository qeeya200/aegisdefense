"use client";

import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from "@heroui/react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button, buttonVariants } from "@/components/ui/Button";

interface JudgeLoginGateProps {
  open: boolean;
  onClose: () => void;
}

export function JudgeLoginGate({ open, onClose }: JudgeLoginGateProps) {
  const { t } = useLanguage();

  return (
    <Modal
      isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
      hideCloseButton
      size="sm"
      placement="center"
      backdrop="blur"
      classNames={{
        base: "border border-line/70 bg-panel",
        backdrop: "modal-scrim",
      }}
    >
      <ModalContent>
        <ModalHeader className="pb-0">
          <span className="grid h-10 w-10 place-items-center rounded-full border border-[#2563eb]/25 bg-[#2563eb]/[0.08]">
            <LockKeyhole
              className="h-4 w-4 text-[#2563eb] dark:text-[#93c5fd]"
              strokeWidth={1.6}
            />
          </span>
        </ModalHeader>
        <ModalBody className="pt-3">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-slate-100">
            {t("judges.hub.loginTitle")}
          </h2>
          <p className="text-[12px] leading-6 text-slate-500">
            {t("judges.hub.loginBody")}
          </p>
        </ModalBody>
        <ModalFooter className="gap-2">
          <Button variant="outline" size="sm" onClick={onClose}>
            {t("judges.hub.cancel")}
          </Button>
          <Link
            href="/login?next=/judges"
            className={buttonVariants({ variant: "primary", size: "sm" })}
          >
            {t("judges.hub.loginAction")}
          </Link>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
