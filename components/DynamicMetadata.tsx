"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/components/providers/LanguageProvider";
import type { TranslationKey } from "@/lib/i18n";

const PAGE_TITLE_KEYS: Array<[string, TranslationKey]> = [
  ["/upload", "nav.ingestIntel.label"],
  ["/judges", "nav.judgeHub.label"],
  ["/studio", "nav.defenseStudio.label"],
  ["/report", "nav.analysisReport.label"],
  ["/library", "nav.library.label"],
  ["/login", "account.signIn"],
  ["/admin", "account.admin"],
];

export function DynamicMetadata() {
  const pathname = usePathname();
  const { dictionary, t } = useLanguage();

  useEffect(() => {
    const route = (pathname || "/").replace(/\/$/, "") || "/";
    const match = PAGE_TITLE_KEYS.find(([prefix]) =>
      route.startsWith(prefix),
    );
    const pageKey: TranslationKey | undefined =
      route === "/" ? "nav.commandCenter.label" : match?.[1];

    if (!pageKey) return;

    document.title = `${t(pageKey)} - ${t("common.docBrand")}`;
  }, [pathname, dictionary, t]);

  return null;
}
