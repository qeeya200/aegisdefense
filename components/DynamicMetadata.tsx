"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/components/providers/LanguageProvider";
import type { TranslationKey } from "@/lib/i18n";

const PAGE_TITLE_KEYS: Record<string, TranslationKey> = {
  "/upload": "nav.ingestIntel.label",
  "/studio": "nav.defenseStudio.label",
  "/report": "nav.analysisReport.label",
};

export function DynamicMetadata() {
  const pathname = usePathname();
  const { dictionary, t } = useLanguage();

  useEffect(() => {
    const route = (pathname || "/").replace(/\/$/, "") || "/";
    const pageKey = PAGE_TITLE_KEYS[route];

    document.title = pageKey
      ? `${t(pageKey)} // ${t("common.docBrand")}`
      : t("common.docTitle");
  }, [pathname, dictionary, t]);

  return null;
}
