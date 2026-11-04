"use client";

import type { ReactNode } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import type { TranslationKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  eyebrowKey?: TranslationKey;
  titleKey: TranslationKey;
  descriptionKey: TranslationKey;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({
  eyebrowKey,
  titleKey,
  descriptionKey,
  actions,
  className,
}: PageHeaderProps) {
  const { t } = useLanguage();

  return (
    <header
      className={cn(
        "flex flex-col gap-6 pb-8 pt-4 md:flex-row md:items-end md:justify-between md:pb-9 lg:pt-5",
        className,
      )}
    >
      <div className="max-w-3xl">
        {eyebrowKey ? (
          <div className="mb-2.5 text-[12px] font-medium text-[#2563eb] dark:text-[#93c5fd]">
            {t(eyebrowKey)}
          </div>
        ) : null}
        <h1 className="text-balance text-[1.9rem] font-semibold leading-[1.15] tracking-[-0.02em] text-slate-100 md:text-[2.35rem]">
          {t(titleKey)}
        </h1>
        <p className="mt-3 max-w-2xl text-[13.5px] leading-6 text-slate-500">
          {t(descriptionKey)}
        </p>
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      ) : null}
    </header>
  );
}
