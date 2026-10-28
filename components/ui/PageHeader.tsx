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
          <div className="mb-3.5 flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.28em] text-slate-500">
            <span className="h-px w-7 bg-gradient-to-r from-cyan-400/70 to-transparent" />
            {t(eyebrowKey)}
          </div>
        ) : null}
        <h1 className="text-balance text-3xl font-semibold tracking-[-0.035em] text-white md:text-[2.6rem] md:leading-[1.08]">
          {t(titleKey)}
        </h1>
        <p className="mt-3.5 max-w-2xl text-sm leading-6 text-slate-400">
          {t(descriptionKey)}
        </p>
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </header>
  );
}
