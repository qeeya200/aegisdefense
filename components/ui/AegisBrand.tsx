"use client";

import Link from "next/link";
import { Shield } from "lucide-react";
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
      <span className="relative grid h-9 w-9 shrink-0 place-items-center">
        <span className="absolute inset-0 rounded-[10px] border border-cyan-300/30 bg-cyan-400/[0.07] shadow-[0_0_24px_-8px_rgba(34,211,238,0.8)] transition-all duration-300 group-hover:border-cyan-300/60 group-hover:bg-cyan-400/[0.12]" />
        <span className="absolute inset-[5px] rounded-[7px] border border-violet-300/15" />
        <Shield
          className="relative h-4 w-4 text-cyan-200 transition-transform duration-300 group-hover:scale-110"
          strokeWidth={1.6}
        />
        <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-fuchsia-300 shadow-[0_0_8px_rgba(232,121,249,0.9)]" />
      </span>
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
