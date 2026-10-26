"use client";

import { useLanguage } from "@/components/providers/LanguageProvider";

export function SiteFooter() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-white/[0.045] px-4 py-5 md:px-6 lg:px-8">
      <div className="mx-auto flex max-w-[1560px] flex-col gap-2 font-mono text-[9px] uppercase tracking-[0.18em] text-slate-600 sm:flex-row sm:items-center sm:justify-between">
        <span>{t("common.footerTagline")}</span>
        <span className="flex items-center gap-3">
          <span className="text-emerald-400/60">{t("common.secureChannel")}</span>
          <span className="h-1 w-1 rounded-full bg-slate-700" />
          <span>{t("common.localSession")}</span>
        </span>
      </div>
    </footer>
  );
}
