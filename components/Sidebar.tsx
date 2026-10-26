"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Archive,
  ChevronRight,
  FlaskConical,
  SlidersHorizontal,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { AegisBrand } from "@/components/ui/AegisBrand";
import { NAV_ITEMS } from "@/lib/navigation";
import { cn } from "@/lib/utils";

const FUTURE_MODULES = [
  { key: "archive", code: "ARC", icon: Archive },
  { key: "calibration", code: "CAL", icon: FlaskConical },
  { key: "rules", code: "SYS", icon: SlidersHorizontal },
] as const;

export function Sidebar() {
  const pathname = usePathname();
  const { dictionary, t } = useLanguage();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col border-r border-white/[0.06] bg-canvas/85 backdrop-blur-2xl lg:flex">
      <div className="pointer-events-none absolute inset-y-0 right-0 w-px bg-gradient-to-b from-transparent via-cyan-400/20 to-transparent" />

      <div className="flex h-[86px] items-center px-6">
        <AegisBrand />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-5">
        <p className="mb-2 px-3 font-mono text-[9px] uppercase tracking-[0.26em] text-slate-600">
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
                    ? "bg-gradient-to-r from-cyan-400/[0.11] to-violet-400/[0.035] text-white"
                    : "text-slate-500 hover:bg-white/[0.035] hover:text-slate-200",
                )}
              >
                {active ? (
                  <span className="absolute inset-y-2 left-0 w-[2px] rounded-full bg-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.9)]" />
                ) : null}
                <Icon
                  className={cn(
                    "h-[17px] w-[17px] transition-colors",
                    active
                      ? "text-cyan-300"
                      : "text-slate-600 group-hover:text-slate-300",
                  )}
                  strokeWidth={1.7}
                />
                <span className="flex-1 text-[12px] font-medium tracking-[0.01em]">
                  {copy.label}
                </span>
                <span
                  className={cn(
                    "font-mono text-[8px] tracking-[0.16em]",
                    active ? "text-cyan-300/60" : "text-slate-700",
                  )}
                >
                  {item.code}
                </span>
                {active ? (
                  <ChevronRight className="h-3 w-3 text-cyan-300/50" />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="my-5 h-px bg-gradient-to-r from-transparent via-white/[0.07] to-transparent" />

        <p className="mb-2 px-3 font-mono text-[9px] uppercase tracking-[0.26em] text-slate-600">
          {t("common.lockedModules")}
        </p>

        <div className="space-y-1">
          {FUTURE_MODULES.map((module) => {
            const Icon = module.icon;
            return (
              <div
                key={module.code}
                className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2.5 opacity-35"
              >
                <Icon className="h-[16px] w-[16px] text-slate-600" strokeWidth={1.6} />
                <span className="flex-1 text-[11px] text-slate-500">
                  {t(`common.${module.key}`)}
                </span>
                <span className="rounded border border-white/10 px-1.5 py-0.5 font-mono text-[7px] uppercase tracking-[0.12em] text-slate-600">
                  {t("common.soon")}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-6 rounded-lg border border-white/[0.06] bg-white/[0.015] p-3.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-slate-500">
              {t("common.neuralUplink")}
            </span>
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-300" />
            </span>
          </div>
          <div className="mt-3 flex items-end gap-1" aria-hidden="true">
            {[35, 58, 46, 78, 62, 92, 70, 84, 52, 68, 40, 76].map((height, index) => (
              <span
                key={index}
                className="flex-1 rounded-sm bg-gradient-to-t from-cyan-500/20 to-cyan-300/65"
                style={{ height: `${Math.max(6, height / 4)}px` }}
              />
            ))}
          </div>
          <p className="mt-2.5 font-mono text-[8px] uppercase tracking-[0.15em] text-emerald-300/70">
            {t("common.allSystemsNominal")}
          </p>
        </div>
      </div>

      <div className="border-t border-white/[0.05] px-5 py-4">
        <div className="flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.18em] text-slate-600">
          <span>{t("common.aegisCore")}</span>
          <span>v0.1.0</span>
        </div>
      </div>
    </aside>
  );
}
