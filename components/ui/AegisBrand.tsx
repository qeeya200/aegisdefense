"use client";

import Link from "next/link";
import Image from "next/image";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { cn } from "@/lib/utils";

interface AegisBrandProps {
  compact?: boolean;
  className?: string;
}

export function AegisBrand({ compact = false, className }: AegisBrandProps) {
  const { language, t } = useLanguage();

  return (
    <Link
      href="/"
      aria-label={t("common.brandHome")}
      className={cn("group flex items-center gap-3", className)}
    >
      <Image
        src="/logo.svg"
        alt="AegisDefense Logo"
        width={32}
        height={32}
        priority
        className="h-8 w-8 shrink-0 transition-transform duration-300 group-hover:scale-105"
      />
      {!compact ? (
        <span className="flex flex-col">
          <span
            className={cn(
              "text-[16px] font-semibold leading-none text-white",
              language === "cn" ? "tracking-[0.24em]" : "tracking-[0.015em]",
            )}
          >
            {t("common.brandName")}
          </span>
          <span className="mt-1.5 font-mono text-[8px] uppercase tracking-[0.24em] text-slate-500">
            {t("common.brandTagline")}
          </span>
        </span>
      ) : null}
    </Link>
  );
}
