"use client";

import { Fragment } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import type { TranslationKey } from "@/lib/i18n";

/**
 * Renders a dictionary string. Lets server components keep their metadata
 * exports while the label itself resolves on the client.
 */
export function T({ k }: { k: TranslationKey }) {
  const { t } = useLanguage();
  return <Fragment>{t(k)}</Fragment>;
}
