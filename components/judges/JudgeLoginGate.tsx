"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { LockKeyhole, X } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { buttonVariants } from "@/components/ui/Button";

interface JudgeLoginGateProps {
  open: boolean;
  onClose: () => void;
}

export function JudgeLoginGate({ open, onClose }: JudgeLoginGateProps) {
  const { t } = useLanguage();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!open || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[70] grid place-items-center px-4">
      <button
        type="button"
        aria-label={t("judges.hub.cancel")}
        className="absolute inset-0 bg-[#0b1220]/60 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="judge-login-title"
        className="relative w-full max-w-sm rounded-xl border border-line/70 bg-panel p-5 shadow-lg"
      >
        <div className="flex items-start justify-between gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full border border-[#2563eb]/25 bg-[#2563eb]/[0.08]">
            <LockKeyhole
              className="h-4 w-4 text-[#2563eb] dark:text-[#93c5fd]"
              strokeWidth={1.6}
            />
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("judges.hub.cancel")}
            className="grid h-7 w-7 place-items-center rounded text-slate-500 transition-colors hover:bg-elevated hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h2
          id="judge-login-title"
          className="mt-4 text-[15px] font-semibold tracking-[-0.01em] text-slate-100"
        >
          {t("judges.hub.loginTitle")}
        </h2>
        <p className="mt-2 text-[12px] leading-6 text-slate-500">
          {t("judges.hub.loginBody")}
        </p>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-8 rounded-md border border-line/60 px-3 text-[11.5px] text-slate-400 transition-colors hover:text-slate-200"
          >
            {t("judges.hub.cancel")}
          </button>
          <Link
            href="/login?next=/judges"
            className={buttonVariants({ variant: "primary", size: "sm" })}
          >
            {t("judges.hub.loginAction")}
          </Link>
        </div>
      </div>
    </div>,
    document.body,
  );
}
