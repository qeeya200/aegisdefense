"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { VetrumBrand } from "@/components/ui/VetrumBrand";
import { NAV_ITEMS } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const pathname = usePathname();
  const { dictionary, t } = useLanguage();

  return (
    <aside className="print:hidden fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col border-r border-white/[0.055] bg-canvas/10 backdrop-blur-2xl lg:flex">
      <div className="flex h-[86px] items-center px-6">
        <VetrumBrand />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-5">
        <p className="mb-2 px-3 text-[10px] uppercase tracking-[0.2em] text-slate-500">
          {t("common.systemModules")}
        </p>

        <nav className="space-y-1" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            const copy = dictionary.nav[item.key];

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all duration-200",
                  active
                    ? "bg-[#2563eb]/[0.08] text-white dark:bg-[#3b82f6]/[0.12]"
                    : "text-slate-500 hover:bg-white/[0.035] hover:text-slate-200",
                )}
              >
                {active ? (
                  <span className="absolute inset-y-2 left-0 w-[2px] rounded-full bg-[#2563eb] dark:bg-[#60a5fa]" />
                ) : null}
                <Icon
                  className={cn(
                    "h-[17px] w-[17px] transition-colors",
                    active
                      ? "text-[#2563eb] dark:text-[#93c5fd]"
                      : "text-slate-600 group-hover:text-slate-300",
                  )}
                  strokeWidth={1.7}
                />
                <span className="flex-1 text-[12px] font-medium tracking-[0.01em]">
                  {copy.label}
                </span>
                {active ? (
                  <ChevronRight className="h-3 w-3 text-[#2563eb]/60 dark:text-[#93c5fd]/70" />
                ) : null}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="px-4 pb-3">
        <div className="rounded-lg border border-line/40 bg-elevated/40 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.16em] text-slate-500">
              {t("common.neuralUplink")}
            </span>
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2563eb] opacity-60 dark:bg-[#60a5fa]" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#2563eb] dark:bg-[#60a5fa]" />
            </span>
          </div>
          <div className="mt-3 flex items-end gap-1" aria-hidden="true">
            {[35, 58, 46, 78, 62, 92, 70, 84, 52, 68, 40, 76].map((height, index) => (
              <span
                key={index}
                className="flex-1 rounded-sm bg-gradient-to-t from-[#2563eb]/20 to-[#2563eb]/60 dark:from-[#60a5fa]/20 dark:to-[#93c5fd]/60"
                style={{ height: `${Math.max(6, height / 4)}px` }}
              />
            ))}
          </div>
          <p className="mt-2.5 text-[10px] uppercase tracking-[0.12em] text-slate-500">
            {t("common.allSystemsNominal")}
          </p>
        </div>
      </div>

      <div className="border-t border-line/40 px-5 py-4">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.14em] text-slate-500">
          <span>{t("common.vetrumCore")}</span>
        </div>
      </div>
    </aside>
  );
}
